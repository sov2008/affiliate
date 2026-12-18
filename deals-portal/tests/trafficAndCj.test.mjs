import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';
import {
  isBotUserAgent,
  isInternalPath,
  classifySourceChannel,
  collectTraffic
} from '../src/lib/ops/collectors/trafficCollector.mjs';
import {
  normalizeCjStatus,
  buildCjDateIntervals,
  collectCjCommissions
} from '../src/lib/ops/collectors/cpaCjCommissions.mjs';

const SCHEMA_PATH = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../src/lib/ops/schema.sql');

test('trafficCollector filters bots, internal paths, and attributes channels', () => {
  assert.equal(isBotUserAgent('Mozilla/5.0 (compatible; Googlebot/2.1)'), true);
  assert.equal(isBotUserAgent('curl/8.4.0'), true);
  assert.equal(isBotUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/120.0'), false);

  assert.equal(isInternalPath('/ops'), true);
  assert.equal(isInternalPath('/api/ops-dashboard.json'), true);
  assert.equal(isInternalPath('/stores/aliexpress/'), false);

  assert.equal(classifySourceChannel('https://www.google.com/search?q=promo', '', ''), 'organic');
  assert.equal(classifySourceChannel('https://t.co/abc', '', ''), 'social');
  assert.equal(classifySourceChannel('', '', ''), 'direct');
  assert.equal(classifySourceChannel('https://example.org/blog', '', ''), 'referral');
});

test('CJ GraphQL splits 35d window into <=30d intervals and normalizes statuses', () => {
  const intervals = buildCjDateIntervals(Date.UTC(2026, 11, 18));
  assert.equal(intervals.length, 2);
  for (const iv of intervals) {
    const diffDays = (Date.parse(iv.before) - Date.parse(iv.since)) / (24 * 60 * 60 * 1000);
    assert.ok(diffDays <= 30);
  }

  assert.equal(normalizeCjStatus('new'), 'pending');
  assert.equal(normalizeCjStatus('locked'), 'approved');
  assert.equal(normalizeCjStatus('void'), 'declined');
});

test('collectCjCommissions paginates with sinceCommissionId and upserts idempotently', async () => {
  const tmpDb = path.join(os.tmpdir(), `cj-gql-${Date.now()}.sqlite`);
  const db = new DatabaseSync(tmpDb);
  db.exec(fs.readFileSync(SCHEMA_PATH, 'utf8'));

  let callCount = 0;
  const mockFetch = async (_url, opts) => {
    callCount++;
    const body = JSON.parse(opts.body);
    const cursor = body.variables.cursor;
    if (!cursor && callCount === 1) {
      return {
        ok: true,
        status: 200,
        json: async () => ({
          data: {
            publisherCommissions: {
              count: 1,
              payloadComplete: false,
              maxCommissionId: 'tx-100',
              records: [{
                commissionId: 'tx-100',
                actionStatus: 'new',
                eventDate: '2026-12-01T10:00:00Z',
                advertiserId: '123',
                advertiserName: 'TestStore',
                saleAmountUsd: 50,
                pubCommissionAmountUsd: 5
              }]
            }
          }
        })
      };
    }
    return {
      ok: true,
      status: 200,
      json: async () => ({
        data: {
          publisherCommissions: {
            count: 1,
            payloadComplete: true,
            maxCommissionId: 'tx-101',
            records: [{
              commissionId: 'tx-100',
              actionStatus: 'locked',
              eventDate: '2026-12-01T10:00:00Z',
              advertiserId: '123',
              advertiserName: 'TestStore',
              saleAmountUsd: 50,
              pubCommissionAmountUsd: 5
            }]
          }
        }
      })
    };
  };

  const res = await collectCjCommissions({
    opsDb: db,
    token: 'dummy-token',
    cid: '8102806',
    fetchFn: mockFetch
  });

  assert.equal(res.status, 'ok');
  const row = db.prepare('SELECT status, commission_usd FROM ops_cpa_transactions WHERE external_tx_id = ?').get('tx-100');
  assert.equal(row.status, 'approved');
  assert.equal(row.commission_usd, 5);
  db.close();
  fs.rmSync(tmpDb, { force: true });
});

