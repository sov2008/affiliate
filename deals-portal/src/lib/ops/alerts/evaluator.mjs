import fs from 'node:fs';
import path from 'node:path';

const HOUR_MS = 3600_000;
const CRON_WORKERS = new Set([
  'admitad-auto-applier',
  'awin-auto-applier',
  'awin-promoradar-sync',
]);

const COLLECTOR_DOMAIN_MAP = {
  cpa_cj: 'cpa',
  cpa_admitad: 'cpa',
  cpa_awin: 'cpa',
  fx_rates: 'cpa',
  apps_cj: 'apps',
  apps_awin: 'apps',
  catalog: 'catalog',
  traffic: 'traffic',
  infra: 'infra',
};

function median(nums) {
  if (!nums.length) return 0;
  const sorted = [...nums].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];
}

function formatDuration(startIso, endIso) {
  if (!startIso) return '0m';
  const diffMs = Math.max(0, Date.parse(endIso) - Date.parse(startIso));
  const mins = Math.round(diffMs / 60_000);
  if (mins < 60) return `${mins}m`;
  const hrs = Math.floor(mins / 60);
  const rem = mins % 60;
  return rem ? `${hrs}h ${rem}m` : `${hrs}h`;
}

function shouldRunDomain(only, domain) {
  if (!only || only === 'all') return true;
  return only === domain;
}

function evaluateCjSessionExpired(db) {
  const rows = db
    .prepare(
      `SELECT source, status, error_code
       FROM ops_collector_runs
       WHERE source IN ('cpa_cj', 'apps_cj')
         AND id IN (
           SELECT MAX(id) FROM ops_collector_runs WHERE source IN ('cpa_cj', 'apps_cj') GROUP BY source
         )`
    )
    .all();

  if (!rows.length) return null;
  const authErrors = new Set(['401', '403', 'SESSION_EXPIRED', 'AUTH_FAILED']);
  const bad = rows.find((r) => r.status === 'error' && authErrors.has(String(r.error_code || '')));
  if (bad) {
    return {
      ruleKey: 'cj_session_expired',
      status: 'firing',
      severity: 'critical',
      cooldownMs: 6 * HOUR_MS,
      summary: `${bad.source} auth failed (${bad.error_code}). Action: refresh CJ session / check CJ_PERSONAL_ACCESS_TOKEN`,
    };
  }
  const allOk = rows.every((r) => r.status === 'ok');
  if (allOk) {
    return {
      ruleKey: 'cj_session_expired',
      status: 'ok',
      severity: 'critical',
      cooldownMs: 6 * HOUR_MS,
      summary: 'CJ authentication recovered',
    };
  }
  return null;
}

function evaluateCatalogOffersDrop(db) {
  const snaps = db
    .prepare(
      `SELECT active_offers, captured_at_utc
       FROM ops_catalog_snapshots
       WHERE network = 'all'
       ORDER BY id DESC
       LIMIT 4`
    )
    .all();

  if (!snaps.length) return null;
  const current = Number(snaps[0].active_offers || 0);
  const prev = snaps.slice(1).map((s) => Number(s.active_offers || 0)).filter((n) => n > 0);
  const baseline = median(prev);

  if (current === 0) {
    return {
      ruleKey: 'catalog_offers_drop',
      status: 'firing',
      severity: 'critical',
      cooldownMs: 4 * HOUR_MS,
      summary: `Active offers dropped to 0 (baseline=${baseline})`,
    };
  }

  if (baseline > 0) {
    const drop = baseline - current;
    const dropPct = drop / baseline;
    if (dropPct >= 0.15 && drop >= 20) {
      return {
        ruleKey: 'catalog_offers_drop',
        status: 'firing',
        severity: 'critical',
        cooldownMs: 4 * HOUR_MS,
        summary: `Active offers dropped from ${baseline} to ${current} (-${Math.round(dropPct * 100)}%, -${drop})`,
      };
    }
    if (current >= baseline * 0.92 && current > 0) {
      return {
        ruleKey: 'catalog_offers_drop',
        status: 'ok',
        severity: 'critical',
        cooldownMs: 4 * HOUR_MS,
        summary: `Active offers recovered to ${current} (baseline=${baseline})`,
      };
    }
  }
  return null;
}

function evaluateInfraRules(db) {
  const results = [];
  const snaps = db
    .prepare(
      `SELECT captured_at_utc, disk_used_pct, sqlite_wal_bytes, pm2_summary_json
       FROM ops_infra_snapshots
       ORDER BY id DESC
       LIMIT 10`
    )
    .all();

  if (!snaps.length) return results;
  const latest = snaps[0];

  // Disk & WAL
  const diskPct = Number(latest.disk_used_pct ?? 0);
  const walMb = Number(latest.sqlite_wal_bytes ?? 0) / (1024 * 1024);
  if (diskPct >= 92) {
    results.push({
      ruleKey: 'infra_disk_or_wal_high',
      status: 'firing',
      severity: 'critical',
      cooldownMs: 4 * HOUR_MS,
      summary: `Disk usage critical: ${diskPct.toFixed(1)}% (WAL ${walMb.toFixed(1)} MB)`,
    });
  } else if (diskPct >= 85 || walMb >= 256) {
    results.push({
      ruleKey: 'infra_disk_or_wal_high',
      status: 'firing',
      severity: 'warning',
      cooldownMs: 4 * HOUR_MS,
      summary: `Infra threshold high: disk=${diskPct.toFixed(1)}%, WAL=${walMb.toFixed(1)} MB`,
    });
  } else if (diskPct < 80 && walMb < 128) {
    results.push({
      ruleKey: 'infra_disk_or_wal_high',
      status: 'ok',
      severity: 'warning',
      cooldownMs: 4 * HOUR_MS,
      summary: `Infra normal: disk=${diskPct.toFixed(1)}%, WAL=${walMb.toFixed(1)} MB`,
    });
  }

  // PM2 process down & restart spike
  let latestPm2 = [];
  try {
    latestPm2 = JSON.parse(latest.pm2_summary_json || '[]');
  } catch {
    latestPm2 = [];
  }

  let prevPm2 = [];
  if (snaps[1]) {
    try {
      prevPm2 = JSON.parse(snaps[1].pm2_summary_json || '[]');
    } catch {
      prevPm2 = [];
    }
  }
  const prevStatusMap = new Map(prevPm2.map((p) => [p.name, p.status]));

  const cutoff30m = Date.parse(latest.captured_at_utc) - 30 * 60_000;
  const oldestInWindow = [...snaps]
    .reverse()
    .find((s) => Date.parse(s.captured_at_utc) >= cutoff30m);
  let basePm2 = [];
  if (oldestInWindow) {
    try {
      basePm2 = JSON.parse(oldestInWindow.pm2_summary_json || '[]');
    } catch {
      basePm2 = [];
    }
  }
  const baseRestartMap = new Map(basePm2.map((p) => [p.name, Number(p.restarts || 0)]));

  for (const proc of latestPm2) {
    const name = String(proc?.name || '');
    if (!name || CRON_WORKERS.has(name)) continue;

    if (proc.status !== 'online') {
      results.push({
        ruleKey: `pm2_process_down:${name}`,
        status: 'firing',
        severity: 'critical',
        cooldownMs: 30 * 60_000,
        summary: `PM2 process ${name} is ${proc.status || 'down'}`,
      });
    } else if (prevStatusMap.get(name) === 'online' || !snaps[1]) {
      results.push({
        ruleKey: `pm2_process_down:${name}`,
        status: 'ok',
        severity: 'critical',
        cooldownMs: 30 * 60_000,
        summary: `PM2 process ${name} is online`,
      });
    }

    const curRestarts = Number(proc.restarts || 0);
    const baseRestarts = baseRestartMap.has(name) ? baseRestartMap.get(name) : curRestarts;
    const delta = curRestarts >= baseRestarts ? curRestarts - baseRestarts : 0;
    if (delta >= 3) {
      results.push({
        ruleKey: `pm2_restart_spike:${name}`,
        status: 'firing',
        severity: 'warning',
        cooldownMs: 2 * HOUR_MS,
        summary: `PM2 ${name} restarted ${delta} times in last 30m`,
      });
    } else if (delta === 0) {
      results.push({
        ruleKey: `pm2_restart_spike:${name}`,
        status: 'ok',
        severity: 'warning',
        cooldownMs: 2 * HOUR_MS,
        summary: `PM2 ${name} restarts stabilized (delta=0)`,
      });
    }
  }

  return results;
}

function evaluateCollectorFails(db, only) {
  const results = [];
  for (const [source, domain] of Object.entries(COLLECTOR_DOMAIN_MAP)) {
    if (!shouldRunDomain(only, domain)) continue;
    const runs = db
      .prepare(
        `SELECT status, error_code, error_message
         FROM ops_collector_runs
         WHERE source = ?
         ORDER BY id DESC
         LIMIT 5`
      )
      .all(source);

    if (!runs.length) continue;
    const latest = runs[0];
    if (latest.status === 'not_configured') continue;

    if (latest.status === 'ok') {
      results.push({
        ruleKey: `collector_fail:${source}`,
        status: 'ok',
        severity: 'warning',
        cooldownMs: 3 * HOUR_MS,
        summary: `Collector ${source} recovered (ok)`,
      });
      continue;
    }

    let consecutive = 0;
    for (const r of runs) {
      if (r.status === 'error' || r.status === 'partial') consecutive++;
      else break;
    }

    if (consecutive >= 4) {
      results.push({
        ruleKey: `collector_fail:${source}`,
        status: 'firing',
        severity: 'critical',
        cooldownMs: 3 * HOUR_MS,
        consecutiveFailures: consecutive,
        summary: `Collector ${source} failed ${consecutive}x in a row (${latest.error_code || latest.status})`,
      });
    } else if (consecutive >= 2) {
      results.push({
        ruleKey: `collector_fail:${source}`,
        status: 'firing',
        severity: 'warning',
        cooldownMs: 3 * HOUR_MS,
        consecutiveFailures: consecutive,
        summary: `Collector ${source} failed ${consecutive}x in a row (${latest.error_code || latest.status})`,
      });
    }
  }
  return results;
}

function evaluateAffiliateLinkAudit(auditStatusPath) {
  const candidates = [];
  if (auditStatusPath) {
    candidates.push(auditStatusPath);
  } else {
    if (process.env.PROMORADAR_ROOT) {
      candidates.push(path.join(process.env.PROMORADAR_ROOT, 'core/data/affiliate_audit_status.json'));
    }
    candidates.push(
      path.resolve(process.cwd(), 'core/data/affiliate_audit_status.json'),
      '/var/www/affiliate/core/data/affiliate_audit_status.json'
    );
  }

  const statusFile = candidates.find((p) => {
    try {
      return p && fs.existsSync(p);
    } catch {
      return false;
    }
  });
  if (!statusFile) return null;

  let payload;
  try {
    payload = JSON.parse(fs.readFileSync(statusFile, 'utf8'));
  } catch {
    return null;
  }
  if (!payload || typeof payload !== 'object') return null;

  const failDead = Number(payload.failDead || 0);
  const failRule5 = Number(payload.failRule5 || 0);
  const pass = Number(payload.pass || 0);
  const warn = Number(payload.warn || 0);

  if (failDead > 0 || failRule5 > 0) {
    const topSlugs = [];
    const seen = new Set();
    const failures = Array.isArray(payload.topFailures) ? payload.topFailures : [];
    for (const f of failures) {
      const slug = String(f?.storeSlug || '').trim();
      if (!slug || seen.has(slug)) continue;
      seen.add(slug);
      topSlugs.push(slug);
      if (topSlugs.length >= 3) break;
    }
    const slugPart = topSlugs.length ? ` | top failing stores: ${topSlugs.join(', ')}` : '';
    return {
      ruleKey: 'affiliate_link_audit',
      status: 'firing',
      severity: 'critical',
      cooldownMs: 6 * HOUR_MS,
      summary: `Rule 12 link audit failing: failDead=${failDead}, failRule5=${failRule5}, pass=${pass}, warn=${warn}${slugPart}`,
    };
  }

  return {
    ruleKey: 'affiliate_link_audit',
    status: 'ok',
    severity: 'critical',
    cooldownMs: 6 * HOUR_MS,
    summary: `Rule 12 link audit healthy: failDead=0, failRule5=0, pass=${pass}, warn=${warn}`,
  };
}

export function evaluateAlerts(db, { only = 'all', now = new Date(), auditStatusPath = undefined } = {}) {
  const nowIso = now.toISOString();
  const nowMs = now.getTime();
  const candidates = [];

  if (shouldRunDomain(only, 'cpa') || shouldRunDomain(only, 'apps')) {
    const cj = evaluateCjSessionExpired(db);
    if (cj) candidates.push(cj);
  }
  if (shouldRunDomain(only, 'catalog')) {
    const cat = evaluateCatalogOffersDrop(db);
    if (cat) candidates.push(cat);
  }
  if (shouldRunDomain(only, 'infra')) {
    candidates.push(...evaluateInfraRules(db));
  }
  if (shouldRunDomain(only, 'catalog') || shouldRunDomain(only, 'infra')) {
    const audit = evaluateAffiliateLinkAudit(auditStatusPath);
    if (audit) candidates.push(audit);
  }
  candidates.push(...evaluateCollectorFails(db, only));

  const getState = db.prepare(`SELECT * FROM ops_alert_state WHERE rule_key = ?`);
  const upsertState = db.prepare(`
    INSERT INTO ops_alert_state (
      rule_key, state, severity, fingerprint, consecutive_failures,
      first_fired_at_utc, last_notified_at_utc, last_resolved_at_utc,
      muted_until_utc, last_summary, updated_at_utc
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(rule_key) DO UPDATE SET
      state = excluded.state,
      severity = excluded.severity,
      fingerprint = excluded.fingerprint,
      consecutive_failures = excluded.consecutive_failures,
      first_fired_at_utc = excluded.first_fired_at_utc,
      last_notified_at_utc = excluded.last_notified_at_utc,
      last_resolved_at_utc = excluded.last_resolved_at_utc,
      last_summary = excluded.last_summary,
      updated_at_utc = excluded.updated_at_utc
  `);

  const lastSuppressed = db.prepare(`
    SELECT created_at_utc FROM ops_alert_history
    WHERE rule_key = ? AND event_type IN ('suppressed_cooldown', 'suppressed_muted')
    ORDER BY id DESC LIMIT 1
  `);

  const insertHistory = db.prepare(`
    INSERT INTO ops_alert_history (
      created_at_utc, rule_key, event_type, severity, message_summary, telegram_ok, error_code
    ) VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  const eventsToSend = [];

  for (const c of candidates) {
    const prev = getState.get(c.ruleKey);
    const prevState = prev?.state || 'ok';
    const isMuted = prev?.muted_until_utc && Date.parse(prev.muted_until_utc) > nowMs;

    if (c.status === 'firing') {
      const consecutive = c.consecutiveFailures ?? ((prev?.consecutive_failures || 0) + 1);
      const firstFired = prevState === 'firing' && prev?.first_fired_at_utc ? prev.first_fired_at_utc : nowIso;

      if (isMuted) {
        upsertState.run(
          c.ruleKey, 'firing', c.severity, c.ruleKey, consecutive,
          firstFired, prev?.last_notified_at_utc || null, prev?.last_resolved_at_utc || null,
          prev?.muted_until_utc || null, c.summary, nowIso
        );
        const sup = lastSuppressed.get(c.ruleKey);
        if (!sup || nowMs - Date.parse(sup.created_at_utc) >= HOUR_MS) {
          insertHistory.run(nowIso, c.ruleKey, 'suppressed_muted', c.severity, c.summary, 0, null);
        }
        continue;
      }

      let eventType = null;
      if (prevState === 'ok') {
        eventType = 'firing';
      } else if (prev?.severity === 'warning' && c.severity === 'critical') {
        eventType = 'escalated';
      } else if (!prev?.last_notified_at_utc || nowMs - Date.parse(prev.last_notified_at_utc) >= c.cooldownMs) {
        eventType = 'reminder';
      }

      if (eventType) {
        upsertState.run(
          c.ruleKey, 'firing', c.severity, c.ruleKey, consecutive,
          firstFired, nowIso, prev?.last_resolved_at_utc || null,
          prev?.muted_until_utc || null, c.summary, nowIso
        );
        eventsToSend.push({
          ruleKey: c.ruleKey,
          eventType,
          severity: c.severity,
          summary: c.summary,
        });
      } else {
        upsertState.run(
          c.ruleKey, 'firing', c.severity, c.ruleKey, consecutive,
          firstFired, prev?.last_notified_at_utc || null, prev?.last_resolved_at_utc || null,
          prev?.muted_until_utc || null, c.summary, nowIso
        );
        const sup = lastSuppressed.get(c.ruleKey);
        if (!sup || nowMs - Date.parse(sup.created_at_utc) >= HOUR_MS) {
          insertHistory.run(nowIso, c.ruleKey, 'suppressed_cooldown', c.severity, c.summary, 0, null);
        }
      }
    } else if (c.status === 'ok' && prevState === 'firing') {
      const dur = formatDuration(prev?.first_fired_at_utc, nowIso);
      const resolvedSummary = `${c.summary} (down for ${dur})`;
      upsertState.run(
        c.ruleKey, 'ok', c.severity, c.ruleKey, 0,
        null, prev?.last_notified_at_utc || null, nowIso,
        prev?.muted_until_utc || null, resolvedSummary, nowIso
      );
      if (!isMuted) {
        eventsToSend.push({
          ruleKey: c.ruleKey,
          eventType: 'resolved',
          severity: c.severity,
          summary: resolvedSummary,
        });
      }
    }
  }

  return eventsToSend;
}

