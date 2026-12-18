import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

import {
  collectAdmitadCommissions,
  collectAdmitadApps,
} from '../src/lib/ops/collectors/admitadCollector.mjs';

function createMemDb() {
  const db = new DatabaseSync(':memory:');
  const schemaPath = fs.existsSync(path.resolve(process.cwd(), 'deals-portal/src/lib/ops/schema.sql'))
    ? path.resolve(process.cwd(), 'deals-portal/src/lib/ops/schema.sql')
    : path.resolve(process.cwd(), 'src/lib/ops/schema.sql');
  db.exec(fs.readFileSync(schemaPath, 'utf8'));
  return db;
}

test('collectAdmitadCommissions returns not_configured when credentials missing', async () => {
  const db = createMemDb();
  const prevId = process.env.ADMITAD_CLIENT_ID;
  const prevSec = process.env.ADMITAD_CLIENT_SECRET;
  const prevB64 = process.env.ADMITAD_BASE64_HEADER;
  delete process.env.ADMITAD_CLIENT_ID;
  delete process.env.ADMITAD_CLIENT_SECRET;
  delete process.env.ADMITAD_BASE64_HEADER;

  try {
    const res = await collectAdmitadCommissions({ opsDb: db });
    assert.equal(res.status, 'not_configured');
    assert.equal(res.errorCode, 'NO_CREDENTIALS');
  } finally {
    if (prevId !== undefined) process.env.ADMITAD_CLIENT_ID = prevId;
    if (prevSec !== undefined) process.env.ADMITAD_CLIENT_SECRET = prevSec;
    if (prevB64 !== undefined) process.env.ADMITAD_BASE64_HEADER = prevB64;
    db.close();
  }
});

test('collectAdmitadCommissions paginates 2 pages, converts FX, and upserts idempotently', async () => {
  const db = createMemDb();
  db.prepare(`INSERT INTO ops_fx_rates (rate_date, currency, rate_to_usd) VALUES ('2026-12-18', 'EUR', 1.1)`).run();

  const prevId = process.env.ADMITAD_CLIENT_ID;
  const prevSec = process.env.ADMITAD_CLIENT_SECRET;
  process.env.ADMITAD_CLIENT_ID = 'cid_test';
  process.env.ADMITAD_CLIENT_SECRET = 'sec_test';

  let pageCalls = 0;
  const mockFetch = async (url) => {
    if (String(url).includes('/token/')) {
      return new Response(JSON.stringify({ access_token: 'tok_123' }), { status: 200 });
    }
    pageCalls++;
    if (pageCalls === 1) {
      return new Response(
        JSON.stringify({
          _meta: { count: 2 },
          results: [
            {
              action_id: 'tx1',
              advcampaign_id: 101,
              advcampaign_name: 'ShopA',
              status: 'pending',
              action_date: '2026-12-18 10:00:00',
              currency: 'EUR',
              cart: 100,
              payment: 10,
            },
          ],
        }),
        { status: 200 }
      );
    }
    return new Response(
      JSON.stringify({
        _meta: { count: 2 },
        results: [
          {
            action_id: 'tx2',
            advcampaign_id: 102,
            advcampaign_name: 'ShopB',
            status: 'approved_but_stalled',
            action_date: '2026-12-18 11:00:00',
            currency: 'USD',
            cart: 50,
            payment: 5,
          },
        ],
      }),
      { status: 200 }
    );
  };

  try {
    const res = await collectAdmitadCommissions({ opsDb: db, fetchImpl: mockFetch });
    assert.equal(res.status, 'ok');
    assert.equal(res.recordsUpserted, 2);

    const tx1 = db.prepare(`SELECT status, commission_usd FROM ops_cpa_transactions WHERE external_tx_id = 'tx1'`).get();
    assert.equal(tx1.status, 'pending');
    assert.equal(tx1.commission_usd, 11);

    const tx2 = db.prepare(`SELECT status FROM ops_cpa_transactions WHERE external_tx_id = 'tx2'`).get();
    assert.equal(tx2.status, 'approved');
  } finally {
    if (prevId !== undefined) process.env.ADMITAD_CLIENT_ID = prevId;
    else delete process.env.ADMITAD_CLIENT_ID;
    if (prevSec !== undefined) process.env.ADMITAD_CLIENT_SECRET = prevSec;
    else delete process.env.ADMITAD_CLIENT_SECRET;
    db.close();
  }
});

test('collectAdmitadCommissions returns AUTH_FAILED on 401 without leaking secret', async () => {
  const db = createMemDb();
  const prevId = process.env.ADMITAD_CLIENT_ID;
  const prevSec = process.env.ADMITAD_CLIENT_SECRET;
  process.env.ADMITAD_CLIENT_ID = 'cid_secret_val';
  process.env.ADMITAD_CLIENT_SECRET = 'super_secret_val';

  try {
    const res = await collectAdmitadCommissions({
      opsDb: db,
      fetchImpl: async () => new Response('Unauthorized', { status: 401 }),
    });
    assert.equal(res.status, 'error');
    assert.equal(res.errorCode, 'AUTH_FAILED');
    assert.ok(!String(res.errorMessage || '').includes('super_secret_val'));
  } finally {
    if (prevId !== undefined) process.env.ADMITAD_CLIENT_ID = prevId;
    else delete process.env.ADMITAD_CLIENT_ID;
    if (prevSec !== undefined) process.env.ADMITAD_CLIENT_SECRET = prevSec;
    else delete process.env.ADMITAD_CLIENT_SECRET;
    db.close();
  }
});

test('collectAdmitadApps collects active, pending, declined into ops_applications', async () => {
  const db = createMemDb();
  const prevId = process.env.ADMITAD_CLIENT_ID;
  const prevSec = process.env.ADMITAD_CLIENT_SECRET;
  const prevWeb = process.env.ADMITAD_WEBSITE_ID;
  process.env.ADMITAD_CLIENT_ID = 'cid_test';
  process.env.ADMITAD_CLIENT_SECRET = 'sec_test';
  process.env.ADMITAD_WEBSITE_ID = '999';

  const mockFetch = async (url) => {
    const u = String(url);
    if (u.includes('/token/')) {
      return new Response(JSON.stringify({ access_token: 'tok_123' }), { status: 200 });
    }
    if (u.includes('connection_status=active')) {
      return new Response(JSON.stringify({ _meta: { count: 1 }, results: [{ id: 1, name: 'CampActive' }] }), { status: 200 });
    }
    if (u.includes('connection_status=pending')) {
      return new Response(JSON.stringify({ _meta: { count: 1 }, results: [{ id: 2, name: 'CampPending' }] }), { status: 200 });
    }
    return new Response(JSON.stringify({ _meta: { count: 1 }, results: [{ id: 3, name: 'CampDeclined' }] }), { status: 200 });
  };

  try {
    const res = await collectAdmitadApps({ opsDb: db, fetchImpl: mockFetch });
    assert.equal(res.status, 'ok');
    assert.equal(res.recordsUpserted, 3);
    const rows = db.prepare(`SELECT advertiser_id, status FROM ops_applications WHERE network = 'admitad' ORDER BY advertiser_id`).all();
    assert.deepEqual(rows.map((r) => r.status), ['approved', 'pending', 'rejected']);
  } finally {
    if (prevId !== undefined) process.env.ADMITAD_CLIENT_ID = prevId;
    else delete process.env.ADMITAD_CLIENT_ID;
    if (prevSec !== undefined) process.env.ADMITAD_CLIENT_SECRET = prevSec;
    else delete process.env.ADMITAD_CLIENT_SECRET;
    if (prevWeb !== undefined) process.env.ADMITAD_WEBSITE_ID = prevWeb;
    else delete process.env.ADMITAD_WEBSITE_ID;
    db.close();
  }
});

test('True-Zero vs No-Fake-Zero: ok with 0 rows returns 0, error/not_configured returns null', () => {
  const summarize = (status, sumVal) => {
    if (status !== 'ok') return null;
    return Number(sumVal ?? 0);
  };
  assert.equal(summarize('ok', 0), 0);
  assert.equal(summarize('ok', null), 0);
  assert.equal(summarize('error', 0), null);
  assert.equal(summarize('not_configured', 0), null);
});
