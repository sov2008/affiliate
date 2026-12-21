import fs from 'node:fs';
import { DatabaseSync } from 'node:sqlite';

export interface QueueTelemetrySummary {
  pending: number;
  approved: number;
  dispatched: number;
  posted24h: number;
  postedTotal: number;
  failed: number;
  total: number;
  lastPostedAt: string | null;
  nextScheduledAt: string | null;
  lastError: string | null;
  channels: Record<string, number>;
}

export interface BlogSyndicationSummary {
  pm2Status: string;
  lastSyndicatedAt: string | null;
  syndicatedTotal: number;
  syndicated24h: number;
}

export function sanitizeQueueError(raw: unknown): string | null {
  if (raw === null || raw === undefined) return null;
  const cleaned = String(raw)
    .replace(/(bot\d+:[A-Za-z0-9_-]+|Bearer\s+[A-Za-z0-9._-]+|token=[A-Za-z0-9._-]+|api[_-]?key=[A-Za-z0-9._-]+)/gi, '[REDACTED]')
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleaned) return null;
  return cleaned.length > 160 ? `${cleaned.slice(0, 157)}...` : cleaned;
}

function toIsoOrNull(val: unknown): string | null {
  if (val === null || val === undefined || val === '') return null;
  if (typeof val === 'number' && Number.isFinite(val) && val > 0) {
    const ms = val < 1e12 ? val * 1000 : val;
    const d = new Date(ms);
    return Number.isNaN(d.getTime()) ? null : d.toISOString();
  }
  const str = String(val).trim();
  if (!str) return null;
  if (/^\d+$/.test(str)) {
    const num = Number(str);
    if (!Number.isFinite(num) || num <= 0) return null;
    const ms = num < 1e12 ? num * 1000 : num;
    const d = new Date(ms);
    return Number.isNaN(d.getTime()) ? null : d.toISOString();
  }
  const d = new Date(str);
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}

export function readQueueTelemetry(
  queueDbPath: string,
  nowMs: number = Date.now()
): { queue: QueueTelemetrySummary | null; syndication: Omit<BlogSyndicationSummary, 'pm2Status'> } {
  const emptySynd = { lastSyndicatedAt: null, syndicatedTotal: 0, syndicated24h: 0 };
  if (!queueDbPath || !fs.existsSync(queueDbPath)) {
    return { queue: null, syndication: emptySynd };
  }

  let db: DatabaseSync | null = null;
  try {
    db = new DatabaseSync(queueDbPath, { readOnly: true });
    db.exec('PRAGMA busy_timeout = 3000;');

    const tables = db
      .prepare(`SELECT name FROM sqlite_master WHERE type IN ('table', 'view')`)
      .all() as Array<{ name: string }>;
    const tableNames = new Set(tables.map((t) => String(t.name)));
    const tableName = tableNames.has('content_queue_v2')
      ? 'content_queue_v2'
      : tableNames.has('content_queue')
      ? 'content_queue'
      : null;
    if (!tableName) {
      return { queue: null, syndication: emptySynd };
    }

    const colRows = db.prepare(`PRAGMA table_info(${tableName})`).all() as Array<{ name: string }>;
    const cols = new Set(colRows.map((c) => String(c.name)));

    const statusRows = db
      .prepare(`SELECT status, COUNT(*) AS cnt FROM ${tableName} GROUP BY status`)
      .all() as Array<{ status: string; cnt: number }>;

    let pending = 0;
    let approved = 0;
    let dispatched = 0;
    let failed = 0;
    let total = 0;
    for (const r of statusRows) {
      const cnt = Number(r.cnt || 0);
      total += cnt;
      const st = String(r.status || '').toUpperCase();
      if (st === 'PENDING' || st === 'PENDING_APPROVAL') pending += cnt;
      else if (st === 'APPROVED') approved += cnt;
      else if (st === 'DISPATCHED' || st === 'POSTED') dispatched += cnt;
      else if (st === 'FAILED') failed += cnt;
    }

    const cutoff24hMs = nowMs - 24 * 3600_000;
    let posted24h = 0;
    let lastPostedAt: string | null = null;
    const tsCol = cols.has('updated_at') ? 'updated_at' : cols.has('created_at') ? 'created_at' : null;
    if (tsCol) {
      const p24 = db
        .prepare(`SELECT COUNT(*) AS cnt FROM ${tableName} WHERE UPPER(status) IN ('DISPATCHED', 'POSTED') AND ${tsCol} >= ?`)
        .get(cutoff24hMs) as { cnt?: number } | undefined;
      posted24h = Number(p24?.cnt || 0);

      const lastRow = db
        .prepare(`SELECT MAX(${tsCol}) AS ts FROM ${tableName} WHERE UPPER(status) IN ('DISPATCHED', 'POSTED')`)
        .get() as { ts?: unknown } | undefined;
      lastPostedAt = toIsoOrNull(lastRow?.ts);
    }

    let nextScheduledAt: string | null = null;
    if (cols.has('scheduled_at')) {
      const nextRow = db
        .prepare(`SELECT MIN(scheduled_at) AS ts FROM ${tableName} WHERE UPPER(status) = 'APPROVED' AND scheduled_at IS NOT NULL`)
        .get() as { ts?: unknown } | undefined;
      nextScheduledAt = toIsoOrNull(nextRow?.ts);
    }

    let lastError: string | null = null;
    if (cols.has('last_error')) {
      const orderCol = tsCol || 'rowid';
      const errRow = db
        .prepare(`SELECT last_error FROM ${tableName} WHERE last_error IS NOT NULL AND TRIM(last_error) != '' ORDER BY ${orderCol} DESC LIMIT 1`)
        .get() as { last_error?: string } | undefined;
      lastError = sanitizeQueueError(errRow?.last_error);
    }

    const channels: Record<string, number> = {};
    const channelCol = cols.has('target_platform')
      ? 'target_platform'
      : cols.has('platform')
      ? 'platform'
      : null;
    if (channelCol) {
      const chRows = db
        .prepare(`SELECT UPPER(COALESCE(${channelCol}, 'UNKNOWN')) AS ch, COUNT(*) AS cnt FROM ${tableName} WHERE UPPER(status) = 'APPROVED' GROUP BY ch`)
        .all() as Array<{ ch: string; cnt: number }>;
      for (const r of chRows) {
        channels[String(r.ch || 'UNKNOWN')] = Number(r.cnt || 0);
      }
    }

    let syndicatedTotal = 0;
    let syndicated24h = 0;
    let lastSyndicatedAt: string | null = null;
    if (channelCol) {
      const syndTotalRow = db
        .prepare(`SELECT COUNT(*) AS cnt FROM ${tableName} WHERE UPPER(status) IN ('DISPATCHED', 'POSTED') AND UPPER(COALESCE(${channelCol}, '')) = 'SOCIAL_SNIPPET'`)
        .get() as { cnt?: number } | undefined;
      syndicatedTotal = Number(syndTotalRow?.cnt || 0);

      if (tsCol) {
        const synd24Row = db
          .prepare(`SELECT COUNT(*) AS cnt FROM ${tableName} WHERE UPPER(status) IN ('DISPATCHED', 'POSTED') AND UPPER(COALESCE(${channelCol}, '')) = 'SOCIAL_SNIPPET' AND ${tsCol} >= ?`)
          .get(cutoff24hMs) as { cnt?: number } | undefined;
        syndicated24h = Number(synd24Row?.cnt || 0);

        const syndLastRow = db
          .prepare(`SELECT MAX(${tsCol}) AS ts FROM ${tableName} WHERE UPPER(status) IN ('DISPATCHED', 'POSTED') AND UPPER(COALESCE(${channelCol}, '')) = 'SOCIAL_SNIPPET'`)
          .get() as { ts?: unknown } | undefined;
        lastSyndicatedAt = toIsoOrNull(syndLastRow?.ts);
      }
    }

    return {
      queue: {
        pending,
        approved,
        dispatched,
        posted24h,
        postedTotal: dispatched,
        failed,
        total,
        lastPostedAt,
        nextScheduledAt,
        lastError,
        channels,
      },
      syndication: {
        lastSyndicatedAt,
        syndicatedTotal,
        syndicated24h,
      },
    };
  } catch {
    return { queue: null, syndication: emptySynd };
  } finally {
    try {
      db?.close();
    } catch {}
  }
}

