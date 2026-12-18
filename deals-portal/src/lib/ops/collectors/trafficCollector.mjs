import fs from 'node:fs';
import { DatabaseSync } from 'node:sqlite';

const BOT_UA_RE = /bot|crawl|spider|slurp|bingpreview|lighthouse|pagespeed|headless|puppeteer|playwright|selenium|curl|wget|python-requests|go-http-client|axios|uptime|monitoring|ahrefs|semrush|mj12bot|bytespider/i;

export function isBotUserAgent(ua) {
  if (!ua) return false;
  return BOT_UA_RE.test(String(ua));
}

export function isInternalPath(pagePath) {
  const p = String(pagePath || '').toLowerCase();
  return p.startsWith('/ops') || p.startsWith('/api/ops-') || p === '/health' || p === '/healthz';
}

export function classifySourceChannel(referrer, utmMedium, utmSource) {
  const med = String(utmMedium || '').toLowerCase().trim();
  const src = String(utmSource || '').toLowerCase().trim();
  const ref = String(referrer || '').toLowerCase().trim();

  if (med === 'organic' || med === 'seo') return 'organic';
  if (med === 'social') return 'social';

  if (/google\.|bing\.|duckduckgo\.|yahoo\.|yandex\.|ecosia\.|search\.brave\./.test(ref) || /^(google|bing|duckduckgo|yahoo|yandex)$/.test(src)) {
    return 'organic';
  }
  if (/t\.co|twitter\.|x\.com|facebook\.|fb\.|instagram\.|reddit\.|pinterest\.|tiktok\.|youtube\.|t\.me|telegram\./.test(ref) || /^(twitter|x|facebook|instagram|reddit|pinterest|tiktok|youtube|telegram)$/.test(src)) {
    return 'social';
  }
  if (!ref && !med && !src) return 'direct';
  if (ref.includes('promoradar.store')) return 'direct';
  if (ref || src) return 'referral';
  return 'unknown';
}

export function toHourBucketUtc(isoOrDate) {
  const d = new Date(isoOrDate || Date.now());
  if (Number.isNaN(d.getTime())) return new Date().toISOString().slice(0, 13) + ':00:00Z';
  return d.toISOString().slice(0, 13) + ':00:00Z';
}

export async function collectTraffic({ opsDb, hubDbPath, dryRun = false }) {
  if (!hubDbPath || !fs.existsSync(hubDbPath)) {
    return {
      source: 'traffic',
      status: 'not_configured',
      recordsUpserted: 0,
      errorCode: 'SOURCE_DB_MISSING',
      errorMessage: 'Hub SQLite database file not found'
    };
  }

  let hubDb;
  try {
    hubDb = new DatabaseSync(hubDbPath, { readOnly: true });
    hubDb.exec('PRAGMA busy_timeout = 3000;');

    const tables = hubDb
      .prepare(`SELECT name FROM sqlite_master WHERE type='table'`)
      .all()
      .map((r) => r.name);

    const targetTable = ['deal_history', 'click_events', 'clicks', 'user_history', 'tracking_events'].find((t) => tables.includes(t));
    if (!targetTable) {
      return {
        source: 'traffic',
        status: 'not_configured',
        recordsUpserted: 0,
        errorCode: 'SOURCE_TABLE_MISSING',
        errorMessage: 'No click tracking table found in hub DB'
      };
    }

    const cutoffMs = Date.now() - 48 * 60 * 60 * 1000;
    const cutoffIso = new Date(cutoffMs).toISOString();
    const rows = targetTable === 'deal_history'
      ? hubDb.prepare(`SELECT user_id, deal_slug, merchant_slug, status, updated_at FROM deal_history WHERE updated_at >= ?`).all(cutoffMs)
      : hubDb.prepare(`SELECT * FROM ${targetTable} WHERE COALESCE(created_at, event_at, timestamp, '') >= ?`).all(cutoffIso);

    const buckets = new Map();
    const minVelocity = new Map();
    const hourVelocity = new Map();

    let rawClicks = 0;
    let cleanClicks = 0;

    for (const row of rows) {
      const rawTs = row.updated_at ?? row.created_at ?? row.event_at ?? row.timestamp ?? Date.now();
      const ts = typeof rawTs === 'number' ? new Date(rawTs).toISOString() : String(rawTs);
      const hourBucket = toHourBucketUtc(ts);
      const minBucket = String(ts).slice(0, 16);
      const actor = String(row.session_id || row.ip_hash || row.user_id || '');
      const ua = row.user_agent || '';
      const pagePath = row.page_path || row.path || '';
      const channel = classifySourceChannel(row.referrer, row.utm_medium, row.utm_source);
      const storeSlug = String(row.store_slug || row.merchant_slug || 'unknown') || 'unknown';
      const network = String(row.network || 'unknown') || 'unknown';
      const eventType = String(row.event_type || 'click').toLowerCase();

      const key = `${hourBucket}|${channel}|${storeSlug}|${network}`;
      if (!buckets.has(key)) {
        buckets.set(key, {
          hour_bucket_utc: hourBucket,
          source_channel: channel,
          store_slug: storeSlug,
          network,
          raw_clicks: 0,
          clean_clicks: 0,
          code_copies: 0,
          store_follows: 0,
          sessions: new Set()
        });
      }
      const b = buckets.get(key);
      if (actor) b.sessions.add(actor);

      if (eventType === 'copy' || eventType === 'code_copy') {
        b.code_copies++;
        continue;
      }
      if (eventType === 'follow' || eventType === 'store_follow') {
        b.store_follows++;
        continue;
      }

      rawClicks++;
      b.raw_clicks++;

      let isBot = isBotUserAgent(ua) || isInternalPath(pagePath);
      if (!isBot && actor) {
        const mKey = `${actor}|${minBucket}`;
        const hKey = `${actor}|${hourBucket}`;
        const mCount = (minVelocity.get(mKey) || 0) + 1;
        const hCount = (hourVelocity.get(hKey) || 0) + 1;
        minVelocity.set(mKey, mCount);
        hourVelocity.set(hKey, hCount);
        if (mCount > 30 || hCount > 100) {
          isBot = true;
        }
      }

      if (!isBot) {
        cleanClicks++;
        b.clean_clicks++;
      }
    }

    let upserted = 0;
    if (!dryRun && opsDb && buckets.size > 0) {
      const stmt = opsDb.prepare(`
        INSERT INTO ops_traffic_hourly (
          hour_bucket_utc, source_channel, store_slug, network,
          raw_clicks, clean_clicks, code_copies, store_follows, unique_sessions
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(hour_bucket_utc, source_channel, store_slug, network) DO UPDATE SET
          raw_clicks = excluded.raw_clicks,
          clean_clicks = excluded.clean_clicks,
          code_copies = excluded.code_copies,
          store_follows = excluded.store_follows,
          unique_sessions = excluded.unique_sessions
      `);
      for (const b of buckets.values()) {
        stmt.run(
          b.hour_bucket_utc,
          b.source_channel,
          b.store_slug,
          b.network,
          b.raw_clicks,
          b.clean_clicks,
          b.code_copies,
          b.store_follows,
          b.sessions.size
        );
        upserted++;
      }
    } else {
      upserted = buckets.size;
    }

    const botFilteredPct = rawClicks > 0 ? Number((((rawClicks - cleanClicks) / rawClicks) * 100).toFixed(1)) : 0;
    return {
      source: 'traffic',
      status: 'ok',
      recordsUpserted: upserted,
      meta: { rawClicks, cleanClicks, botFilteredPct, buckets: buckets.size }
    };
  } catch (err) {
    return {
      source: 'traffic',
      status: 'error',
      recordsUpserted: 0,
      errorCode: 'TRAFFIC_ERR',
      errorMessage: String(err?.message || err).slice(0, 200)
    };
  } finally {
    try {
      hubDb?.close();
    } catch {}
  }
}

