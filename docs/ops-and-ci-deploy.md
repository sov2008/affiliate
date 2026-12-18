# PromoRadar Ops & CI/CD Deploy Guide

## 1. Required Environment Variables (`.env` on server)
- `OPS_ACCESS_TOKEN`: Random secret >= 24 chars (required for `/ops` and `/api/ops-dashboard.json`).
- `OPS_BASIC_USER`: Basic Auth username (default: `admin`).
- `OPS_METRICS_DB_PATH`: Persistent SQLite path (default: `core/data/ops_metrics.sqlite`).
- `OPS_CACHE_TTL_MS`: PM2/API cache TTL in ms (default: `120000`).
- `AWIN_API_TOKEN`, `AWIN_PUBLISHER_ID`: Awin API credentials.
- `CJ_API_KEY`, `CJ_COMPANY_ID`: CJ Affiliate API credentials.

## 2. GitHub Actions Secrets
- `DEPLOY_HOST`: `77.216.184.165`
- `DEPLOY_USER`: `root`
- `DEPLOY_SSH_KEY`: Private SSH key (`promoradar_deploy`).

## 3. Cron Schedule (Server)
- `*/10 * * * * cd /var/www/affiliate && node scripts/ops_collect.mjs --only=all >> /var/log/ops_collect.log 2>&1`
- `0 */2 * * * cd /var/www/affiliate && node scripts/awin_promoradar_sync.cjs >> /var/log/awin_sync.log 2>&1 && node scripts/awin_auto_applier.cjs >> /var/log/awin_applier.log 2>&1`

## 4. Rollback Command
```bash
ln -sfn /var/www/affiliate/releases/<PREVIOUS_TIMESTAMP>/deals-portal /var/www/affiliate/current && pm2 restart promoradar-ssr
```


## 5. Traffic & CJ GraphQL Variables
- `OPS_HUB_DB_PATH`: Path to Personal Hub SQLite DB (`deal_history` table: `user_id`, `deal_slug`, `merchant_slug`, `status`, `updated_at`), opened strictly in `readOnly: true` + `PRAGMA busy_timeout = 3000`.
- `CJ_PERSONAL_ACCESS_TOKEN`, `CJ_CID`: CJ Commission Detail GraphQL API (`https://commissions.api.cj.com/query`).

## 6. KPI Formulas & Bot Filter
- **Bot Filter (`clean_clicks`):** excludes known Bot User-Agents, internal `/ops` & `/api/ops-*` paths, and velocity spikes (`> 30` clicks/min or `> 100` clicks/hour per session).
- **Effective EPC:** `(approvedUsd + pendingUsd) / outboundClicks` (`null` if `outboundClicks === 0` or all CPA sources failed).


## Anonymous Outbound Click Tracker (`POST /api/track/click`)
- **Purpose:** Captures 100% of anonymous SEO outbound clicks (`outbound_click`), promo code copies (`code_copy`), and store follows (`store_follow`) via `navigator.sendBeacon('/api/track/click', ...)` without `/go/...` redirects or CPA link tampering.
- **Privacy & Security:**
  - Accepts `application/json` and `text/plain` up to `2048` bytes (`413 Payload Too Large` otherwise).
  - Validates `Origin` / `Referer` against `promoradar.store` (plus `localhost` / `127.0.0.1` in dev; `403 Forbidden` otherwise).
  - Never stores raw IP addresses: computes a daily salted `visitor_hash` (`SHA-256(ip + '|' + ua + '|' + YYYY-MM-DD + '|' + OPS_TRACK_SALT).slice(0, 24)`).
  - Writes directly to `ops_outbound_events` in `ops_metrics.sqlite` (`WAL`, `busy_timeout = 3000`) and always returns `204 No Content` (SQLite errors are logged without failing the user request).
- **Aggregation & Retention:**
  - `trafficCollector.mjs` (`--only=traffic`) aggregates `ops_outbound_events` over a 48h window into `ops_traffic_hourly` with bot-UA filtering, `/ops` exclusion, 20-click/hour per-visitor flood protection, and channel attribution (`organic`, `social`, `referral`, `direct`, `unknown`).
  - `scripts/ops_collect.mjs` automatically purges `ops_outbound_events` older than **14 days**.


## Stateful Telegram Alerting Engine
- **Env:** `OPS_TELEGRAM_BOT_TOKEN || TELEGRAM_BOT_TOKEN`, `OPS_TELEGRAM_CHAT_ID || TELEGRAM_CHAT_ID`.
- **CLI flags (`scripts/ops_collect.mjs`):**
  - `--no-alerts`: evaluates rules without sending Telegram messages.
  - `--test-alert`: sends a silent `[PromoRadar Ops] TEST` message and prints delivery status.
  - `--mute <rule_key|all> <minutes>`: mutes alert notifications for `<minutes>`.
- **Rules:**
  - `cj_session_expired` (`cpa`/`apps`, `CRITICAL`, cooldown 6h)
  - `catalog_offers_drop` (`catalog`, `CRITICAL`, cooldown 4h, hysteresis >= 92%)
  - `pm2_process_down:<name>` (`infra`, `CRITICAL`, cooldown 30m, ignores one-shot cron workers)
  - `pm2_restart_spike:<name>` (`infra`, `WARNING`, cooldown 2h, delta >= 3 in 30m)
  - `collector_fail:<source>` (per-domain, `WARNING` at 2 failures, `CRITICAL` escalated at 4+, cooldown 3h)
  - `infra_disk_or_wal_high` (`infra`, `WARNING` disk >= 85% / WAL >= 256MB, `CRITICAL` disk >= 92%, cooldown 4h)


## Admitad API Integration (`cpa_admitad` & `apps_admitad`)
- **Env:** `ADMITAD_CLIENT_ID`, `ADMITAD_CLIENT_SECRET`, `ADMITAD_BASE64_HEADER` (optional), `ADMITAD_WEBSITE_ID`.
- **OAuth2:** `POST https://api.admitad.com/token/` (`grant_type=client_credentials`, scope `statistics advcampaigns_for_website` with automatic fallback on `invalid_scope`). Token is kept in memory only.
- **Endpoints:**
  - `cpa_admitad` (`--only=cpa`): `GET https://api.admitad.com/statistics/actions/` (35-day rolling window, `ops_cpa_transactions`).
  - `apps_admitad` (`--only=apps`): `GET https://api.admitad.com/advcampaigns/website/<website_id>/` (`active`/`pending`/`declined` -> `ops_applications`).


## Awin Transactions API Collector (`cpa_awin`)
- **Env:** `AWIN_API_TOKEN` (fallback `AWIN_TOKEN`), `AWIN_PUBLISHER_ID` (fallback `AWIN_ACCOUNT_ID`).
- **Auth:** `Authorization: Bearer <token>` header only (no query string token).
- **Window:** 35-day rolling window split into 2 chunks (`[now-35d..now-18d]`, `[now-18d..now]`) to respect Awin's 31-day limit (`timezone=UTC`, `dateType=transaction`).
- **Separation:** `cpa_awin` (`--only=cpa`) collects transactions into `ops_cpa_transactions`; `apps_awin` (`--only=apps`) collects joined/pending programs into `ops_applications`.
