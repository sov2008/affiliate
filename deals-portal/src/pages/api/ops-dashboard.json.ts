import type { APIRoute } from 'astro';
import fs from 'node:fs';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { DatabaseSync } from 'node:sqlite';
import { STORES_DATA, COUPONS_DATA } from '../../data/couponsData';
import { checkOpsAuth, getOpsSecurityHeaders } from '../../lib/opsAuth';
import { getOrSetSwr } from '../../lib/serverCache';

export const prerender = false;

const execFileAsync = promisify(execFile);

function getDbPath() {
  return (
    process.env.OPS_METRICS_DB_PATH ||
    process.env.OPS_SQLITE_PATH ||
    path.resolve(process.cwd(), '../core/data/ops_metrics.sqlite')
  );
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
  const trafficMode = url.searchParams.get('trafficMode') || 'clean';
  const networkFilter = url.searchParams.get('network') || 'all';
  const dbPath = getDbPath();

  const sourcesHealth: Record<string, { status: string; lastRunAt: string | null; errorCode: string | null }> = {};
  const appsByNetwork: Record<string, { approved: number | null; pending: number | null; rejected: number | null }> = {
    awin: { approved: null, pending: null, rejected: null },
    cj: { approved: null, pending: null, rejected: null },
    admitad: { approved: null, pending: null, rejected: null }
  };

  let catalogSnapshot: any = null;
  let infraSnapshot: any = null;

  if (fs.existsSync(dbPath)) {
    const db = new DatabaseSync(dbPath, { readOnly: true });
    db.exec('PRAGMA busy_timeout = 3000;');
    const runs = db
      .prepare(
        `SELECT source, status, finished_at_utc, error_code
         FROM ops_collector_runs
         WHERE id IN (SELECT MAX(id) FROM ops_collector_runs GROUP BY source)`
      )
      .all() as any[];

    for (const r of runs) {
      sourcesHealth[r.source] = {
        status: r.status,
        lastRunAt: r.finished_at_utc,
        errorCode: r.error_code || null
      };
    }

    const appRows = db
      .prepare(`SELECT network, status, COUNT(*) as cnt FROM ops_applications GROUP BY network, status`)
      .all() as any[];

    for (const net of ['awin', 'cj', 'admitad']) {
      const srcStatus = sourcesHealth[`cpa_${net}`]?.status;
      if (srcStatus === 'ok' || srcStatus === 'partial') {
        appsByNetwork[net] = { approved: 0, pending: 0, rejected: 0 };
      }
    }

    for (const row of appRows) {
      if (appsByNetwork[row.network] && appsByNetwork[row.network][row.status as 'approved' | 'pending' | 'rejected'] !== null) {
        appsByNetwork[row.network][row.status as 'approved' | 'pending' | 'rejected'] = Number(row.cnt);
      }
    }

    catalogSnapshot = db.prepare(`SELECT * FROM ops_catalog_snapshots ORDER BY id DESC LIMIT 1`).get();
    infraSnapshot = db.prepare(`SELECT * FROM ops_infra_snapshots ORDER BY id DESC LIMIT 1`).get();
    db.close();
  }

  const pm2Res = await getOrSetSwr('pm2-jlist', getPm2Processes, {
    ttlMs: 15_000,
    staleWhileRevalidateMs: 60_000
  });

  const isPartial = Object.values(sourcesHealth).some((s) => s.status === 'error' || s.status === 'partial');

  return new Response(
    JSON.stringify({
      updatedAt: new Date().toISOString(),
      filters: { range, trafficMode, network: networkFilter },
      isPartial,
      sourcesHealth,
      cpa: {
        awin: {
          joined: appsByNetwork.awin.approved,
          pending: appsByNetwork.awin.pending,
          rejected: appsByNetwork.awin.rejected,
          status: sourcesHealth.cpa_awin?.status || 'not_configured'
        },
        cj: {
          joined: appsByNetwork.cj.approved,
          status: sourcesHealth.cpa_cj?.status || 'not_configured'
        },
        admitad: {
          active: appsByNetwork.admitad.approved,
          pending: appsByNetwork.admitad.pending,
          declined: appsByNetwork.admitad.rejected,
          status: sourcesHealth.cpa_admitad?.status || 'not_configured'
        }
      },
      catalog: {
        storesCount: catalogSnapshot?.total_stores ?? STORES_DATA.length,
        offersCount: catalogSnapshot?.active_offers ?? COUPONS_DATA.length,
        preparedOnboard: 0
      },
      infra: {
        memUsedPct: infraSnapshot?.mem_used_pct ?? 0,
        sqliteWalBytes: infraSnapshot?.sqlite_wal_bytes ?? 0
      },
      pm2: pm2Res.data,
      meta: {
        durationMs: Date.now() - start,
        pm2Cached: pm2Res.cached
      }
    }),
    {
      status: 200,
      headers: {
        ...getOpsSecurityHeaders('json'),
        'Content-Type': 'application/json; charset=utf-8'
      }
    }
  );
};
