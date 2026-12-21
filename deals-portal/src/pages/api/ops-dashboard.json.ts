import type { APIRoute } from 'astro';
import fs from 'node:fs';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { DatabaseSync } from 'node:sqlite';
import { STORES_DATA, COUPONS_DATA } from '../../data/couponsData';
import { checkOpsAuth, getOpsSecurityHeaders } from '../../lib/opsAuth';
import { getOrSetSwr } from '../../lib/serverCache';
import { readQueueTelemetry } from '../../lib/ops/queueTelemetry';

export const prerender = false;

const execFileAsync = promisify(execFile);

function getDbPath() {
  return (
    process.env.OPS_METRICS_DB_PATH ||
    process.env.OPS_SQLITE_PATH ||
    path.join(resolveRepoRoot(), 'core/data/ops_metrics.sqlite')
  );
}

function resolveRepoRoot(): string {
  const candidates = [
    process.env.PROMORADAR_ROOT,
    process.cwd(),
    path.resolve(process.cwd(), '..'),
    path.resolve(process.cwd(), '../..'),
    '/var/www/affiliate'
  ].filter(Boolean) as string[];

  for (const dir of candidates) {
    if (fs.existsSync(path.join(dir, 'scripts/audit_affiliate_links.cjs')) || fs.existsSync(path.join(dir, 'core/data'))) {
      return dir;
    }
  }
  return path.resolve(process.cwd(), '..');
}

function readAffiliateAuditStatus() {
  const LOCK_TTL_MS = 15 * 60 * 1000;
  try {
    const repoRoot = resolveRepoRoot();
    const dataDir = path.join(repoRoot, 'core/data');
    const statusFile = path.join(dataDir, 'affiliate_audit_status.json');
    const lockFile = path.join(dataDir, 'affiliate_audit.lock');

    let running = false;
    try {
      if (fs.existsSync(lockFile)) {
        const stat = fs.statSync(lockFile);
        running = Date.now() - stat.mtimeMs < LOCK_TTL_MS;
      }
    } catch {
      running = false;
    }

    if (!fs.existsSync(statusFile)) {
      return { available: false, running };
    }

    const parsed = JSON.parse(fs.readFileSync(statusFile, 'utf8'));
    if (!parsed || typeof parsed !== 'object') {
      return { available: false, running };
    }

    return {
      available: true,
      running,
      ...parsed
    };
  } catch {
    return { available: false, running: false };
  }
}

function getRangeCutoffIso(range: string): string {
  const now = new Date();
  if (range === '7d') return new Date(now.getTime() - 7 * 86400_000).toISOString();
  if (range === '30d') return new Date(now.getTime() - 30 * 86400_000).toISOString();
  if (range === 'mtd') return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1)).toISOString();
  return new Date(now.getTime() - 24 * 3600_000).toISOString();
}

async function getPm2Processes() {
  try {
    const { stdout } = await execFileAsync('pm2', ['jlist'], {
      timeout: 2500,
      maxBuffer: 2 * 1024 * 1024
    });
    const list = JSON.parse(stdout);
    if (!Array.isArray(list)) return [];
    const now = Date.now();
    return list.map((p: any) => ({
      name: String(p.name || 'unknown'),
      pm_id: Number(p.pm_id ?? -1),
      pid: Number(p.pid ?? 0),
      status: String(p.pm2_env?.status || 'unknown'),
      uptimeMs: p.pm2_env?.pm_uptime ? Math.max(0, now - Number(p.pm2_env.pm_uptime)) : 0,
      restarts: Number(p.pm2_env?.restart_time ?? 0),
      unstableRestarts: Number(p.pm2_env?.unstable_restarts ?? 0),
      cpu: Number(p.monit?.cpu ?? 0),
      memoryBytes: Number(p.monit?.memory ?? 0)
    }));
  } catch {
    return [];
  }
}

export const GET: APIRoute = async ({ request, url }) => {
  const authResp = checkOpsAuth(request, 'json');
  if (authResp) return authResp;

  const start = Date.now();
  const range = url.searchParams.get('range') || '24h';
  const tz = url.searchParams.get('tz') || 'Europe/Kyiv';
  const trafficMode = url.searchParams.get('trafficMode') === 'raw' ? 'raw' : 'clean';
  const networkFilter = url.searchParams.get('network') || 'all';
  const dbPath = getDbPath();

  const sourcesHealth: Record<string, { status: string; lastRunAt: string | null; errorCode: string | null; errorMessage: string | null }> = {};
  const appsByNetwork: Record<string, { approved: number | null; pending: number | null; rejected: number | null }> = {
    awin: { approved: null, pending: null, rejected: null },
    cj: { approved: null, pending: null, rejected: null },
    admitad: { approved: null, pending: null, rejected: null }
  };

  let catalogSnapshot: any = null;
  let infraSnapshot: any = null;
  let outboundClicks: number | null = null;
  let rawClicksTotal = 0;
  let cleanClicksTotal = 0;
  let codeCopies = 0;
  let storeFollows = 0;
  let uniqueSessions = 0;
  let trafficByChannel: Record<string, number> = {};
  let topStoresByTraffic: Array<{ storeSlug: string; clicks: number; codeCopies: number; network: string; activeOffersCount: number }> = [];
  let cjApprovedUsd: number | null = null;
  let cjPendingUsd: number | null = null;
  let awinApprovedUsd: number | null = null;
  let awinPendingUsd: number | null = null;
  let awinDeclinedUsd: number | null = null;
  let admitadApprovedUsd: number | null = null;
  let admitadPendingUsd: number | null = null;
  let admitadDeclinedUsd: number | null = null;
  let recentTransactions: any[] = [];
  let activeAlerts: any[] = [];
  let recentAlertHistory: any[] = [];

  if (fs.existsSync(dbPath)) {
    const db = new DatabaseSync(dbPath, { readOnly: true });
    db.exec('PRAGMA busy_timeout = 3000;');

    const runs = db
      .prepare(
        `SELECT source, status, finished_at_utc, error_code, error_message
         FROM ops_collector_runs
         WHERE id IN (SELECT MAX(id) FROM ops_collector_runs GROUP BY source)`
      )
      .all() as any[];

    for (const r of runs) {
      sourcesHealth[r.source] = {
        status: r.status,
        lastRunAt: r.finished_at_utc,
        errorCode: r.error_code || null,
        errorMessage: r.error_message || null
      };
    }

    const appRows = db
      .prepare(`SELECT network, status, COUNT(*) as cnt FROM ops_applications GROUP BY network, status`)
      .all() as any[];

    const appSourceMap: Record<string, string> = { awin: 'apps_awin', cj: 'apps_cj', admitad: 'cpa_admitad' };
    for (const net of ['awin', 'cj', 'admitad']) {
      const srcStatus = sourcesHealth[appSourceMap[net]]?.status || sourcesHealth[`cpa_${net}`]?.status;
      if (srcStatus === 'ok' || srcStatus === 'partial') {
        appsByNetwork[net] = { approved: 0, pending: 0, rejected: 0 };
      }
    }

    for (const row of appRows) {
      if (appsByNetwork[row.network] && appsByNetwork[row.network][row.status as 'approved' | 'pending' | 'rejected'] !== null) {
        appsByNetwork[row.network][row.status as 'approved' | 'pending' | 'rejected'] = Number(row.cnt);
      }
    }

    const cutoffIso = getRangeCutoffIso(range);
    if (sourcesHealth.traffic?.status === 'ok' || sourcesHealth.traffic?.status === 'partial') {
      const tRows = db
        .prepare(
          `SELECT source_channel, store_slug, network,
                  SUM(raw_clicks) as raw_c, SUM(clean_clicks) as clean_c,
                  SUM(code_copies) as copies, SUM(store_follows) as follows,
                  SUM(unique_sessions) as sessions
           FROM ops_traffic_hourly
           WHERE hour_bucket_utc >= ?
           GROUP BY source_channel, store_slug, network`
        )
        .all(cutoffIso) as any[];

      const offersCountByStore = new Map<string, number>();
      for (const c of COUPONS_DATA) {
        offersCountByStore.set(c.storeSlug, (offersCountByStore.get(c.storeSlug) || 0) + 1);
      }

      const storeAgg = new Map<string, { clicks: number; codeCopies: number; network: string }>();
      for (const r of tRows) {
        const rawC = Number(r.raw_c || 0);
        const cleanC = Number(r.clean_c || 0);
        const c = trafficMode === 'raw' ? rawC : cleanC;
        rawClicksTotal += rawC;
        cleanClicksTotal += cleanC;
        codeCopies += Number(r.copies || 0);
        storeFollows += Number(r.follows || 0);
        uniqueSessions += Number(r.sessions || 0);
        trafficByChannel[r.source_channel] = (trafficByChannel[r.source_channel] || 0) + c;

        const prev = storeAgg.get(r.store_slug) || { clicks: 0, codeCopies: 0, network: r.network || 'unknown' };
        prev.clicks += c;
        prev.codeCopies += Number(r.copies || 0);
        storeAgg.set(r.store_slug, prev);
      }

      outboundClicks = trafficMode === 'raw' ? rawClicksTotal : cleanClicksTotal;
      topStoresByTraffic = [...storeAgg.entries()]
        .sort((a, b) => b[1].clicks - a[1].clicks)
        .slice(0, 15)
        .map(([storeSlug, val]) => ({
          storeSlug,
          clicks: val.clicks,
          codeCopies: val.codeCopies,
          network: val.network,
          activeOffersCount: offersCountByStore.get(storeSlug) || 0
        }));
    }

    if (sourcesHealth.cpa_cj?.status === 'ok') {
      const txRows = db
        .prepare(`SELECT status, SUM(commission_usd) as usd FROM ops_cpa_transactions WHERE network = 'cj' AND event_at_utc >= ? GROUP BY status`)
        .all(cutoffIso) as any[];
      cjApprovedUsd = 0;
      cjPendingUsd = 0;
      for (const r of txRows) {
        if (r.status === 'approved') cjApprovedUsd += Number(r.usd || 0);
        if (r.status === 'pending') cjPendingUsd += Number(r.usd || 0);
      }
    }

    catalogSnapshot = db.prepare(`SELECT * FROM ops_catalog_snapshots ORDER BY id DESC LIMIT 1`).get();
    infraSnapshot = db.prepare(`SELECT * FROM ops_infra_snapshots ORDER BY id DESC LIMIT 1`).get();
    if (sourcesHealth.cpa_awin?.status === 'ok') {
      const rows = db.prepare(`SELECT status, COALESCE(SUM(commission_usd), 0) AS total FROM ops_cpa_transactions WHERE network = 'awin' AND event_at_utc >= ? GROUP BY status`).all(cutoffIso) as Array<{ status: string; total: number }>;
      awinApprovedUsd = 0; awinPendingUsd = 0; awinDeclinedUsd = 0;
      for (const r of rows) {
        if (r.status === 'approved') awinApprovedUsd = Number(r.total || 0);
        else if (r.status === 'pending') awinPendingUsd = Number(r.total || 0);
        else if (r.status === 'declined') awinDeclinedUsd = Number(r.total || 0);
      }
    }

    if (sourcesHealth.cpa_admitad?.status === 'ok') {
      const rows = db.prepare(`SELECT status, COALESCE(SUM(commission_usd), 0) AS total FROM ops_cpa_transactions WHERE network = 'admitad' AND event_at_utc >= ? GROUP BY status`).all(cutoffIso) as Array<{ status: string; total: number }>;
      admitadApprovedUsd = 0; admitadPendingUsd = 0; admitadDeclinedUsd = 0;
      for (const r of rows) {
        if (r.status === 'approved') admitadApprovedUsd = Number(r.total || 0);
        else if (r.status === 'pending') admitadPendingUsd = Number(r.total || 0);
        else if (r.status === 'declined') admitadDeclinedUsd = Number(r.total || 0);
      }
    }

    try {
      recentTransactions = db
        .prepare(`SELECT network, advertiser_name, status, commission_usd, currency, event_at_utc FROM ops_cpa_transactions ORDER BY event_at_utc DESC LIMIT 20`)
        .all() as any[];
    } catch {
      recentTransactions = [];
    }

    try {
      activeAlerts = db
        .prepare(`SELECT rule_key, severity, first_fired_at_utc, last_summary, muted_until_utc FROM ops_alert_state WHERE state = 'firing' ORDER BY severity DESC, first_fired_at_utc DESC`)
        .all() as any[];
      recentAlertHistory = db
        .prepare(`SELECT created_at_utc, rule_key, event_type, severity, message_summary, telegram_ok, error_code FROM ops_alert_history ORDER BY id DESC LIMIT 20`)
        .all() as any[];
    } catch {
      activeAlerts = [];
      recentAlertHistory = [];
    }

    db.close();
  }

  const pm2Res = await getOrSetSwr('pm2-jlist', getPm2Processes, {
    ttlMs: 15_000,
    staleWhileRevalidateMs: 60_000
  });

  const isPartial =
    !fs.existsSync(dbPath) ||
    Object.values(sourcesHealth).some((s) => s.status === 'error' || s.status === 'partial' || s.status === 'not_configured');

  const botFilteredPct = rawClicksTotal > 0 ? Number((((rawClicksTotal - cleanClicksTotal) / rawClicksTotal) * 100).toFixed(1)) : null;
  const totalUsd = cjApprovedUsd !== null && cjPendingUsd !== null ? cjApprovedUsd + cjPendingUsd : null;
  const hasAnyOkCpa = [sourcesHealth.cpa_cj?.status, sourcesHealth.cpa_awin?.status, sourcesHealth.cpa_admitad?.status].includes('ok');
  const totalAllUsd = hasAnyOkCpa
    ? (cjApprovedUsd || 0) + (cjPendingUsd || 0) + (awinApprovedUsd || 0) + (awinPendingUsd || 0) + (admitadApprovedUsd || 0) + (admitadPendingUsd || 0)
    : null;
  const effectiveEpc = outboundClicks && outboundClicks > 0 && totalAllUsd !== null ? Number((totalAllUsd / outboundClicks).toFixed(4)) : null;

  // Read-only Blog & OG preview telemetry
  const blogSummary = (() => {
    const out = {
      available: false,
      publishedCount: 0,
      draftCount: 0,
      lastDailyDate: null as string | null,
      lastPostTitle: null as string | null,
      lastPostAt: null as string | null,
      webpCount: 0
    };
    try {
      const repoRoot = resolveRepoRoot();
      const blogDbPath = path.join(repoRoot, 'core/data/blog.sqlite');
      const ogDir = path.join(repoRoot, 'core/data/blog-og');
      if (fs.existsSync(ogDir)) {
        out.webpCount = fs.readdirSync(ogDir).filter((f) => f.toLowerCase().endsWith('.webp')).length;
      }
      if (fs.existsSync(blogDbPath)) {
        const bdb = new DatabaseSync(blogDbPath, { readOnly: true });
        bdb.exec('PRAGMA busy_timeout = 2000;');
        const counts = bdb
          .prepare(`SELECT status, COUNT(*) AS cnt FROM blog_posts GROUP BY status`)
          .all() as Array<{ status: string; cnt: number }>;
        for (const r of counts) {
          if (r.status === 'published') out.publishedCount += Number(r.cnt || 0);
          else if (r.status === 'draft') out.draftCount += Number(r.cnt || 0);
        }
        const lastDaily = bdb
          .prepare(
            `SELECT substr(COALESCE(published_at, updated_at), 1, 10) AS d
             FROM blog_posts
             WHERE post_type = 'daily' AND status = 'published'
             ORDER BY COALESCE(published_at, updated_at) DESC
             LIMIT 1`
          )
          .get() as { d?: string } | undefined;
        out.lastDailyDate = lastDaily?.d || null;

        const lastPost = bdb
          .prepare(
            `SELECT title, COALESCE(published_at, updated_at) AS ts
             FROM blog_posts
             WHERE status = 'published'
             ORDER BY COALESCE(published_at, updated_at) DESC
             LIMIT 1`
          )
          .get() as { title?: string; ts?: string } | undefined;
        out.lastPostTitle = lastPost?.title || null;
        out.lastPostAt = lastPost?.ts || null;
        bdb.close();
        out.available = true;
      }
    } catch {
      // Safe fallback when blog.sqlite or blog-og is absent/unreadable
    }
    return out;
  })();

  // Safe disk, active release, and catalog mtime telemetry
  let diskUsedPct: number | null = null;
  let diskFreeGb: number | null = null;
  try {
    const s = fs.statfsSync('/');
    if (s && s.blocks > 0) {
      diskUsedPct = Number((((s.blocks - s.bfree) / s.blocks) * 100).toFixed(1));
      diskFreeGb = Number(((s.bavail * s.bsize) / (1024 ** 3)).toFixed(1));
    }
  } catch {
    diskUsedPct = null;
    diskFreeGb = null;
  }

  let activeRelease: string | null = null;
  for (const link of ['/var/www/promoradar.store/current', '/var/www/promoradar.store/ssr']) {
    try {
      if (fs.existsSync(link)) {
        activeRelease = path.basename(fs.realpathSync(link));
        break;
      }
    } catch {}
  }

  let catalogUpdatedAt: string | null = null;
  try {
    const couponsPath = path.join(resolveRepoRoot(), 'deals-portal/src/data/couponsData.ts');
    if (fs.existsSync(couponsPath)) {
      catalogUpdatedAt = fs.statSync(couponsPath).mtime.toISOString();
    }
  } catch {
    catalogUpdatedAt = null;
  }

  return new Response(
    JSON.stringify({
      updatedAt: new Date().toISOString(),
      filters: { range, tz, trafficMode, network: networkFilter },
      isPartial,
      sourcesHealth,
      traffic: {
        outboundClicks,
        botFilteredPct,
        codeCopies,
        storeFollows,
        uniqueSessions,
        effectiveEpc,
        trafficByChannel,
        topStoresByTraffic
      },
      cpa: {
        awin: {
          joined: appsByNetwork.awin.approved,
          pending: appsByNetwork.awin.pending,
          rejected: appsByNetwork.awin.rejected,
          approvedUsd: awinApprovedUsd,
          pendingUsd: awinPendingUsd,
          declinedUsd: awinDeclinedUsd,
          status: sourcesHealth.cpa_awin?.status || 'not_configured',
          appsStatus: sourcesHealth.apps_awin?.status || 'not_configured',
        },
        cj: {
          joined: appsByNetwork.cj.approved,
          approvedUsd: cjApprovedUsd,
          pendingUsd: cjPendingUsd,
          status: sourcesHealth.cpa_cj?.status || 'not_configured',
          appsStatus: sourcesHealth.apps_cj?.status || 'not_configured'
        },
        admitad: {
          active: appsByNetwork.admitad.approved,
          pending: appsByNetwork.admitad.pending,
          declined: appsByNetwork.admitad.rejected,
          approvedUsd: admitadApprovedUsd,
          pendingUsd: admitadPendingUsd,
          declinedUsd: admitadDeclinedUsd,
          status: sourcesHealth.cpa_admitad?.status || 'not_configured',
          appsStatus: sourcesHealth.apps_admitad?.status || 'not_configured',
        }
      },
      catalog: {
        storesCount: STORES_DATA.length,
        offersCount: COUPONS_DATA.length
      },
      infra: {
        memUsedPct: infraSnapshot?.mem_used_pct ?? 0,
        sqliteWalBytes: infraSnapshot?.sqlite_wal_bytes ?? 0,
        diskUsedPct,
        diskFreeGb,
        activeRelease,
        catalogUpdatedAt
      },
      blogSummary,
      recentAlerts: {
        activeCount: activeAlerts.length,
        items: recentAlertHistory.slice(0, 5)
      },
      affiliateAudit: readAffiliateAuditStatus(),
      pm2: pm2Res.data,
      recentTransactions,
      coreStatus: await (async () => {
        const coreBaseUrl = (process.env.CORE_API_URL || 'http://127.0.0.1:5000').replace(/\/+$/, '');
        const repoRoot = resolveRepoRoot();
        const coreDataDir = path.join(repoRoot, 'core/data');
        const queueDbPath = process.env.SQLITE_DB_PATH || path.join(coreDataDir, 'content_queue.sqlite');
        const { queue: sqliteQueue, syndication } = readQueueTelemetry(queueDbPath);
        const syndProc = (pm2Res.data || []).find((p: any) => p.name === 'affiliate-social-syndicator');
        const blogSyndication = {
          pm2Status: syndProc ? String(syndProc.status || 'unknown') : 'missing',
          ...syndication,
        };

        const fetchLocal = async (p: string) => {
          try {
            const r = await fetch(`${coreBaseUrl}${p}`, { signal: AbortSignal.timeout(1200) });
            return r.ok ? await r.json() : null;
          } catch {
            return null;
          }
        };
        const [queueRaw, schedulerRaw, estopRaw] = await Promise.all([
          fetchLocal('/api/queue/stats'),
          fetchLocal('/api/scheduler/status'),
          fetchLocal('/api/estop/status'),
        ]);

        if (queueRaw || schedulerRaw || estopRaw) {
          const stats = queueRaw?.stats || queueRaw || {};
          const sch = schedulerRaw?.scheduler || schedulerRaw || {};
          return {
            online: true,
            source: coreBaseUrl.replace(/^https?:\/\/127\.0\.0\.1/, ''),
            queue: sqliteQueue
              ? {
                  ...sqliteQueue,
                  pending: Number(stats.pending ?? stats.pendingApproval ?? sqliteQueue.pending),
                  approved: Number(stats.approved ?? sqliteQueue.approved),
                  dispatched: Number(stats.dispatched ?? sqliteQueue.dispatched),
                  total: Number(stats.total ?? sqliteQueue.total),
                }
              : {
                  pending: Number(stats.pending ?? stats.pendingApproval ?? 0),
                  approved: Number(stats.approved ?? 0),
                  dispatched: Number(stats.dispatched ?? 0),
                  posted24h: 0,
                  postedTotal: Number(stats.dispatched ?? 0),
                  failed: Number(stats.failed ?? 0),
                  total: Number(stats.total ?? 0),
                  lastPostedAt: null,
                  nextScheduledAt: null,
                  lastError: null,
                  channels: {},
                },
            blogSyndication,
            scheduler: schedulerRaw
              ? {
                  enabled: Boolean(sch.isRunning ?? sch.enabled ?? sch.running ?? sch.status === 'RUNNING'),
                  running: Boolean(sch.isRunning ?? sch.running ?? sch.status === 'RUNNING'),
                  status: String(sch.status || (sch.isRunning ? 'RUNNING' : 'PAUSED')),
                }
              : null,
            estop: estopRaw
              ? {
                  active: Boolean(estopRaw.isHalted ?? estopRaw.active ?? estopRaw.triggered),
                  triggered: Boolean(estopRaw.isHalted ?? estopRaw.triggered ?? estopRaw.active),
                }
              : null,
          };
        }

        // Fallback: read live SQLite content_queue_v2, EMERGENCY_STOP.lock, and PM2 scheduler status directly
        const estopCandidates = [
          path.join(coreDataDir, 'EMERGENCY_STOP.lock'),
          path.join(coreDataDir, 'halt.flag'),
        ];
        const schedulerProc = (pm2Res.data || []).find((p: any) => p.name === 'affiliate-scheduler');
        const schedulerOnline = schedulerProc?.status === 'online';

        let estopTriggered = false;
        for (const f of estopCandidates) {
          if (fs.existsSync(f)) {
            if (f.endsWith('.flag')) {
              estopTriggered = true;
              break;
            }
            try {
              const parsed = JSON.parse(fs.readFileSync(f, 'utf8'));
              if (parsed?.isHalted) {
                estopTriggered = true;
                break;
              }
            } catch {
              estopTriggered = true;
              break;
            }
          }
        }

        const fallbackOnline = Boolean(sqliteQueue || schedulerOnline);
        return {
          online: fallbackOnline,
          source: fallbackOnline ? 'DB/PM2' : null,
          queue: sqliteQueue,
          blogSyndication,
          scheduler: schedulerProc
            ? {
                enabled: schedulerOnline,
                running: schedulerOnline,
                status: schedulerOnline ? 'RUNNING' : String(schedulerProc.status || 'STOPPED').toUpperCase(),
              }
            : null,
          estop: fallbackOnline ? { active: estopTriggered, triggered: estopTriggered } : null,
        };
      })(),
      alerts: {
        activeCount: activeAlerts.length,
        active: activeAlerts,
        recentHistory: recentAlertHistory,
      },
      meta: {
        durationMs: Date.now() - start,
        pm2Cached: pm2Res.cached
      }
    }),
    {
      status: 200,
      headers: {
        ...getOpsSecurityHeaders('json'),
        'Cache-Control': 'private, no-store',
        'Content-Type': 'application/json; charset=utf-8'
      }
    }
  );
};
