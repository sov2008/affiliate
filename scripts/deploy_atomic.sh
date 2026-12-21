#!/usr/bin/env bash
set -euo pipefail

APP_ROOT="/var/www/affiliate"
RELEASES_DIR="${APP_ROOT}/releases"
SHARED_DIR="${APP_ROOT}/shared"
PREV_FILE="${SHARED_DIR}/PREVIOUS_RELEASE"
SSR_LINK="/var/www/promoradar.store/ssr"
PM2_APP="promoradar-ssr"
PORT="${PORT:-4322}"

MODE="artifact"
ARTIFACT_PATH=""
SHA="manual"

while [[ $# -gt 0 ]]; do
  case "$1" in
    --from-artifact)
      MODE="artifact"
      ARTIFACT_PATH="${2:-}"
      shift 2
      ;;
    --sha)
      SHA="${2:-manual}"
      shift 2
      ;;
    --rollback)
      MODE="rollback"
      shift
      ;;
    *)
      shift
      ;;
  esac
done

mkdir -p "${RELEASES_DIR}" "${SHARED_DIR}"

if [[ "${MODE}" == "rollback" ]]; then
  if [[ ! -f "${PREV_FILE}" ]]; then
    echo "ERROR: ${PREV_FILE} not found."
    exit 1
  fi
  PREV_TARGET="$(cat "${PREV_FILE}")"
  if [[ ! -f "${PREV_TARGET}/server/entry.mjs" ]]; then
    echo "ERROR: Previous release invalid: ${PREV_TARGET}"
    exit 1
  fi
  ln -sfn "${PREV_TARGET}" "${SSR_LINK}"
  HOST=127.0.0.1 PORT="${PORT}" pm2 reload "${PM2_APP}" --update-env
  sleep 2
  CODE=$(curl -s -o /dev/null -w '%{http_code}' "http://127.0.0.1:${PORT}/api/ops-dashboard.json" || true)
  echo "Rollback to ${PREV_TARGET} complete (ops-dashboard HTTP=${CODE})."
  exit 0
fi

if [[ -z "${ARTIFACT_PATH}" || ! -f "${ARTIFACT_PATH}" ]]; then
  echo "ERROR: Artifact not found: ${ARTIFACT_PATH}"
  exit 1
fi

SHORT_SHA="${SHA:0:8}"
UTC_TS="$(date -u +%Y%m%d%H%M%S)"
RELEASE_DIR="${RELEASES_DIR}/rel_${UTC_TS}_${SHORT_SHA}"
mkdir -p "${RELEASE_DIR}"

echo "==> Extracting artifact into ${RELEASE_DIR}..."
tar -xzf "${ARTIFACT_PATH}" -C "${RELEASE_DIR}"

if [[ -f "${RELEASE_DIR}/scripts/ops_collect.mjs" ]]; then
  cp "${RELEASE_DIR}/scripts/ops_collect.mjs" "${APP_ROOT}/scripts/ops_collect.mjs"
fi
if [[ -d "${RELEASE_DIR}/ops-lib" ]]; then
  mkdir -p "${APP_ROOT}/deals-portal/src/lib/ops"
  cp -r "${RELEASE_DIR}/ops-lib/"* "${APP_ROOT}/deals-portal/src/lib/ops/"
fi

if [[ ! -f "${RELEASE_DIR}/server/entry.mjs" ]]; then
  echo "ERROR: server/entry.mjs missing in ${RELEASE_DIR}"
  rm -rf "${RELEASE_DIR}"
  exit 1
fi

CACHE_DIR="${SHARED_DIR}/node_modules_cache"
LOCK_SHA_FILE="${SHARED_DIR}/package-lock.sha256"
if [[ -f "${RELEASE_DIR}/package-lock.json" ]]; then
  NEW_SHA="$(sha256sum "${RELEASE_DIR}/package-lock.json" | awk '{print $1}')"
  OLD_SHA="$(cat "${LOCK_SHA_FILE}" 2>/dev/null || true)"
  if [[ ! -d "${CACHE_DIR}/node_modules" || "${NEW_SHA}" != "${OLD_SHA}" ]]; then
    echo "==> Updating shared production node_modules cache..."
    rm -rf "${CACHE_DIR}"
    mkdir -p "${CACHE_DIR}"
    cp "${RELEASE_DIR}/package.json" "${RELEASE_DIR}/package-lock.json" "${CACHE_DIR}/"
    npm --prefix "${CACHE_DIR}" ci --omit=dev --no-audit --no-fund
    echo "${NEW_SHA}" > "${LOCK_SHA_FILE}"
  fi
  ln -sfn "${CACHE_DIR}/node_modules" "${RELEASE_DIR}/node_modules"
elif [[ -d "${APP_ROOT}/deals-portal/node_modules" ]]; then
  ln -sfn "${APP_ROOT}/deals-portal/node_modules" "${RELEASE_DIR}/node_modules"
fi

if [[ -L "${SSR_LINK}" ]]; then
  readlink -f "${SSR_LINK}" > "${PREV_FILE}"
elif [[ -d "${SSR_LINK}" ]]; then
  echo "${SSR_LINK}" > "${PREV_FILE}"
fi

ln -sfn "${RELEASE_DIR}" "${SSR_LINK}"
rm -f "${ARTIFACT_PATH}"

if pm2 describe "${PM2_APP}" >/dev/null 2>&1; then
  HOST=127.0.0.1 PORT="${PORT}" pm2 reload "${PM2_APP}" --update-env
else
  HOST=127.0.0.1 PORT="${PORT}" pm2 start "${SSR_LINK}/server/entry.mjs" --name "${PM2_APP}" --cwd "${SSR_LINK}" --node-args="--env-file=${APP_ROOT}/.env"
fi
pm2 save

echo "==> Verifying local SSR health on 127.0.0.1:${PORT}..."
HEALTH_OK=0
for i in $(seq 1 15); do
  CODE=$(curl -s -o /dev/null -w '%{http_code}' "http://127.0.0.1:${PORT}/api/ops-dashboard.json" || true)
  if [[ "${CODE}" == "401" ]]; then
    HEALTH_OK=1
    break
  fi
  sleep 1
done

if [[ "${HEALTH_OK}" -ne 1 ]]; then
  echo "ERROR: Local SSR health-check failed (last HTTP=${CODE}). Rolling back..."
  bash "$0" --rollback || true
  exit 1
fi

echo "==> Provisioning blog storage, bundled artifacts, Nginx config, SQLite migration, WebP previews, and PM2 blog crons..."
mkdir -p "${APP_ROOT}/core/data/blog-og"

# Sync bundled blog scripts, configs & couponsData.ts into APP_ROOT
BUNDLE_DIR="${RELEASE_DIR}/bundle"
if [[ -d "${BUNDLE_DIR}" ]]; then
  echo "  -> Copying bundled artifacts into ${APP_ROOT}..."
  if [[ -d "${BUNDLE_DIR}/scripts/blog" ]]; then
    mkdir -p "${APP_ROOT}/scripts/blog"
    cp -r "${BUNDLE_DIR}/scripts/blog/"* "${APP_ROOT}/scripts/blog/"
  fi
  if [[ -f "${BUNDLE_DIR}/scripts/audit_affiliate_links.cjs" ]]; then
    mkdir -p "${APP_ROOT}/scripts"
    cp "${BUNDLE_DIR}/scripts/audit_affiliate_links.cjs" "${APP_ROOT}/scripts/audit_affiliate_links.cjs"
  fi
  if [[ -f "${BUNDLE_DIR}/scripts/audit_content_queue.cjs" ]]; then
    mkdir -p "${APP_ROOT}/scripts"
    cp "${BUNDLE_DIR}/scripts/audit_content_queue.cjs" "${APP_ROOT}/scripts/audit_content_queue.cjs"
  fi
  if [[ -f "${BUNDLE_DIR}/scripts/blog_syndication_worker.cjs" ]]; then
    mkdir -p "${APP_ROOT}/scripts"
    cp "${BUNDLE_DIR}/scripts/blog_syndication_worker.cjs" "${APP_ROOT}/scripts/blog_syndication_worker.cjs"
  fi
  if [[ -d "${BUNDLE_DIR}/core/dist" ]]; then
    echo "  -> Atomically syncing core/dist into ${APP_ROOT}/core/dist..."
    CORE_DIST_TARGET="${APP_ROOT}/core/dist"
    CORE_DIST_STAGING="${APP_ROOT}/core/dist.staging.${UTC_TS}"
    CORE_DIST_OLD="${APP_ROOT}/core/dist.old.${UTC_TS}"
    mkdir -p "${APP_ROOT}/core"
    rm -rf "${CORE_DIST_STAGING}"
    cp -r "${BUNDLE_DIR}/core/dist" "${CORE_DIST_STAGING}"
    if [[ -d "${CORE_DIST_TARGET}" ]]; then
      mv "${CORE_DIST_TARGET}" "${CORE_DIST_OLD}"
    fi
    mv "${CORE_DIST_STAGING}" "${CORE_DIST_TARGET}"
    rm -rf "${CORE_DIST_OLD}"
  fi
  if [[ -f "${BUNDLE_DIR}/scripts/lib/catalogHygiene.cjs" ]]; then
    mkdir -p "${APP_ROOT}/scripts/lib"
    cp "${BUNDLE_DIR}/scripts/lib/catalogHygiene.cjs" "${APP_ROOT}/scripts/lib/catalogHygiene.cjs"
  fi
  if [[ -f "${BUNDLE_DIR}/scripts/migrate_blog_to_sqlite.cjs" ]]; then
    cp "${BUNDLE_DIR}/scripts/migrate_blog_to_sqlite.cjs" "${APP_ROOT}/scripts/migrate_blog_to_sqlite.cjs"
  fi
  if [[ -f "${BUNDLE_DIR}/ecosystem.config.cjs" ]]; then
    cp "${BUNDLE_DIR}/ecosystem.config.cjs" "${APP_ROOT}/ecosystem.config.cjs"
  fi
  if [[ -f "${BUNDLE_DIR}/ops/nginx-promoradar.conf" ]]; then
    mkdir -p "${APP_ROOT}/ops"
    cp "${BUNDLE_DIR}/ops/nginx-promoradar.conf" "${APP_ROOT}/ops/nginx-promoradar.conf"
  fi
  if [[ -f "${BUNDLE_DIR}/deals-portal/src/lib/blogOgRenderer.ts" ]]; then
    mkdir -p "${APP_ROOT}/deals-portal/src/lib"
    cp "${BUNDLE_DIR}/deals-portal/src/lib/blogOgRenderer.ts" "${APP_ROOT}/deals-portal/src/lib/blogOgRenderer.ts"
  fi
  if [[ -f "${BUNDLE_DIR}/deals-portal/src/data/blogArticles.ts" ]]; then
    mkdir -p "${APP_ROOT}/deals-portal/src/data"
    cp "${BUNDLE_DIR}/deals-portal/src/data/blogArticles.ts" "${APP_ROOT}/deals-portal/src/data/blogArticles.ts"
  fi
  if [[ -f "${BUNDLE_DIR}/deals-portal/src/data/couponsData.ts" ]]; then
    mkdir -p "${APP_ROOT}/deals-portal/src/data"
    COUPONS_TARGET="${APP_ROOT}/deals-portal/src/data/couponsData.ts"
    COUPONS_TMP="${COUPONS_TARGET}.tmp"
    cp "${BUNDLE_DIR}/deals-portal/src/data/couponsData.ts" "${COUPONS_TMP}"
    mv -f "${COUPONS_TMP}" "${COUPONS_TARGET}"
    echo "  -> Atomically synced couponsData.ts into ${COUPONS_TARGET} ($(wc -c < "${COUPONS_TARGET}") bytes)"
  fi
fi

# Refresh ops_metrics.sqlite catalog snapshot immediately so /ops/ KPIs match deployed couponsData.ts
if [[ -f "${APP_ROOT}/scripts/ops_collect.mjs" ]]; then
  timeout 20 env PROMORADAR_ROOT="${APP_ROOT}" node "${APP_ROOT}/scripts/ops_collect.mjs" --only=catalog || \
    echo "  -> WARNING: ops_collect.mjs --only=catalog exited non-zero"
fi

# Safe Nginx sync (non-destructive)
SRC_NGINX="${APP_ROOT}/ops/nginx-promoradar.conf"
if [[ -f "${SRC_NGINX}" ]]; then
  ACTIVE_NGINX=""
  for candidate in \
    /etc/nginx/sites-enabled/promoradar.conf \
    /etc/nginx/sites-enabled/promoradar.store \
    /etc/nginx/sites-available/promoradar.conf; do
    if [[ -e "${candidate}" ]]; then
      ACTIVE_NGINX="$(readlink -f "${candidate}")"
      break
    fi
  done

  if [[ -n "${ACTIVE_NGINX}" ]]; then
    NGINX_SUDO=""
    if [[ "$(id -u)" -ne 0 ]]; then
      NGINX_SUDO="sudo -n"
    fi
    if ! cmp -s "${SRC_NGINX}" "${ACTIVE_NGINX}"; then
      BACKUP_NGINX="/tmp/nginx-promoradar.conf.bak.$(date -u +%Y%m%d%H%M%S)"
      CACHE_CONFD="/etc/nginx/conf.d/promoradar_cache.conf"
      BACKUP_CACHE_CONFD="/tmp/promoradar_cache.conf.bak.$(date -u +%Y%m%d%H%M%S)"
      MOVED_CACHE_CONFD=0
      if ${NGINX_SUDO} test -f "${CACHE_CONFD}" 2>/dev/null; then
        if ${NGINX_SUDO} mv "${CACHE_CONFD}" "${BACKUP_CACHE_CONFD}" 2>/dev/null; then
          MOVED_CACHE_CONFD=1
        fi
      fi
      if ${NGINX_SUDO} cp "${ACTIVE_NGINX}" "${BACKUP_NGINX}" 2>/dev/null && \
         ${NGINX_SUDO} cp "${SRC_NGINX}" "${ACTIVE_NGINX}" 2>/dev/null; then
        NGINX_TEST_OUT=""
        if NGINX_TEST_OUT="$(${NGINX_SUDO} nginx -t 2>&1)"; then
          ${NGINX_SUDO} systemctl reload nginx >/dev/null 2>&1 || ${NGINX_SUDO} nginx -s reload >/dev/null 2>&1 || true
          echo "  -> Nginx config synced and reloaded: ${ACTIVE_NGINX}"
        else
          ${NGINX_SUDO} cp "${BACKUP_NGINX}" "${ACTIVE_NGINX}" 2>/dev/null || true
          if [[ "${MOVED_CACHE_CONFD}" -eq 1 ]]; then
            ${NGINX_SUDO} mv "${BACKUP_CACHE_CONFD}" "${CACHE_CONFD}" 2>/dev/null || true
          fi
          echo "  -> WARNING: nginx -t failed; restored backup ${BACKUP_NGINX}"
          echo "  -> nginx -t output: ${NGINX_TEST_OUT}"
        fi
      else
        if [[ "${MOVED_CACHE_CONFD}" -eq 1 ]]; then
          ${NGINX_SUDO} mv "${BACKUP_CACHE_CONFD}" "${CACHE_CONFD}" 2>/dev/null || true
        fi
        echo "  -> WARNING: insufficient privileges to update ${ACTIVE_NGINX}; skipping Nginx sync"
      fi
    else
      echo "  -> Nginx config already up to date: ${ACTIVE_NGINX}"
    fi
  else
    echo "  -> WARNING: active promoradar Nginx config not found; skipping Nginx sync"
  fi
fi

# Resolve prod node_modules for migration, backfill, and cron scripts
export PROMORADAR_NODE_MODULES="${SSR_LINK}/node_modules"
export NODE_PATH="${SSR_LINK}/node_modules:${NODE_PATH:-}"

# Idempotent blog SQLite migration
if [[ -f "${APP_ROOT}/scripts/migrate_blog_to_sqlite.cjs" ]]; then
  node "${APP_ROOT}/scripts/migrate_blog_to_sqlite.cjs" || echo "  -> WARNING: migrate_blog_to_sqlite.cjs exited non-zero"
fi

# Fast WebP OG backfill (skips existing files)
if [[ -f "${APP_ROOT}/scripts/blog/pipeline.mjs" ]]; then
  node "${APP_ROOT}/scripts/blog/pipeline.mjs" --backfill-og || echo "  -> WARNING: --backfill-og exited non-zero"
fi

# Register missing blog cron workers and Rule 12 link audit cron ONLY (avoid pm2 startOrReload on every deploy, which immediately fires cron_restart scripts)
if [[ -f "${APP_ROOT}/ecosystem.config.cjs" ]]; then
  MISSING_CRONS="$(pm2 jlist 2>/dev/null | node -e "
    const targets = [
      'promoradar-blog-daily',
      'promoradar-blog-weekly',
      'promoradar-blog-monthly',
      'promoradar-blog-guide',
      'promoradar-link-audit'
    ];
    let raw = '';
    process.stdin.on('data', (c) => raw += c);
    process.stdin.on('end', () => {
      let existing = new Set();
      try {
        const list = JSON.parse(raw || '[]');
        if (Array.isArray(list)) {
          existing = new Set(list.map((p) => String(p.name || '')));
        }
      } catch {}
      console.log(targets.filter((t) => !existing.has(t)).join(','));
    });
  " 2>/dev/null || echo "")"
  if [[ -n "${MISSING_CRONS}" ]]; then
    echo "  -> Registering missing PM2 cron apps: ${MISSING_CRONS}"
    pm2 start "${APP_ROOT}/ecosystem.config.cjs" --only "${MISSING_CRONS}" --update-env || \
      echo "  -> WARNING: pm2 start for missing cron apps exited non-zero"
    pm2 save || true
  else
    echo "  -> All PM2 blog/audit cron apps already registered; skipping reload to avoid firing cron_restart."
  fi

  # Safe stale-cron PID cleanup (NEVER pm2 stop, which disables cron_restart).
  # Sends SIGTERM to cron workers stuck 'online' > 20 min so PM2 transitions them to 'stopped' (0 MB) with cron_restart armed.
  AUDIT_LOCK_PATH="${APP_ROOT}/core/data/affiliate_audit.lock"
  STALE_CRONS="$(pm2 jlist 2>/dev/null | node -e "
    const fs = require('fs');
    const targets = new Set([
      'promoradar-blog-daily',
      'promoradar-blog-weekly',
      'promoradar-blog-monthly',
      'promoradar-blog-guide',
      'promoradar-link-audit'
    ]);
    const MAX_AGE_MS = 20 * 60 * 1000;
    const lockPath = process.argv[1];
    let lockFresh = false;
    try {
      if (fs.existsSync(lockPath)) {
        const st = fs.statSync(lockPath);
        lockFresh = (Date.now() - st.mtimeMs) < MAX_AGE_MS;
      }
    } catch {}
    let raw = '';
    process.stdin.on('data', (c) => raw += c);
    process.stdin.on('end', () => {
      try {
        const list = JSON.parse(raw || '[]');
        const now = Date.now();
        for (const p of Array.isArray(list) ? list : []) {
          const name = String(p.name || '');
          if (!targets.has(name)) continue;
          if (p.pm2_env?.status !== 'online') continue;
          const pid = Number(p.pid || 0);
          if (!pid) continue;
          const upMs = p.pm2_env?.pm_uptime ? (now - Number(p.pm2_env.pm_uptime)) : 0;
          if (upMs <= MAX_AGE_MS) continue;
          if (name === 'promoradar-link-audit' && lockFresh) continue;
          const memMb = Math.round(Number(p.monit?.memory || 0) / 1024 / 1024);
          console.log(name + '|' + pid + '|' + Math.round(upMs / 60000) + '|' + memMb);
        }
      } catch {}
    });
  " "${AUDIT_LOCK_PATH}" 2>/dev/null || true)"
  if [[ -n "${STALE_CRONS}" ]]; then
    while IFS='|' read -r CNAME CPID CMIN CMEM; do
      [[ -z "${CPID}" ]] && continue
      if kill -TERM "${CPID}" 2>/dev/null; then
        echo "  -> Reclaimed stale cron PID: ${CNAME} (pid=${CPID}, uptime=${CMIN}m, mem=${CMEM}MB)"
      fi
    done <<< "${STALE_CRONS}"
  else
    echo "  -> No stale (>20m) hung PM2 cron workers detected."
  fi
fi

# Auto-trigger Rule 12 affiliate link audit (non-blocking) when status is missing or failing and no fresh (<15m) lockfile exists
AUDIT_STATUS_FILE="${APP_ROOT}/core/data/affiliate_audit_status.json"
AUDIT_LOCK_FILE="${APP_ROOT}/core/data/affiliate_audit.lock"
if [[ -f "${AUDIT_STATUS_FILE}" ]]; then
  node -e "
    try {
      const s = JSON.parse(require('fs').readFileSync('${AUDIT_STATUS_FILE}', 'utf8'));
      const failDead = s.failDead ?? s.deadLinks ?? 0;
      const failRule5 = s.failRule5 ?? s.brandMismatches ?? 0;
      console.log('  -> Existing Rule 12 audit status:', 'status=' + s.status, 'pass=' + (s.pass ?? s.passCount ?? '?'), 'warn=' + (s.warn ?? s.warnCount ?? '?'), 'failDead=' + failDead, 'failRule5=' + failRule5);
      if (Number(failDead) > 0 || Number(failRule5) > 0) {
        const list = Array.isArray(s.topFailures) ? s.topFailures.slice(0, 50) : [];
        for (const f of list) {
          console.log('[rule12-fail] ' + (f.type || '') + ' | ' + (f.storeSlug || '') + ' | ' + (f.reason || '') + ' | ' + (f.url || ''));
        }
      }
    } catch {}
  " 2>/dev/null || true
fi
if [[ -f "${APP_ROOT}/scripts/audit_affiliate_links.cjs" ]]; then
  AUDIT_LOCK_FRESH=0
  if [[ -f "${AUDIT_LOCK_FILE}" ]] && [[ -n "$(find "${AUDIT_LOCK_FILE}" -mmin -15 2>/dev/null || true)" ]]; then
    AUDIT_LOCK_FRESH=1
  fi
  AUDIT_NEEDS_RUN=0
  if [[ ! -f "${AUDIT_STATUS_FILE}" ]]; then
    AUDIT_NEEDS_RUN=1
  elif grep -q '"status"[[:space:]]*:[[:space:]]*"failing"' "${AUDIT_STATUS_FILE}" 2>/dev/null; then
    AUDIT_NEEDS_RUN=1
  fi
  if [[ "${AUDIT_NEEDS_RUN}" -eq 1 && "${AUDIT_LOCK_FRESH}" -eq 0 ]]; then
    echo "  -> Rule 12 re-audit triggered: spawning detached affiliate link audit..."
    nohup env PROMORADAR_ROOT="${APP_ROOT}" node "${APP_ROOT}/scripts/audit_affiliate_links.cjs" >/dev/null 2>&1 &
  elif [[ "${AUDIT_LOCK_FRESH}" -eq 1 ]]; then
    echo "  -> Fresh (<15m) affiliate_audit.lock present; skipping detached re-audit."
  else
    echo "  -> affiliate_audit_status.json healthy; skipping detached re-audit."
  fi
fi

# First-boot auto-seed (non-blocking) if 0 published daily posts exist
if [[ -f "${APP_ROOT}/core/data/blog.sqlite" && -f "${APP_ROOT}/scripts/blog/cron_runner.mjs" ]]; then
  DAILY_CNT="$(node -e "
    try {
      const DB = require('better-sqlite3');
      const db = new DB('${APP_ROOT}/core/data/blog.sqlite', { readonly: true });
      const row = db.prepare(\"SELECT COUNT(*) AS cnt FROM blog_posts WHERE post_type = 'daily' AND status = 'published'\").get();
      db.close();
      console.log(row ? row.cnt : 0);
    } catch { console.log(0); }
  " 2>/dev/null || echo "0")"
  if [[ "${DAILY_CNT}" == "0" ]]; then
    echo "  -> First-boot auto-seed: spawning detached daily radar run..."
    nohup node "${APP_ROOT}/scripts/blog/cron_runner.mjs" --slot=daily >/dev/null 2>&1 &
  else
    echo "  -> Blog already has ${DAILY_CNT} published daily post(s); skipping auto-seed."
  fi
fi

# Non-secret distribution env presence diagnostic (prints ONLY VAR=set or VAR=missing)
node -e "
  const fs = require('fs');
  const vars = [
    'TELEGRAM_BOT_TOKEN',
    'TELEGRAM_CHANNEL_ID',
    'TELEGRAM_ALERT_CHAT_ID',
    'TELEGRAM_CHAT_ID',
    'ADMIN_CHAT_ID',
    'DEVTO_API_KEY',
    'HASHNODE_TOKEN',
    'HASHNODE_PUBLICATION_ID',
    'BLUESKY_HANDLE',
    'BLUESKY_APP_PASSWORD',
    'TWITTER_API_KEY',
    'MASTODON_ACCESS_TOKEN',
    'MASTODON_INSTANCE_URL'
  ];
  const present = new Set();
  for (const k of vars) {
    if (process.env[k] && String(process.env[k]).trim()) present.add(k);
  }
  for (const f of ['${APP_ROOT}/.env', '${APP_ROOT}/core/.env']) {
    if (!fs.existsSync(f)) continue;
    try {
      const lines = fs.readFileSync(f, 'utf8').split(/\r?\n/);
      for (const line of lines) {
        const m = line.match(/^\s*(?:export\s+)?([A-Z0-9_]+)\s*=\s*(.+?)\s*$/);
        if (!m) continue;
        const val = m[2].replace(/^['\"]|['\"]$/g, '').trim();
        if (val) present.add(m[1]);
      }
    } catch {}
  }
  const out = vars.map((k) => k + '=' + (present.has(k) ? 'set' : 'missing'));
  const hasCookies = fs.existsSync('${APP_ROOT}/twitter_cookies.json') && fs.statSync('${APP_ROOT}/twitter_cookies.json').size > 2;
  out.push('TWITTER_COOKIES=' + (hasCookies ? 'set' : 'missing'));
  console.log('[dist-env] ' + out.join(' '));
" 2>/dev/null || echo "[dist-env] unavailable"

# Idempotent legacy queue hygiene audit (quarantines ONLY flirtcheck.site rows)
if [[ -f "${APP_ROOT}/scripts/audit_content_queue.cjs" && -f "${APP_ROOT}/core/data/content_queue.sqlite" ]]; then
  PROMORADAR_NODE_MODULES="${SSR_LINK}/node_modules" node "${APP_ROOT}/scripts/audit_content_queue.cjs" --db="${APP_ROOT}/core/data/content_queue.sqlite" || \
    echo "[queue-audit] skipped"
fi

# Restart ONLY distribution workers that already exist in PM2 (never touch affiliate-telegram-bot or cron apps)
for WAPP in affiliate-scheduler affiliate-social-syndicator blog-syndication; do
  if pm2 describe "${WAPP}" >/dev/null 2>&1; then
    echo "  -> Restarting PM2 worker: ${WAPP}"
    pm2 restart "${WAPP}" --update-env || echo "  -> WARNING: failed restarting ${WAPP}"
  fi
done

# Non-secret content queue health summary (wrapped safely so it never breaks deploy)
QUEUE_DB_FILE="${APP_ROOT}/core/data/content_queue.sqlite"
if [[ -f "${QUEUE_DB_FILE}" ]]; then
  node -e "
    try {
      const DB = require('better-sqlite3');
      const db = new DB('${QUEUE_DB_FILE}', { readonly: true });
      const tbls = new Set(db.prepare(\"SELECT name FROM sqlite_master WHERE type IN ('table','view')\").all().map(r => String(r.name)));
      const tbl = tbls.has('content_queue_v2') ? 'content_queue_v2' : (tbls.has('content_queue') ? 'content_queue' : null);
      if (!tbl) { db.close(); process.exit(0); }
      const cols = new Set(db.prepare('PRAGMA table_info(' + tbl + ')').all().map(c => String(c.name)));
      const rows = db.prepare('SELECT status, COUNT(*) AS cnt FROM ' + tbl + ' GROUP BY status').all();
      let pending = 0, approved = 0, postedTotal = 0, failed = 0;
      for (const r of rows) {
        const st = String(r.status || '').toUpperCase();
        const cnt = Number(r.cnt || 0);
        if (st === 'PENDING' || st === 'PENDING_APPROVAL') pending += cnt;
        else if (st === 'APPROVED') approved += cnt;
        else if (st === 'DISPATCHED' || st === 'POSTED') postedTotal += cnt;
        else if (st === 'FAILED') failed += cnt;
      }
      const tsCol = cols.has('updated_at') ? 'updated_at' : (cols.has('created_at') ? 'created_at' : null);
      const toIso = (v) => {
        if (!v) return 'none';
        const n = Number(v);
        const d = Number.isFinite(n) && n > 0 ? new Date(n < 1e12 ? n * 1000 : n) : new Date(String(v));
        return Number.isNaN(d.getTime()) ? 'none' : d.toISOString();
      };
      let posted24h = 0, lastPostedAt = 'none', nextScheduledAt = 'none', lastError = 'none';
      if (tsCol) {
        const c24 = db.prepare(\"SELECT COUNT(*) AS cnt FROM \" + tbl + \" WHERE UPPER(status) IN ('DISPATCHED','POSTED') AND \" + tsCol + \" >= ?\").get(Date.now() - 86400000);
        posted24h = Number(c24 ? c24.cnt : 0);
        const lp = db.prepare(\"SELECT MAX(\" + tsCol + \") AS ts FROM \" + tbl + \" WHERE UPPER(status) IN ('DISPATCHED','POSTED')\").get();
        lastPostedAt = toIso(lp ? lp.ts : null);
      }
      if (cols.has('scheduled_at')) {
        const ns = db.prepare(\"SELECT MIN(scheduled_at) AS ts FROM \" + tbl + \" WHERE UPPER(status) = 'APPROVED' AND scheduled_at IS NOT NULL\").get();
        nextScheduledAt = toIso(ns ? ns.ts : null);
      }
      if (cols.has('last_error')) {
        const le = db.prepare(\"SELECT last_error FROM \" + tbl + \" WHERE last_error IS NOT NULL AND TRIM(last_error) != '' ORDER BY \" + (tsCol || 'rowid') + \" DESC LIMIT 1\").get();
        if (le && le.last_error) {
          lastError = String(le.last_error).replace(/(bot\\d+:[A-Za-z0-9_-]+|Bearer\\s+[A-Za-z0-9._-]+|token=[A-Za-z0-9._-]+)/gi, '[REDACTED]').replace(/\\s+/g, ' ').trim().slice(0, 120);
        }
      }
      let chStr = '';
      const chCol = cols.has('target_platform') ? 'target_platform' : (cols.has('platform') ? 'platform' : null);
      if (chCol) {
        const chRows = db.prepare(\"SELECT UPPER(COALESCE(\" + chCol + \", 'UNKNOWN')) AS ch, COUNT(*) AS cnt FROM \" + tbl + \" WHERE UPPER(status) = 'APPROVED' GROUP BY ch\").all();
        chStr = chRows.map(r => r.ch + ':' + r.cnt).join(',');
      }
      db.close();
      console.log('[queue-health] pending=' + pending + ' approved=' + approved + ' posted24h=' + posted24h + ' postedTotal=' + postedTotal + ' failed=' + failed + ' lastPostedAt=' + lastPostedAt + ' nextScheduledAt=' + nextScheduledAt + ' lastError=' + JSON.stringify(lastError) + (chStr ? ' channels=' + chStr : ''));
    } catch (e) {
      console.log('[queue-health] unavailable');
    }
  " 2>/dev/null || echo "[queue-health] unavailable"
fi

# Local blog & WebP OG smoke check
BLOG_CODE="$(curl -s -o /dev/null -w '%{http_code}' "http://127.0.0.1:${PORT}/blog/" || true)"
OG_HDR="$(curl -sI "http://127.0.0.1:${PORT}/og/blog/best-vpn-deals-and-long-term-subscription-savings-2026.webp" || true)"
OG_CODE="$(echo "${OG_HDR}" | head -n1 | awk '{print $2}')"
OG_CT="$(echo "${OG_HDR}" | grep -i '^content-type:' | head -n1 | tr -d '\r' | awk '{print $2}')"
echo "  -> Blog smoke check: /blog/=${BLOG_CODE} OG=${OG_CODE:-000} (${OG_CT:-unknown})"

echo "==> Cleaning up old releases (keeping last 5)..."
cd "${RELEASES_DIR}"
ls -1dt rel_* 2>/dev/null | tail -n +6 | xargs -r rm -rf

echo "✅ Deployed release: ${RELEASE_DIR}"
