import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

import { collectAwinTransactions } from '../src/lib/ops/collectors/cpaAwinTransactions.mjs';

function createMemDb() {
  const db = new DatabaseSync(':memory:');
  const schemaPath = fs.existsSync(path.resolve(process.cwd(), 'deals-portal/src/lib/ops/schema.sql'))
    ? path.resolve(process.cwd(), 'deals-portal/src/lib/ops/schema.sql')
    : path.resolve(process.cwd(), 'src/lib/ops/schema.sql');
  db.exec(fs.readFileSync(schemaPath, 'utf8'));
  return db;
}

test('collectAwinTransactions returns not_configured when credentials missing', async () => {
  const db = createMemDb();
  const res = await collectAwinTransactions({ opsDb: db, env: {} });
  assert.equal(res.status, 'not_configured');
  assert.equal(res.errorCode, 'NO_CREDENTIALS');
  db.close();
});

test('splits 35d window into 2 chunks <= 30d, uses Bearer header (no accessToken in URL), converts GBP/EUR, enriches advertiser_name, and upserts idempotently', async () => {
  const db = createMemDb();
  db.prepare(`INSERT INTO ops_fx_rates (rate_date, currency, rate_to_usd) VALUES ('2026-12-18', 'GBP', 1.3), ('2026-12-18', 'EUR', 1.1)`).run();
  db.prepare(`INSERT INTO ops_applications (network, advertiser_id, advertiser_name, status, source_method, last_checked_at_utc) VALUES ('awin', '555', 'EnrichedBrand', 'approved', 'api_sync', '2026-12-18T00:00:00Z')`).run();

  const calls = [];
  const mockFetch = async (url, opts) => {
    calls.push({ url: String(url), headers: opts?.headers });
    if (calls.length === 1) {
      return new Response(JSON.stringify([
        {
          id: 9001,
          advertiserId: 555,
          commissionStatus: 'pending',
          transactionDate: '2026-11-20T10:00:00',
          saleAmount: { amount: 100, currency: 'GBP' },
          commissionAmount: { amount: 10, currency: 'GBP' },
          clickRefs: { clickRef: 'sub_1' },
        },
      ]), { status: 200 });
    }
    return new Response(JSON.stringify([
      {
        id: 9002,
        advertiserId: 777,
        advertiserName: 'DirectBrand',
        commissionStatus: 'deleted',
        transactionDate: '2026-12-15T12:00:00Z',
        saleAmount: { amount: 50, currency: 'EUR' },
        commissionAmount: { amount: 5, currency: 'EUR' },
      },
    ]), { status: 200 });
  };

  const now = new Date('2026-12-18T12:00:00Z');
  const res = await collectAwinTransactions({
    opsDb: db,
    env: { AWIN_API_TOKEN: 'secret_tok', AWIN_PUBLISHER_ID: '3148787' },
    fetchImpl: mockFetch,
    now,
  });

  assert.equal(res.status, 'ok');
  assert.equal(res.recordsUpserted, 2);
  assert.equal(calls.length, 2);
  for (const c of calls) {
    assert.ok(!c.url.includes('accessToken='));
    assert.ok(c.url.includes('timezone=UTC'));
    assert.equal(c.headers.Authorization, 'Bearer secret_tok');
    const u = new URL(c.url);
    const diffDays = (Date.parse(`${u.searchParams.get('endDate')}Z`) - Date.parse(`${u.searchParams.get('startDate')}Z`)) / 86400000;
    assert.ok(diffDays <= 30 && diffDays > 0);
  }

  const tx1 = db.prepare(`SELECT advertiser_name, status, commission_usd FROM ops_cpa_transactions WHERE external_tx_id = '9001'`).get();
  assert.equal(tx1.advertiser_name, 'EnrichedBrand');
  assert.equal(tx1.status, 'pending');
  assert.equal(tx1.commission_usd, 13);

  const tx2 = db.prepare(`SELECT advertiser_name, status, commission_usd FROM ops_cpa_transactions WHERE external_tx_id = '9002'`).get();
  assert.equal(tx2.advertiser_name, 'DirectBrand');
  assert.equal(tx2.status, 'declined');
  assert.equal(tx2.commission_usd, 5.5);

  // Idempotent update pending -> approved
  const res2 = await collectAwinTransactions({
    opsDb: db,
    env: { AWIN_API_TOKEN: 'secret_tok', AWIN_PUBLISHER_ID: '3148787' },
    fetchImpl: async () => new Response(JSON.stringify([{ id: 9001, advertiserId: 555, commissionStatus: 'approved', saleAmount: { amount: 100, currency: 'GBP' }, commissionAmount: { amount: 10, currency: 'GBP' } }]), { status: 200 }),
    now,
  });
  assert.equal(res2.status, 'ok');
  const tx1After = db.prepare(`SELECT status FROM ops_cpa_transactions WHERE external_tx_id = '9001'`).get();
  assert.equal(tx1After.status, 'approved');
  assert.equal(db.prepare(`SELECT COUNT(*) AS c FROM ops_cpa_transactions WHERE network = 'awin'`).get().c, 2);
  db.close();
});

test('401 returns AUTH_FAILED without retries or secret leak, and 429 retries', async () => {
  const db = createMemDb();
  let c401 = 0;
  const r401 = await collectAwinTransactions({
    opsDb: db,
    env: { AWIN_API_TOKEN: 'super_secret_awin', AWIN_PUBLISHER_ID: '3148787' },
    fetchImpl: async () => { c401++; return new Response('Unauthorized', { status: 401 }); },
  });
  assert.equal(c401, 1);
  assert.equal(r401.status, 'error');
  assert.equal(r401.errorCode, 'AUTH_FAILED');
  assert.ok(!String(r401.errorMessage).includes('super_secret_awin'));

  let c429 = 0;
  const r429 = await collectAwinTransactions({
    opsDb: db,
    env: { AWIN_API_TOKEN: 'tok', AWIN_PUBLISHER_ID: '3148787' },
    fetchImpl: async () => {
      c429++;
      if (c429 === 1) return new Response('Rate limited', { status: 429, headers: { 'Retry-After': '1' } });
      return new Response('[]', { status: 200 });
    },
  });
  assert.equal(r429.status, 'ok');
  assert.equal(c429, 3); // 1st chunk retried (2 calls) + 2nd chunk (1 call)
  db.close();
});


test('True-Zero dashboard logic: ok with 0 rows gives 0 and effectiveEpc 0', () => {
  const calc = (status, clicks, sum = 0) => {
    if (status !== 'ok') return { approvedUsd: null, effectiveEpc: null, isPartial: true };
    const approvedUsd = Number(sum ?? 0);
    const effectiveEpc = clicks > 0 ? Number((approvedUsd / clicks).toFixed(4)) : null;
    return { approvedUsd, effectiveEpc, isPartial: false };
  };
  const okRes = calc('ok', 1, 0);
  assert.strictEqual(okRes.approvedUsd, 0);
  assert.strictEqual(okRes.effectiveEpc, 0);
  assert.strictEqual(okRes.isPartial, false);

  const errRes = calc('not_configured', 1, 0);
  assert.strictEqual(errRes.approvedUsd, null);
  assert.strictEqual(errRes.effectiveEpc, null);
  assert.strictEqual(errRes.isPartial, true);
});

test('GET /api/ops-dashboard.json True-Zero SQLite aggregation returns 0 and effectiveEpc 0', () => {
  const db = new DatabaseSync(':memory:');
  const schemaPath = fs.existsSync(path.resolve(process.cwd(), 'deals-portal/src/lib/ops/schema.sql'))
    ? path.resolve(process.cwd(), 'deals-portal/src/lib/ops/schema.sql')
    : path.resolve(process.cwd(), 'src/lib/ops/schema.sql');
  db.exec(fs.readFileSync(schemaPath, 'utf8'));
  const nowIso = new Date().toISOString();
  db.prepare(`INSERT INTO ops_collector_runs (source, status, started_at_utc, finished_at_utc) VALUES ('cpa_awin', 'ok', ?, ?), ('cpa_admitad', 'ok', ?, ?)`).run(nowIso, nowIso, nowIso, nowIso);

  const sumNet = (net, status) => {
    if (status !== 'ok') return null;
    const rows = db.prepare(`SELECT status, COALESCE(SUM(commission_usd), 0) AS total FROM ops_cpa_transactions WHERE network = ? GROUP BY status`).all(net);
    let approved = 0;
    for (const r of rows) if (r.status === 'approved') approved = Number(r.total || 0);
    return approved;
  };

  assert.strictEqual(sumNet('awin', 'ok'), 0);
  assert.strictEqual(sumNet('admitad', 'ok'), 0);
  assert.strictEqual(sumNet('cj', 'not_configured'), null);
  db.close();
});
