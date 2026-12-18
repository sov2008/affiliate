import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';

const SCHEMA_PATH = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../src/lib/ops/schema.sql');

test('SQLite schema initializes idempotently and supports pending -> approved upsert', () => {
  const tmpDb = path.join(os.tmpdir(), `ops-test-${Date.now()}.sqlite`);
  const db = new DatabaseSync(tmpDb);
  const schema = fs.readFileSync(SCHEMA_PATH, 'utf8');
  db.exec(schema);
  db.exec(schema); // idempotent

  const stmt = db.prepare(`
    INSERT INTO ops_applications (network, advertiser_id, advertiser_name, status, source_method, last_checked_at_utc)
    VALUES (?, ?, ?, ?, 'api_sync', ?)
    ON CONFLICT(network, advertiser_id) DO UPDATE SET
      status = excluded.status,
      last_checked_at_utc = excluded.last_checked_at_utc
  `);

  stmt.run('awin', '2365', 'Heathrow Parking', 'pending', '2026-12-18T00:00:00Z');
  stmt.run('awin', '2365', 'Heathrow Parking', 'approved', '2026-12-18T01:00:00Z');

  const row = db.prepare('SELECT status FROM ops_applications WHERE network = ? AND advertiser_id = ?').get('awin', '2365');
  assert.equal(row.status, 'approved');
  db.close();
  fs.rmSync(tmpDb, { force: true });
});

test('FX rates table stores and converts currencies to USD', () => {
  const tmpDb = path.join(os.tmpdir(), `ops-fx-${Date.now()}.sqlite`);
  const db = new DatabaseSync(tmpDb);
  db.exec(fs.readFileSync(SCHEMA_PATH, 'utf8'));

  db.prepare('INSERT INTO ops_fx_rates (rate_date, currency, rate_to_usd) VALUES (?, ?, ?)').run('2026-12-18', 'EUR', 1.08);
  const fx = db.prepare('SELECT rate_to_usd FROM ops_fx_rates WHERE rate_date = ? AND currency = ?').get('2026-12-18', 'EUR');
  assert.equal(Number((100 * fx.rate_to_usd).toFixed(2)), 108);
  db.close();
  fs.rmSync(tmpDb, { force: true });
});

