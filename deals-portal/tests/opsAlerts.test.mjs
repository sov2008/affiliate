import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

import { evaluateAlerts } from '../src/lib/ops/alerts/evaluator.mjs';
import { dispatchTelegramAlerts, escapeHtml } from '../src/lib/ops/alerts/telegram.mjs';

function createMemDb() {
  const db = new DatabaseSync(':memory:');
  const schemaPath = fs.existsSync(path.resolve(process.cwd(), 'deals-portal/src/lib/ops/schema.sql'))
    ? path.resolve(process.cwd(), 'deals-portal/src/lib/ops/schema.sql')
    : path.resolve(process.cwd(), 'src/lib/ops/schema.sql');
  db.exec(fs.readFileSync(schemaPath, 'utf8'));
  return db;
}

test('collector_fail: 1 error no alert -> 2nd FIRING(warning) -> cooldown suppressed -> 4th escalated(critical)', async () => {
  const db = createMemDb();
  const insRun = db.prepare(`INSERT INTO ops_collector_runs (source, status, started_at_utc, finished_at_utc, error_code) VALUES (?, ?, ?, ?, ?)`);
  const t0 = new Date('2026-12-18T10:00:00Z');

  // 1st error -> no alert
  insRun.run('cpa_admitad', 'error', t0.toISOString(), t0.toISOString(), 'TIMEOUT');
  assert.equal(evaluateAlerts(db, { only: 'cpa', now: t0 }).length, 0);

  // 2nd error -> FIRING (warning)
  const t1 = new Date(t0.getTime() + 60_000);
  insRun.run('cpa_admitad', 'error', t1.toISOString(), t1.toISOString(), 'TIMEOUT');
  const ev2 = evaluateAlerts(db, { only: 'cpa', now: t1 });
  assert.equal(ev2.length, 1);
  assert.equal(ev2[0].eventType, 'firing');
  assert.equal(ev2[0].severity, 'warning');

  // 3rd error within cooldown -> suppressed
  const t2 = new Date(t0.getTime() + 120_000);
  insRun.run('cpa_admitad', 'error', t2.toISOString(), t2.toISOString(), 'TIMEOUT');
  const ev3 = evaluateAlerts(db, { only: 'cpa', now: t2 });
  assert.equal(ev3.length, 0);

  // 4th error -> escalated (critical) breaking cooldown
  const t3 = new Date(t0.getTime() + 180_000);
  insRun.run('cpa_admitad', 'error', t3.toISOString(), t3.toISOString(), 'TIMEOUT');
  const ev4 = evaluateAlerts(db, { only: 'cpa', now: t3 });
  assert.equal(ev4.length, 1);
  assert.equal(ev4[0].eventType, 'escalated');
  assert.equal(ev4[0].severity, 'critical');
  db.close();
});

test('catalog_offers_drop hysteresis: 200 -> 160 FIRING -> 175 stays FIRING -> 190 RESOLVED', () => {
  const db = createMemDb();
  const insCat = db.prepare(`INSERT INTO ops_catalog_snapshots (captured_at_utc, network, total_stores, active_offers) VALUES (?, 'all', 100, ?)`);
  const t0 = new Date('2026-12-18T10:00:00Z');
  insCat.run('2026-12-18T07:00:00Z', 200);
  insCat.run('2026-12-18T08:00:00Z', 200);
  insCat.run('2026-12-18T09:00:00Z', 200);
  insCat.run('2026-12-18T10:00:00Z', 160);

  const ev1 = evaluateAlerts(db, { only: 'catalog', now: t0 });
  assert.equal(ev1.length, 1);
  assert.equal(ev1[0].ruleKey, 'catalog_offers_drop');
  assert.equal(ev1[0].eventType, 'firing');

  // Return to 175 (< 200 * 0.92 = 184) -> stays FIRING (no resolved)
  insCat.run('2026-12-18T11:00:00Z', 175);
  const ev2 = evaluateAlerts(db, { only: 'catalog', now: new Date('2026-12-18T11:00:00Z') });
  assert.equal(ev2.length, 0);

  // Return to 190 (>= 184) -> RESOLVED
  insCat.run('2026-12-18T12:00:00Z', 190);
  const ev3 = evaluateAlerts(db, { only: 'catalog', now: new Date('2026-12-18T12:00:00Z') });
  assert.equal(ev3.length, 1);
  assert.equal(ev3[0].eventType, 'resolved');
  db.close();
});

test('PM2 ignores stopped cron workers, alerts on promoradar-ssr stopped, and handles negative restart delta', () => {
  const db = createMemDb();
  const insInfra = db.prepare(`INSERT INTO ops_infra_snapshots (captured_at_utc, pm2_summary_json, mem_used_pct, sqlite_wal_bytes) VALUES (?, ?, 40, 1024)`);
  insInfra.run('2026-12-18T09:50:00Z', JSON.stringify([
    { name: 'awin-promoradar-sync', status: 'stopped', restarts: 0 },
    { name: 'promoradar-ssr', status: 'online', restarts: 5 },
  ]));
  insInfra.run('2026-12-18T10:00:00Z', JSON.stringify([
    { name: 'awin-promoradar-sync', status: 'stopped', restarts: 0 },
    { name: 'promoradar-ssr', status: 'stopped', restarts: 1 }, // negative delta treated as 0
  ]));

  const ev = evaluateAlerts(db, { only: 'infra', now: new Date('2026-12-18T10:00:00Z') });
  assert.equal(ev.length, 1);
  assert.equal(ev[0].ruleKey, 'pm2_process_down:promoradar-ssr');
  assert.equal(ev[0].eventType, 'firing');
  db.close();
});

test('cj_session_expired, mute/dry-run, and HTML escaping', async () => {
  const db = createMemDb();
  db.prepare(`INSERT INTO ops_collector_runs (source, status, started_at_utc, finished_at_utc, error_code) VALUES ('cpa_cj', 'error', '2026-12-18T10:00:00Z', '2026-12-18T10:00:00Z', '401')`).run();

  const ev = evaluateAlerts(db, { only: 'cpa', now: new Date('2026-12-18T10:00:00Z') });
  assert.equal(ev[0].ruleKey, 'cj_session_expired');
  assert.equal(ev[0].severity, 'critical');

  // Dry-run does not call fetch
  let called = 0;
  const dryRes = await dispatchTelegramAlerts(db, ev, {
    dryRun: true,
    fetchImpl: async () => { called++; return new Response('{}', { status: 200 }); },
  });
  assert.equal(called, 0);
  assert.equal(dryRes.dryRun, true);

  assert.equal(escapeHtml('<script>&'), '&lt;script&gt;&amp;');
  db.close();
});

