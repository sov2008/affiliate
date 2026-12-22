# PromoRadar & FlirtCheck — Production Server Live Status Snapshot
*Generated automatically by `sync_ecosystem_state.cjs` at: 2026-12-22T13:50:38.324Z*

---

## 1. High-Level System Architecture & Live Releases
- **Target Host:** DigitalOcean Droplet `77.216.184.165` (Frankfurt / Ubuntu 24.04 LTS)
- **Active Git Commit:** `104ad90e175745e8856bdb5a34cc9df5eeb02c8d` (Branch: `promoradar-portal`)
- **PromoRadar Active Release:** `none`
- **FlirtCheck Active Release:** `/var/www/flirtcheck.site/releases/rel_1797938298007`
- **Local Working Tree:** `M deals-portal/src/data/couponsData.ts`

---

## 2. HTTPS Availability & Latency Matrix
| Service | Target URL | HTTP Status | Response Time | Content Size |
|---|---|:---:|:---:|:---:|
| **PromoRadar** | `https://promoradar.store/` | **200** | 7604ms | 528.0 KB |
| **PromoRadar** | `https://promoradar.store/llms.txt` | **200** | 598ms | 6.9 KB |
| **FlirtCheck** | `https://flirtcheck.site/` | **200** | 7563ms | 457.8 KB |
| **FlirtCheck** | `https://flirtcheck.site/llms.txt` | **200** | 629ms | 37.0 KB |

---

## 3. Server Resource Telemetry
### RAM Allocation (`free -m`)
```text
total        used        free      shared  buff/cache   available
Mem:           11960        8913        2506          25        1028        3047
Swap:           2047         189        1858
```

### Disk Usage (`df -h /`)
```text
Filesystem      Size  Used Avail Use% Mounted on
/dev/sda1        96G   22G   75G  23% /
```

---

## 4. PM2 Daemon Fleet Status
| Daemon Name | Status | Uptime | Restarts | Memory | CPU |
|---|:---:|:---:|:---:|:---:|:---:|
| `pm2-logrotate` | **ONLINE** | 9148m | 0 | 79.7MB | 1.1% |
| `affiliate-scheduler` | **ONLINE** | 1276m | 23 | 127.0MB | 1.3% |
| `affiliate-health-monitor` | **ONLINE** | 9148m | 0 | 76.8MB | 0.9% |
| `affiliate-telegram-bot` | **ONLINE** | 9148m | 0 | 92.5MB | 1.9% |
| `cpa-keepalive` | **ONLINE** | 9147m | 0 | 173.2MB | 1.3% |
| `blog-syndication` | **ONLINE** | 0m | 35483 | 30.5MB | 0% |
| `cj-promoradar-sync` | **ONLINE** | 9147m | 0 | 68.4MB | 0.7% |
| `admitad-auto-applier` | **STOPPED** | 51m | 0 | 0MB | 0% |
| `awin-auto-applier` | **STOPPED** | 51m | 0 | 0MB | 0% |
| `awin-promoradar-sync` | **STOPPED** | 51m | 1 | 0MB | 0% |
| `promoradar-ssr` | **ONLINE** | 537m | 131 | 261.0MB | 30.6% |
| `promoradar-blog-daily` | **STOPPED** | 411m | 11 | 0MB | 0% |
| `promoradar-blog-weekly` | **STOPPED** | 1791m | 11 | 0MB | 0% |
| `promoradar-blog-monthly` | **STOPPED** | 2440m | 11 | 0MB | 0% |
| `promoradar-blog-guide` | **STOPPED** | 2440m | 0 | 0MB | 0% |
| `promoradar-link-audit` | **ONLINE** | 621m | 1 | 72.7MB | 1% |

---

## 5. SQLite Content Queue Telemetry (`content_queue_v2`)
- **Queue Metrics:** `TOTAL:4041;DIRTY_MARKDOWN:0;STATUS:{'APPROVED': 30, 'CANCELLED': 43, 'DISPATCHED': 3886, 'POSTED': 43, 'REJECTED': 31, 'pending': 8}`
- **Markdown Bold Sanity Check:** 0 raw `**` in Twitter feeds.

---

## 6. Recent Git Commits on `promoradar-portal`
```text
104ad90e feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
88f44e69 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
caa5b3c9 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
88023338 fix(logos,sync): skip missing local PNG 404s via manifest and narrow RU terms check
b725e2af fix(sync): narrow BY token in legacy RU/BY/KZ purge regex
dd3c1332 fix(catalog): purge legacy VPS_SSD_RU and filter existing RU offers on sync
99336d34 fix(pagination): always release load lock, fix 403 category retry, sync backfill counter
238c8986 fix(pagination): reset loadMoreDealsBtn state in cancelRevealAll
d9f2d6bc fix(pagination): recover blocked/403 buttons and backfill GEO-hidden slots
34a132c2 fix(ui): abort reveal-all on category/search switch and guard lock with runId
```

---
*Note: This snapshot is continuously synced with Google Drive (`affiliate` folder: `1XFVlk8CUeiHCJZJsRAc0Shbw3z-fFw7_`) and GitHub.*
