# PromoRadar & FlirtCheck — Production Server Live Status Snapshot
*Generated automatically by `sync_ecosystem_state.cjs` at: 2026-12-22T00:22:01.889Z*

---

## 1. High-Level System Architecture & Live Releases
- **Target Host:** DigitalOcean Droplet `77.216.184.165` (Frankfurt / Ubuntu 24.04 LTS)
- **Active Git Commit:** `caa5b3c93525af4740104ea238d5df929eb8f853` (Branch: `promoradar-portal`)
- **PromoRadar Active Release:** `none`
- **FlirtCheck Active Release:** `/var/www/flirtcheck.site/releases/rel_1797886846247`
- **Local Working Tree:** `M deals-portal/src/data/couponsData.ts`

---

## 2. HTTPS Availability & Latency Matrix
| Service | Target URL | HTTP Status | Response Time | Content Size |
|---|---|:---:|:---:|:---:|
| **PromoRadar** | `https://promoradar.store/` | **200** | 7419ms | 528.0 KB |
| **PromoRadar** | `https://promoradar.store/llms.txt` | **200** | 568ms | 6.9 KB |
| **FlirtCheck** | `https://flirtcheck.site/` | **200** | 1110ms | 454.5 KB |
| **FlirtCheck** | `https://flirtcheck.site/llms.txt` | **200** | 631ms | 36.6 KB |

---

## 3. Server Resource Telemetry
### RAM Allocation (`free -m`)
```text
total        used        free      shared  buff/cache   available
Mem:           11960        8202        3277          54         873        3757
Swap:           2047           0        2047
```

### Disk Usage (`df -h /`)
```text
Filesystem      Size  Used Avail Use% Mounted on
/dev/sda1        96G   21G   76G  22% /
```

---

## 4. PM2 Daemon Fleet Status
| Daemon Name | Status | Uptime | Restarts | Memory | CPU |
|---|:---:|:---:|:---:|:---:|:---:|
| `pm2-logrotate` | **ONLINE** | 8340m | 0 | 82.5MB | 0.1% |
| `affiliate-scheduler` | **ONLINE** | 468m | 23 | 124.7MB | 0.2% |
| `affiliate-health-monitor` | **ONLINE** | 8340m | 0 | 84.0MB | 0.1% |
| `affiliate-telegram-bot` | **ONLINE** | 8340m | 0 | 99.5MB | 0.3% |
| `cpa-keepalive` | **ONLINE** | 8338m | 0 | 192.6MB | 0.2% |
| `blog-syndication` | **ONLINE** | 0m | 20585 | 64.7MB | 0% |
| `cj-promoradar-sync` | **ONLINE** | 8338m | 0 | 70.8MB | 0.2% |
| `admitad-auto-applier` | **STOPPED** | 22m | 0 | 0MB | 0% |
| `awin-auto-applier` | **STOPPED** | 22m | 0 | 0MB | 0% |
| `awin-promoradar-sync` | **STOPPED** | 82m | 0 | 0MB | 0% |
| `promoradar-ssr` | **ONLINE** | 222m | 129 | 275.9MB | 14.2% |
| `promoradar-blog-daily` | **STOPPED** | 1042m | 11 | 0MB | 0% |
| `promoradar-blog-weekly` | **STOPPED** | 982m | 11 | 0MB | 0% |
| `promoradar-blog-monthly` | **STOPPED** | 1631m | 11 | 0MB | 0% |
| `promoradar-blog-guide` | **STOPPED** | 1631m | 0 | 0MB | 0% |
| `promoradar-link-audit` | **STOPPED** | 1252m | 1 | 0MB | 0% |

---

## 5. SQLite Content Queue Telemetry (`content_queue_v2`)
- **Queue Metrics:** `TOTAL:4040;DIRTY_MARKDOWN:0;STATUS:{'APPROVED': 30, 'CANCELLED': 43, 'DISPATCHED': 3886, 'POSTED': 43, 'REJECTED': 31, 'pending': 7}`
- **Markdown Bold Sanity Check:** 0 raw `**` in Twitter feeds.

---

## 6. Recent Git Commits on `promoradar-portal`
```text
caa5b3c9 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
88023338 fix(logos,sync): skip missing local PNG 404s via manifest and narrow RU terms check
b725e2af fix(sync): narrow BY token in legacy RU/BY/KZ purge regex
dd3c1332 fix(catalog): purge legacy VPS_SSD_RU and filter existing RU offers on sync
99336d34 fix(pagination): always release load lock, fix 403 category retry, sync backfill counter
238c8986 fix(pagination): reset loadMoreDealsBtn state in cancelRevealAll
d9f2d6bc fix(pagination): recover blocked/403 buttons and backfill GEO-hidden slots
34a132c2 fix(ui): abort reveal-all on category/search switch and guard lock with runId
3dd235b2 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
b5d9d2fb fix(ui): update pagination counter live during reveal-all and guard against category race
```

---
*Note: This snapshot is continuously synced with Google Drive (`affiliate` folder: `1XFVlk8CUeiHCJZJsRAc0Shbw3z-fFw7_`) and GitHub.*
