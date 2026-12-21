'use strict';

const fs = require('fs');
const path = require('path');

const DEFAULT_DB_PATH = process.env.SQLITE_DB_PATH
  ? path.resolve(process.env.SQLITE_DB_PATH)
  : path.resolve(__dirname, '../core/data/content_queue.sqlite');

function openSqlite(dbPath) {
  try {
    const { DatabaseSync } = require('node:sqlite');
    return { kind: 'node', db: new DatabaseSync(dbPath) };
  } catch {}
  const candidates = [
    process.env.PROMORADAR_NODE_MODULES ? path.join(process.env.PROMORADAR_NODE_MODULES, 'better-sqlite3') : '',
    '/var/www/promoradar.store/ssr/node_modules/better-sqlite3',
    path.resolve(__dirname, '../deals-portal/node_modules/better-sqlite3'),
    'better-sqlite3',
  ].filter(Boolean);
  for (const c of candidates) {
    try {
      const DB = require(c);
      return { kind: 'better', db: new DB(dbPath) };
    } catch {}
  }
  throw new Error('No SQLite driver available (node:sqlite or better-sqlite3)');
}

function extractRowUrl(row) {
  const candidates = [row.target_url, row.tracking_url];
  if (row.payload) {
    try {
      const parsed = JSON.parse(String(row.payload));
      if (parsed && typeof parsed.url === 'string') candidates.push(parsed.url);
    } catch {}
  }
  for (const raw of candidates) {
    const trimmed = String(raw || '').trim();
    if (trimmed) return trimmed;
  }
  return '';
}

function classifyUrl(rawUrl) {
  if (!rawUrl) return 'noUrl';
  const lower = rawUrl.toLowerCase();
  if (lower.includes('flirtcheck.site')) return 'flirtcheck';
  try {
    const host = new URL(rawUrl).hostname.toLowerCase();
    if (host === 'promoradar.store' || host === 'www.promoradar.store') {
      return 'promoradar';
    }
    return 'otherDomain';
  } catch {
    if (lower.includes('promoradar.store')) return 'promoradar';
    return 'otherDomain';
  }
}

function auditContentQueue(dbPath = DEFAULT_DB_PATH, options = {}) {
  const dryRun = Boolean(options.dryRun);
  if (!fs.existsSync(dbPath)) {
    return {
      ok: false,
      reason: 'db_missing',
      totalApproved: 0,
      promoradar: 0,
      flirtcheck: 0,
      otherDomain: 0,
      noUrl: 0,
      quarantined: 0,
      byChannel: {},
    };
  }

  const conn = openSqlite(dbPath);
  const db = conn.db;
  try {
    const tblRows = db.prepare("SELECT name FROM sqlite_master WHERE type IN ('table','view')").all();
    const tbls = new Set(tblRows.map((r) => String(r.name)));
    const tbl = tbls.has('content_queue_v2') ? 'content_queue_v2' : (tbls.has('content_queue') ? 'content_queue' : null);
    if (!tbl) {
      return {
        ok: false,
        reason: 'table_missing',
        totalApproved: 0,
        promoradar: 0,
        flirtcheck: 0,
        otherDomain: 0,
        noUrl: 0,
        quarantined: 0,
        byChannel: {},
      };
    }

    const cols = new Set(db.prepare(`PRAGMA table_info(${tbl})`).all().map((c) => String(c.name)));
    const selectCols = ['id', 'status'];
    for (const c of ['target_platform', 'platform', 'target_url', 'tracking_url', 'payload']) {
      if (cols.has(c)) selectCols.push(c);
    }

    const rows = db.prepare(`SELECT ${selectCols.join(', ')} FROM ${tbl} WHERE UPPER(status) = 'APPROVED'`).all();
    const summary = {
      ok: true,
      totalApproved: rows.length,
      promoradar: 0,
      flirtcheck: 0,
      otherDomain: 0,
      noUrl: 0,
      quarantined: 0,
      byChannel: {},
    };

    const toQuarantine = [];
    for (const row of rows) {
      const ch = String(row.target_platform || row.platform || 'UNKNOWN').toUpperCase();
      summary.byChannel[ch] = (summary.byChannel[ch] || 0) + 1;

      const url = extractRowUrl(row);
      const bucket = classifyUrl(url);
      summary[bucket]++;
      if (bucket === 'flirtcheck') {
        toQuarantine.push(row.id);
      }
    }

    if (!dryRun && toQuarantine.length > 0) {
      const hasLastError = cols.has('last_error');
      const hasUpdatedAt = cols.has('updated_at');
      const now = Date.now();
      const setClauses = ["status = 'REJECTED'"];
      if (hasLastError) setClauses.push("last_error = 'quarantined: legacy flirtcheck.site domain'");
      if (hasUpdatedAt) setClauses.push('updated_at = ?');
      const sql = `UPDATE ${tbl} SET ${setClauses.join(', ')} WHERE id = ? AND UPPER(status) = 'APPROVED'`;
      const stmt = db.prepare(sql);
      for (const id of toQuarantine) {
        if (hasUpdatedAt) stmt.run(now, id);
        else stmt.run(id);
        summary.quarantined++;
      }
    }

    return summary;
  } finally {
    try { db.close(); } catch {}
  }
}

function formatSummaryLine(s) {
  const chPairs = Object.entries(s.byChannel || {})
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([k, v]) => `${k}:${v}`)
    .join(',');
  return `[queue-audit] totalApproved=${s.totalApproved} promoradar=${s.promoradar} flirtcheck=${s.flirtcheck} otherDomain=${s.otherDomain} noUrl=${s.noUrl} quarantined=${s.quarantined} byChannel=${chPairs || 'none'}`;
}

if (require.main === module) {
  const args = process.argv.slice(2);
  const dryRun = args.includes('--dry-run');
  const dbArg = args.find((a) => a.startsWith('--db='));
  const dbPath = dbArg ? path.resolve(dbArg.slice(5)) : DEFAULT_DB_PATH;
  try {
    const res = auditContentQueue(dbPath, { dryRun });
    console.log(formatSummaryLine(res));
  } catch (err) {
    console.log(`[queue-audit] error=${String(err && err.message || err).slice(0, 120)}`);
    process.exitCode = 1;
  }
}

module.exports = { auditContentQueue, classifyUrl, extractRowUrl, formatSummaryLine };

