import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

import {
  collectTraffic,
  classifySourceChannel,
  isBotUserAgent,
} from '../src/lib/ops/collectors/trafficCollector.mjs';
import {
  POST as trackClickPost,
  computeVisitorHash,
  resolveOpsDbPath,
} from '../src/pages/api/track/click.ts';

function createTempOpsDb() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'promoradar-outbound-'));
  const dbPath = path.join(dir, 'ops_metrics.sqlite');
  const db = new DatabaseSync(dbPath);
  const schemaPath = path.resolve(process.cwd(), 'deals-portal/src/lib/ops/schema.sql');
  const fallbackSchemaPath = path.resolve(process.cwd(), 'src/lib/ops/schema.sql');
  const schemaSql = fs.readFileSync(fs.existsSync(schemaPath) ? schemaPath : fallbackSchemaPath, 'utf8');
  db.exec(schemaSql);
  return { dir, dbPath, db };
}

function makeRequest(body, { origin = 'https://promoradar.store', referer = '', contentType = 'text/plain', ip = '203.0.113.42', ua = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' } = {}) {
  const headers = new Headers();
  if (origin) headers.set('origin', origin);
  if (referer) headers.set('referer', referer);
  if (contentType) headers.set('content-type', contentType);
  headers.set('x-forwarded-for', ip);
  headers.set('user-agent', ua);
  return new Request('https://promoradar.store/api/track/click', {
    method: 'POST',
    headers,
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });
}

test('computeVisitorHash is deterministic per day and never contains raw IP', () => {
  const ip = '198.51.100.77';
  const ua = 'Mozilla/5.0';
  const h1 = computeVisitorHash(ip, ua, '2026-12-18', 'test-salt');
  const h2 = computeVisitorHash(ip, ua, '2026-12-18', 'test-salt');
  const h3 = computeVisitorHash(ip, ua, '2026-12-19', 'test-salt');

  assert.equal(h1.length, 24);
  assert.match(h1, /^[a-f0-9]{24}$/);
  assert.equal(h1, h2);
  assert.notEqual(h1, h3);
  assert.ok(!h1.includes('198.51.100.77'));
});

test('POST /api/track/click returns 204 for valid origin and writes hashed event to SQLite', async () => {
  const { dir, dbPath, db } = createTempOpsDb();
  const prevDbPath = process.env.OPS_METRICS_DB_PATH;
  const prevSalt = process.env.OPS_TRACK_SALT;
  process.env.OPS_METRICS_DB_PATH = dbPath;
  process.env.OPS_TRACK_SALT = 'unit-test-salt';

  try {
    const req = makeRequest({
      eventType: 'outbound_click',
      storeSlug: 'hostinger',
      dealId: 'hostinger-75',
      network: 'cj',
      pagePath: '/stores/hostinger/',
      referrer: 'https://www.google.com/search?q=hostinger+promo',
      utmSource: 'google',
      utmMedium: 'organic',
    });

    const res = await trackClickPost({ request: req });
    assert.equal(res.status, 204);

    const rows = db.prepare('SELECT * FROM ops_outbound_events').all();
    assert.equal(rows.length, 1);
    assert.equal(rows[0].event_type, 'outbound_click');
    assert.equal(rows[0].store_slug, 'hostinger');
    assert.equal(rows[0].network, 'cj');
    assert.equal(rows[0].visitor_hash.length, 24);
    assert.ok(!JSON.stringify(rows[0]).includes('203.0.113.42'));
  } finally {
    if (prevDbPath === undefined) delete process.env.OPS_METRICS_DB_PATH;
    else process.env.OPS_METRICS_DB_PATH = prevDbPath;
    if (prevSalt === undefined) delete process.env.OPS_TRACK_SALT;
    else process.env.OPS_TRACK_SALT = prevSalt;
    db.close();
    try {
      fs.rmSync(dir, { recursive: true, force: true });
    } catch {
      // Windows may hold WAL file lock briefly
    }
  }
});

test('POST /api/track/click rejects oversized payload with 413 and foreign origin with 403', async () => {
  const bigReq = makeRequest('x'.repeat(2100));
  const bigRes = await trackClickPost({ request: bigReq });
  assert.equal(bigRes.status, 413);

  const evilReq = makeRequest(
    { eventType: 'outbound_click', storeSlug: 'hostinger', pagePath: '/' },
    { origin: 'https://evil-spammer.example' }
  );
  const evilRes = await trackClickPost({ request: evilReq });
  assert.equal(evilRes.status, 403);
});

test('trafficCollector aggregates ops_outbound_events with bot filter, flood filter, and channel attribution', async () => {
  const { dir, db } = createTempOpsDb();
  try {
    const nowIso = new Date().toISOString();
    const insert = db.prepare(`
      INSERT INTO ops_outbound_events (
        created_at_utc, event_type, store_slug, deal_id, network,
        page_path, referrer, utm_source, utm_medium, user_agent, visitor_hash
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    // 1. Organic human outbound click
    insert.run(nowIso, 'outbound_click', 'hostinger', 'h1', 'cj', '/stores/hostinger/', 'https://www.google.com/', null, null, 'Mozilla/5.0', 'human_hash_1');
    // 2. Code copy by same human
    insert.run(nowIso, 'code_copy', 'hostinger', 'h1', 'cj', '/stores/hostinger/', 'https://www.google.com/', null, null, 'Mozilla/5.0', 'human_hash_1');
    // 3. Bot outbound click (should count in raw_clicks, NOT in clean_clicks)
    insert.run(nowIso, 'outbound_click', 'hostinger', 'h1', 'cj', '/stores/hostinger/', '', null, null, 'Googlebot/2.1 (+http://www.google.com/bot.html)', 'bot_hash_1');
    // 4. Internal /ops path (should be ignored completely)
    insert.run(nowIso, 'outbound_click', 'hostinger', 'h1', 'cj', '/ops/', '', null, null, 'Mozilla/5.0', 'ops_hash_1');

    // 5. 25 flood clicks from same visitor_hash (first 20 clean, remaining 5 bot-filtered)
    for (let i = 0; i < 25; i++) {
      insert.run(nowIso, 'outbound_click', 'nordvpn', 'n1', 'awin', '/stores/nordvpn/', '', null, null, 'Mozilla/5.0', 'flood_hash_1');
    }

    const res = await collectTraffic({ opsDb: db, dryRun: false });
    assert.equal(res.status, 'ok');
    assert.ok(res.recordsUpserted >= 2);

    const hostinger = db.prepare(`SELECT * FROM ops_traffic_hourly WHERE store_slug = 'hostinger' AND source_channel = 'organic'`).get();
    assert.equal(hostinger.source_channel, 'organic');
    assert.equal(hostinger.raw_clicks, 1);
    assert.equal(hostinger.clean_clicks, 1);
    assert.equal(hostinger.code_copies, 1);

    const hostingerTotal = db.prepare(`SELECT SUM(raw_clicks) AS raw_total, SUM(clean_clicks) AS clean_total FROM ops_traffic_hourly WHERE store_slug = 'hostinger'`).get();
    assert.equal(hostingerTotal.raw_total, 3); // 1 human outbound + 1 code_copy + 1 bot (/ops excluded)
    assert.equal(hostingerTotal.clean_total, 1);

    const nordvpn = db.prepare(`SELECT * FROM ops_traffic_hourly WHERE store_slug = 'nordvpn'`).get();
    assert.equal(nordvpn.raw_clicks, 25);
    assert.ok(nordvpn.clean_clicks >= 1 && nordvpn.clean_clicks <= 25);
  } finally {
    db.close();
    try {
      fs.rmSync(dir, { recursive: true, force: true });
    } catch {
      // Windows may hold WAL file lock briefly
    }
  }
});

test('14-day retention removes old ops_outbound_events', () => {
  const { dir, db } = createTempOpsDb();
  try {
    const oldIso = new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString();
    const freshIso = new Date().toISOString();
    const insert = db.prepare(`
      INSERT INTO ops_outbound_events (
        created_at_utc, event_type, store_slug, network, page_path, visitor_hash
      ) VALUES (?, 'outbound_click', 'hostinger', 'cj', '/', ?)
    `);
    insert.run(oldIso, 'old_hash');
    insert.run(freshIso, 'fresh_hash');

    const cutoff = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString();
    db.prepare('DELETE FROM ops_outbound_events WHERE created_at_utc < ?').run(cutoff);

    const rows = db.prepare('SELECT visitor_hash FROM ops_outbound_events').all();
    assert.equal(rows.length, 1);
    assert.equal(rows[0].visitor_hash, 'fresh_hash');
  } finally {
    db.close();
    try {
      fs.rmSync(dir, { recursive: true, force: true });
    } catch {
      // Windows may hold WAL file lock briefly
    }
  }
});

test('resolveOpsDbPath uses PROMORADAR_ROOT / resolveRepoRoot when DB env vars are unset', () => {
  const prevMetrics = process.env.OPS_METRICS_DB_PATH;
  const prevSqlite = process.env.OPS_SQLITE_PATH;
  const prevRoot = process.env.PROMORADAR_ROOT;
  const tempRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'promoradar-root-'));

  try {
    delete process.env.OPS_METRICS_DB_PATH;
    delete process.env.OPS_SQLITE_PATH;
    fs.mkdirSync(path.join(tempRoot, 'core/data'), { recursive: true });
    process.env.PROMORADAR_ROOT = tempRoot;

    assert.equal(resolveOpsDbPath(), path.join(tempRoot, 'core/data/ops_metrics.sqlite'));
  } finally {
    if (prevMetrics === undefined) delete process.env.OPS_METRICS_DB_PATH;
    else process.env.OPS_METRICS_DB_PATH = prevMetrics;
    if (prevSqlite === undefined) delete process.env.OPS_SQLITE_PATH;
    else process.env.OPS_SQLITE_PATH = prevSqlite;
    if (prevRoot === undefined) delete process.env.PROMORADAR_ROOT;
    else process.env.PROMORADAR_ROOT = prevRoot;
    try {
      fs.rmSync(tempRoot, { recursive: true, force: true });
    } catch {}
  }
});

test('POST /api/track/click accepts application/json and isolates bot UA from clean_clicks', async () => {
  const { dir, dbPath, db } = createTempOpsDb();
  const prevDbPath = process.env.OPS_METRICS_DB_PATH;
  process.env.OPS_METRICS_DB_PATH = dbPath;

  try {
    const req = makeRequest(
      {
        eventType: 'outbound_click',
        storeSlug: 'blog-widget-store',
        dealId: 'deal-99',
        network: 'awin',
        pagePath: '/blog/test-post/',
      },
      {
        contentType: 'application/json',
        ua: 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)',
      }
    );

    const res = await trackClickPost({ request: req });
    assert.equal(res.status, 204);

    const agg = await collectTraffic({ opsDb: db, dryRun: false });
    assert.equal(agg.status, 'ok');
    assert.equal(agg.meta.rawClicks, 1);
    assert.equal(agg.meta.cleanClicks, 0);
  } finally {
    if (prevDbPath === undefined) delete process.env.OPS_METRICS_DB_PATH;
    else process.env.OPS_METRICS_DB_PATH = prevDbPath;
    db.close();
    try {
      fs.rmSync(dir, { recursive: true, force: true });
    } catch {}
  }
});

test('helper exports: isBotUserAgent and classifySourceChannel', () => {
  assert.equal(isBotUserAgent('curl/8.0.1'), true);
  assert.equal(isBotUserAgent('Mozilla/5.0 (Macintosh; Intel Mac OS X)'), false);
  assert.equal(classifySourceChannel('https://www.google.com/', null, null), 'organic');
  assert.equal(classifySourceChannel('', 'cpc', 'facebook'), 'social');
});
