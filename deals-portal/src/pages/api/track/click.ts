import type { APIRoute } from 'astro';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

export const prerender = false;

const MAX_BODY_BYTES = 2048;
const ALLOWED_EVENTS = new Set(['outbound_click', 'code_copy', 'store_follow']);

let dbInstance: DatabaseSync | null = null;
let cachedDbPath: string | null = null;

export function resolveRepoRoot(): string {
  const candidates = [
    process.env.PROMORADAR_ROOT,
    process.cwd(),
    path.resolve(process.cwd(), '..'),
    path.resolve(process.cwd(), '../..'),
    '/var/www/affiliate'
  ].filter(Boolean) as string[];

  for (const dir of candidates) {
    if (
      fs.existsSync(path.join(dir, 'scripts/ops_collect.mjs')) ||
      fs.existsSync(path.join(dir, 'scripts/audit_affiliate_links.cjs')) ||
      fs.existsSync(path.join(dir, 'core/data'))
    ) {
      return dir;
    }
  }
  return path.resolve(process.cwd(), '..');
}

export function resolveOpsDbPath(): string {
  return (
    process.env.OPS_METRICS_DB_PATH ||
    process.env.OPS_SQLITE_PATH ||
    path.join(resolveRepoRoot(), 'core/data/ops_metrics.sqlite')
  );
}

function getOpsDb(): DatabaseSync {
  const dbPath = resolveOpsDbPath();
  if (dbInstance && cachedDbPath === dbPath) return dbInstance;
  if (dbInstance) {
    try {
      dbInstance.close();
    } catch {}
    dbInstance = null;
    cachedDbPath = null;
  }
  fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  const db = new DatabaseSync(dbPath);
  db.exec('PRAGMA journal_mode = WAL; PRAGMA busy_timeout = 3000;');
  db.exec(`
    CREATE TABLE IF NOT EXISTS ops_outbound_events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      created_at_utc TEXT NOT NULL,
      event_type TEXT NOT NULL CHECK(event_type IN ('outbound_click', 'code_copy', 'store_follow')),
      store_slug TEXT NOT NULL,
      deal_id TEXT,
      network TEXT NOT NULL DEFAULT 'unknown',
      page_path TEXT NOT NULL,
      referrer TEXT,
      utm_source TEXT,
      utm_medium TEXT,
      user_agent TEXT,
      visitor_hash TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_ops_outbound_created ON ops_outbound_events(created_at_utc);
  `);
  dbInstance = db;
  cachedDbPath = dbPath;
  return db;
}

function isAllowedOrigin(request: Request): boolean {
  const origin = request.headers.get('origin') || '';
  const referer = request.headers.get('referer') || '';
  const check = origin || referer;
  if (!check) return false;
  try {
    const u = new URL(check);
    return (
      u.hostname === 'promoradar.store' ||
      u.hostname.endsWith('.promoradar.store') ||
      u.hostname === 'localhost' ||
      u.hostname === '127.0.0.1'
    );
  } catch {
    return false;
  }
}

export function computeVisitorHash(ip: string, ua: string, dateStr: string, salt: string): string {
  return crypto
    .createHash('sha256')
    .update(`${ip}|${ua}|${dateStr}|${salt}`, 'utf8')
    .digest('hex')
    .slice(0, 24);
}

function cleanSlug(val: unknown, maxLen: number): string {
  return String(val || 'unknown')
    .toLowerCase()
    .replace(/[^a-z0-9-_]/g, '')
    .slice(0, maxLen) || 'unknown';
}

function cleanStr(val: unknown, maxLen: number): string | null {
  if (val === null || val === undefined || val === '') return null;
  return String(val).slice(0, maxLen);
}

export const POST: APIRoute = async ({ request, clientAddress }) => {
  if (!isAllowedOrigin(request)) {
    return new Response('Forbidden', { status: 403, headers: { 'Cache-Control': 'no-store' } });
  }

  let rawBody = '';
  try {
    rawBody = await request.text();
  } catch {
    return new Response(null, { status: 204, headers: { 'Cache-Control': 'no-store' } });
  }

  if (Buffer.byteLength(rawBody, 'utf8') > MAX_BODY_BYTES) {
    return new Response('Payload Too Large', { status: 413, headers: { 'Cache-Control': 'no-store' } });
  }

  let payload: any = {};
  try {
    payload = JSON.parse(rawBody);
  } catch {
    return new Response(null, { status: 204, headers: { 'Cache-Control': 'no-store' } });
  }

  const eventType = String(payload?.eventType || '');
  if (!ALLOWED_EVENTS.has(eventType)) {
    return new Response(null, { status: 204, headers: { 'Cache-Control': 'no-store' } });
  }

  const nowIso = new Date().toISOString();
  const dateStr = nowIso.slice(0, 10);
  const ip =
    request.headers.get('x-real-ip') ||
    (request.headers.get('x-forwarded-for') || '').split(',')[0].trim() ||
    clientAddress ||
    '0.0.0.0';
  const ua = cleanStr(request.headers.get('user-agent'), 300) || '';
  const salt = process.env.OPS_HASH_SALT || process.env.OPS_ACCESS_TOKEN || 'promoradar-salt';
  const visitorHash = computeVisitorHash(ip, ua, dateStr, salt);

  try {
    const db = getOpsDb();
    db.prepare(`
      INSERT INTO ops_outbound_events (
        created_at_utc, event_type, store_slug, deal_id, network,
        page_path, referrer, utm_source, utm_medium, user_agent, visitor_hash
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      nowIso,
      eventType,
      cleanSlug(payload.storeSlug, 100),
      cleanStr(payload.dealId, 100),
      cleanSlug(payload.network || 'unknown', 40),
      cleanStr(payload.pagePath, 200) || '/',
      cleanStr(payload.referrer, 300),
      cleanStr(payload.utmSource, 80),
      cleanStr(payload.utmMedium, 80),
      ua || null,
      visitorHash
    );
  } catch (err) {
    console.warn('[track/click] SQLite write skipped:', (err as any)?.message || 'db_error');
  }

  return new Response(null, { status: 204, headers: { 'Cache-Control': 'no-store' } });
};

