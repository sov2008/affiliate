import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import { collectTraffic } from '../deals-portal/src/lib/ops/collectors/trafficCollector.mjs';
import { collectCjCommissions } from '../deals-portal/src/lib/ops/collectors/cpaCjCommissions.mjs';
import { collectAdmitadCommissions, collectAdmitadApps } from '../deals-portal/src/lib/ops/collectors/admitadCollector.mjs';
import { collectAwinTransactions } from '../deals-portal/src/lib/ops/collectors/cpaAwinTransactions.mjs';
import { evaluateAlerts } from '../deals-portal/src/lib/ops/alerts/evaluator.mjs';
import { dispatchTelegramAlerts, sendTestAlert } from '../deals-portal/src/lib/ops/alerts/telegram.mjs';

const execFileAsync = promisify(execFile);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

dotenv.config({ path: path.join(ROOT, '.env') });

const args = process.argv.slice(2);
const onlyArg = (args.find((a) => a.startsWith('--only=')) || '--only=all').split('=')[1];
const dryRun = args.includes('--dry-run');

const DB_PATH = process.env.OPS_METRICS_DB_PATH || process.env.OPS_SQLITE_PATH || path.join(ROOT, 'core/data/ops_metrics.sqlite');
const SCHEMA_PATH = path.join(ROOT, 'deals-portal/src/lib/ops/schema.sql');
const LOCK_PATH = path.join(os.tmpdir(), 'promoradar-ops-collect.lock');

function acquireLock() {
  if (fs.existsSync(LOCK_PATH)) {
    const stat = fs.statSync(LOCK_PATH);
    if (Date.now() - stat.mtimeMs < 10 * 60 * 1000) {
      console.error('Another ops_collect instance is running. Exiting.');
      process.exit(0);
    }
  }
  fs.writeFileSync(LOCK_PATH, String(process.pid), 'utf8');
}

function releaseLock() {
  try {
    if (fs.existsSync(LOCK_PATH)) fs.unlinkSync(LOCK_PATH);
  } catch {}
}

fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
acquireLock();
const db = new DatabaseSync(DB_PATH);
db.exec('PRAGMA busy_timeout = 10000;');
db.exec(fs.readFileSync(SCHEMA_PATH, 'utf8'));

function sanitizeError(err) {
  return String(err?.message || err || 'error')
    .replace(/Bearer\s+[A-Za-z0-9._-]+/gi, 'Bearer [REDACTED]')
    .slice(0, 200);
}

function recordRun(source, status, startedAt, recordsUpserted, errorCode = null, errorMessage = null) {
  if (dryRun) return;
  const finishedAt = new Date().toISOString();
  const durationMs = Math.max(0, Date.now() - Date.parse(startedAt));
  db.prepare(`
    INSERT INTO ops_collector_runs (source, status, started_at_utc, finished_at_utc, duration_ms, records_upserted, error_code, error_message)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(source, status, startedAt, finishedAt, durationMs, recordsUpserted, errorCode, errorMessage);
}

async function collectFxRates() {
  const startedAt = new Date().toISOString();
  const today = startedAt.slice(0, 10);
  const fallbackRates = { USD: 1, EUR: 1.08, GBP: 1.27, PLN: 0.25, UAH: 0.024, AED: 0.272 };
  let upserted = 0;
  try {
    if (!dryRun) {
      const stmt = db.prepare(`
        INSERT INTO ops_fx_rates (rate_date, currency, rate_to_usd)
        VALUES (?, ?, ?)
        ON CONFLICT(rate_date, currency) DO UPDATE SET rate_to_usd = excluded.rate_to_usd
      `);
      for (const [curr, rate] of Object.entries(fallbackRates)) {
        stmt.run(today, curr, rate);
        upserted++;
      }
    }
    recordRun('fx_rates', 'ok', startedAt, upserted);
  } catch (err) {
    recordRun('fx_rates', 'error', startedAt, upserted, 'FX_ERR', sanitizeError(err));
  }
}

async function collectAwin() {
  const startedAt = new Date().toISOString();
  const token = process.env.AWIN_API_TOKEN;
  const pubId = process.env.AWIN_PUBLISHER_ID || '3148787';
  if (!token) {
    recordRun('cpa_awin', 'not_configured', startedAt, 0, 'NO_TOKEN', 'Missing AWIN_API_TOKEN');
    return;
  }
  let upserted = 0;
  try {
    const mapRel = { joined: 'approved', pending: 'pending', rejected: 'rejected' };
    const stmt = db.prepare(`
      INSERT INTO ops_applications (network, advertiser_id, advertiser_name, status, source_method, last_checked_at_utc)
      VALUES ('awin', ?, ?, ?, 'api_sync', ?)
      ON CONFLICT(network, advertiser_id) DO UPDATE SET
        advertiser_name = excluded.advertiser_name,
        status = excluded.status,
        last_checked_at_utc = excluded.last_checked_at_utc
    `);
    const now = new Date().toISOString();
    for (const [rel, mappedStatus] of Object.entries(mapRel)) {
      const res = await fetch(`https://api.awin.com/publishers/${pubId}/programmes?relationship=${rel}`, {
        headers: { Authorization: `Bearer ${token}` },
        signal: AbortSignal.timeout(8000)
      });
      if (!res.ok) throw new Error(`HTTP_${res.status}`);
      const list = await res.json();
      if (Array.isArray(list)) {
        for (const p of list) {
          if (!dryRun) stmt.run(String(p.id), String(p.name || ''), mappedStatus, now);
          upserted++;
        }
      }
    }
    recordRun('apps_awin', 'ok', startedAt, upserted);
  } catch (err) {
    recordRun('apps_awin', 'error', startedAt, upserted, 'AWIN_ERR', sanitizeError(err));
  }
}

async function collectCj() {
  const startedAt = new Date().toISOString();
  const key = process.env.CJ_PERSONAL_ACCESS_TOKEN || process.env.CJ_API_TOKEN || process.env.CJ_DEV_KEY || process.env.CJ_API_KEY;
  const cid = process.env.CJ_CID || process.env.CJ_COMPANY_ID || process.env.CJ_PUBLISHER_ID || '8102806';
  if (!key) {
    recordRun('apps_cj', 'not_configured', startedAt, 0, 'NO_TOKEN', 'Missing env: CJ_PERSONAL_ACCESS_TOKEN|CJ_API_TOKEN|CJ_DEV_KEY|CJ_API_KEY');
    return;
  }
  let upserted = 0;
  try {
    const stmt = db.prepare(`
      INSERT INTO ops_applications (network, advertiser_id, advertiser_name, status, source_method, last_checked_at_utc)
      VALUES ('cj', ?, ?, 'approved', 'api_sync', ?)
      ON CONFLICT(network, advertiser_id) DO UPDATE SET
        advertiser_name = excluded.advertiser_name,
        status = 'approved',
        last_checked_at_utc = excluded.last_checked_at_utc
    `);
    const now = new Date().toISOString();
    let pageNum = 1;
    let totalMatched = Infinity;
    while ((pageNum - 1) * 100 < totalMatched && pageNum <= 10) {
      const res = await fetch(
        `https://advertiser-lookup.api.cj.com/v2/advertiser-lookup?requestor-cid=${cid}&advertiser-ids=joined&records-per-page=100&page-number=${pageNum}`,
        { headers: { Authorization: `Bearer ${key}` }, signal: AbortSignal.timeout(8000) }
      );
      if (!res.ok) throw new Error(`HTTP_${res.status}`);
      const xml = await res.text();
      const totalMatch = xml.match(/total-matched="(\d+)"/);
      if (totalMatch) totalMatched = Number(totalMatch[1]);
      const blocks = xml.match(/<advertiser>[\s\S]*?<\/advertiser>/g) || [];
      if (blocks.length === 0) break;
      for (const b of blocks) {
        const id = (b.match(/<advertiser-id>(\d+)<\/advertiser-id>/) || [])[1];
        const name = (b.match(/<advertiser-name>([^<]+)<\/advertiser-name>/) || [])[1]?.replace(/&amp;/g, '&');
        if (id && name) {
          if (!dryRun) stmt.run(id, name, now);
          upserted++;
        }
      }
      if (blocks.length < 100) break;
      pageNum++;
    }
    recordRun('apps_cj', 'ok', startedAt, upserted);
  } catch (err) {
    recordRun('apps_cj', 'error', startedAt, upserted, 'CJ_ERR', sanitizeError(err));
  }
}

async function collectAdmitad() {
  const startedAt = new Date().toISOString();
  const token = process.env.ADMITAD_ACCESS_TOKEN;
  if (!token) {
    recordRun('cpa_admitad', 'not_configured', startedAt, 0, 'NO_TOKEN', 'Missing ADMITAD_ACCESS_TOKEN');
    return;
  }
  recordRun('cpa_admitad', 'ok', startedAt, 0);
}

function resolveRepoRoot() {
  const candidates = [
    process.env.PROMORADAR_ROOT,
    ROOT,
    '/var/www/affiliate'
  ].filter(Boolean);
  for (const dir of candidates) {
    if (fs.existsSync(path.join(dir, 'deals-portal/src/data/couponsData.ts'))) {
      return dir;
    }
  }
  return ROOT;
}

function collectCatalog() {
  const startedAt = new Date().toISOString();
  try {
    const repoRoot = resolveRepoRoot();
    const tsPath = path.join(repoRoot, 'deals-portal/src/data/couponsData.ts');
    const ts = fs.readFileSync(tsPath, 'utf8');
    let totalStores = 0;
    let activeOffers = 0;
    const sMatch = ts.match(/export const STORES_DATA[^=]*=\s*(\[[\s\S]*?\n\]);/);
    const cMatch = ts.match(/export const COUPONS_DATA[^=]*=\s*(\[[\s\S]*?\n\]);/);
    if (sMatch && cMatch) {
      totalStores = JSON.parse(sMatch[1]).length;
      activeOffers = JSON.parse(cMatch[1]).length;
    } else {
      totalStores = (ts.match(/"slug":\s*"[^"]+"/g) || []).length;
      activeOffers = (ts.match(/"storeSlug":\s*"[^"]+"/g) || []).length;
    }
    if (!dryRun) {
      db.prepare(`
        INSERT INTO ops_catalog_snapshots (captured_at_utc, network, total_stores, stores_with_active_offers, active_offers, sync_status)
        VALUES (?, 'all', ?, ?, ?, 'ok')
      `).run(new Date().toISOString(), totalStores, totalStores, activeOffers);
    }
    recordRun('catalog', 'ok', startedAt, 1);
  } catch (err) {
    recordRun('catalog', 'error', startedAt, 0, 'CATALOG_ERR', sanitizeError(err));
  }
}

async function collectInfra() {
  const startedAt = new Date().toISOString();
  try {
    let pm2Summary = [];
    try {
      const { stdout } = await execFileAsync('pm2', ['jlist'], { timeout: 2500, maxBuffer: 2 * 1024 * 1024 });
      const list = JSON.parse(stdout);
      if (Array.isArray(list)) {
        pm2Summary = list.map((p) => ({
          name: String(p.name || 'unknown'),
          pm_id: Number(p.pm_id ?? -1),
          status: String(p.pm2_env?.status || 'unknown'),
          restarts: Number(p.pm2_env?.restart_time ?? 0),
          memoryBytes: Number(p.monit?.memory ?? 0)
        }));
      }
    } catch {}
    const totalMem = os.totalmem();
    const freeMem = os.freemem();
    const memUsedPct = totalMem > 0 ? Number((((totalMem - freeMem) / totalMem) * 100).toFixed(1)) : 0;
    const walPath = `${DB_PATH}-wal`;
    const walBytes = fs.existsSync(walPath) ? fs.statSync(walPath).size : 0;

    if (!dryRun) {
      db.prepare(`
        INSERT INTO ops_infra_snapshots (captured_at_utc, pm2_summary_json, mem_used_pct, sqlite_wal_bytes)
        VALUES (?, ?, ?, ?)
      `).run(new Date().toISOString(), JSON.stringify(pm2Summary), memUsedPct, walBytes);
    }
    recordRun('infra', 'ok', startedAt, 1);
  } catch (err) {
    recordRun('infra', 'error', startedAt, 0, 'INFRA_ERR', sanitizeError(err));
  }
}

function runRetention() {
  if (dryRun) return;
  const infraCutoff = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
  const runsCutoff = new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString();
  const outboundCutoff = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString();
  const alertHistCutoff = new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString();
  db.prepare('DELETE FROM ops_infra_snapshots WHERE captured_at_utc < ?').run(infraCutoff);
  db.prepare('DELETE FROM ops_collector_runs WHERE finished_at_utc < ?').run(runsCutoff);
  db.prepare('DELETE FROM ops_outbound_events WHERE created_at_utc < ?').run(outboundCutoff);
  db.prepare('DELETE FROM ops_alert_history WHERE created_at_utc < ?').run(alertHistCutoff);
}

async function main() {
  const noAlerts = process.argv.includes('--no-alerts');
  const isTestAlert = process.argv.includes('--test-alert');
  const muteIdx = process.argv.indexOf('--mute');

  if (isTestAlert) {
    const res = await sendTestAlert();
    console.log('Test alert result:', JSON.stringify(res));
    return;
  }

  if (muteIdx !== -1) {
    const targetRule = process.argv[muteIdx + 1];
    const mins = Number(process.argv[muteIdx + 2] || 60);
    if (!targetRule || !Number.isFinite(mins) || mins <= 0) {
      console.error('Usage: --mute <rule_key|all> <minutes>');
      process.exit(1);
    }
    const untilIso = new Date(Date.now() + mins * 60_000).toISOString();
    if (targetRule === 'all') {
      db.prepare('UPDATE ops_alert_state SET muted_until_utc = ?, updated_at_utc = ?').run(untilIso, new Date().toISOString());
    } else {
      db.prepare(`
        INSERT INTO ops_alert_state (rule_key, state, severity, muted_until_utc, updated_at_utc)
        VALUES (?, 'ok', 'warning', ?, ?)
        ON CONFLICT(rule_key) DO UPDATE SET muted_until_utc = excluded.muted_until_utc, updated_at_utc = excluded.updated_at_utc
      `).run(targetRule, untilIso, new Date().toISOString());
    }
    console.log(`Muted ${targetRule} until ${untilIso}`);
    return;
  }

  acquireLock();
  try {
    const runAll = onlyArg === 'all';
    if (runAll || onlyArg === 'cpa') {
      await collectFxRates();
      const cjStarted = new Date().toISOString();
      const cjRes = await collectCjCommissions({ opsDb: db, dryRun });
      recordRun(cjRes.source, cjRes.status, cjStarted, cjRes.recordsUpserted, cjRes.errorCode || null, cjRes.errorMessage || null);
      const admStarted = new Date().toISOString();
      const admRes = await collectAdmitadCommissions({ opsDb: db, dryRun });
      recordRun(admRes.source, admRes.status, admStarted, admRes.recordsUpserted, admRes.errorCode || null, admRes.errorMessage || null);
      const awinTxStarted = new Date().toISOString();
      const awinTxRes = await collectAwinTransactions({ opsDb: db, dryRun });
      recordRun(awinTxRes.source, awinTxRes.status, awinTxStarted, awinTxRes.recordsUpserted, awinTxRes.errorCode || null, awinTxRes.errorMessage || null);
    }
    if (runAll || onlyArg === 'apps') {
      const admAppStarted = new Date().toISOString();
      const [, , admAppRes] = await Promise.all([
        collectAwin(),
        collectCj(),
        collectAdmitadApps({ opsDb: db, dryRun }),
      ]);
      recordRun(admAppRes.source, admAppRes.status, admAppStarted, admAppRes.recordsUpserted, admAppRes.errorCode || null, admAppRes.errorMessage || null);
    }
    if (runAll || onlyArg === 'traffic') {
      const tStarted = new Date().toISOString();
      const hubDbPath = process.env.OPS_HUB_DB_PATH || process.env.HUB_DB_PATH || process.env.DATABASE_PATH || path.join(ROOT, 'core/data/hub.sqlite');
      const tRes = await collectTraffic({ opsDb: db, hubDbPath, dryRun });
      recordRun(tRes.source, tRes.status, tStarted, tRes.recordsUpserted, tRes.errorCode || null, tRes.errorMessage || null);
      if (dryRun) console.log('Traffic summary:', tRes);
    }
    if (runAll || onlyArg === 'catalog') collectCatalog();
    if (runAll || onlyArg === 'infra') await collectInfra();
    runRetention();
    try {
      const alertEvents = evaluateAlerts(db, { only: onlyArg });
      await dispatchTelegramAlerts(db, alertEvents, { dryRun, noAlerts });
    } catch (alertErr) {
      console.error('Alerting non-fatal error:', sanitizeError(alertErr));
    }
    console.log(`✅ ops_collect (${onlyArg}, dryRun=${dryRun}) finished -> ${DB_PATH}`);
  } finally {
    releaseLock();
  }
}

main().catch((err) => {
  releaseLock();
  console.error('Fatal ops_collect error:', err);
  process.exit(1);
});
