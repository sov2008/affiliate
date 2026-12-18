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
