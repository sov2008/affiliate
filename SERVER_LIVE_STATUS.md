# PromoRadar & FlirtCheck — Production Server Live Status Snapshot
*Generated automatically by `sync_ecosystem_state.cjs` at: 2026-12-22T22:56:13.604Z*

---

## 1. High-Level System Architecture & Live Releases
- **Target Host:** DigitalOcean Droplet `77.216.184.165` (Frankfurt / Ubuntu 24.04 LTS)
- **Active Git Commit:** `a0df8443e1ede246b768b2df9f425f03894fdff3` (Branch: `promoradar-portal`)
- **PromoRadar Active Release:** `none`
- **FlirtCheck Active Release:** `/var/www/flirtcheck.site/releases/rel_1797966378025`
- **Local Working Tree:** `M deals-portal/src/data/couponsData.ts`

---

## 2. HTTPS Availability & Latency Matrix
| Service | Target URL | HTTP Status | Response Time | Content Size |
|---|---|:---:|:---:|:---:|
| **PromoRadar** | `https://promoradar.store/` | **200** | 8021ms | 528.0 KB |
| **PromoRadar** | `https://promoradar.store/llms.txt` | **200** | 411ms | 6.9 KB |
| **FlirtCheck** | `https://flirtcheck.site/` | **200** | 960ms | 460.8 KB |
| **FlirtCheck** | `https://flirtcheck.site/llms.txt` | **200** | 513ms | 37.3 KB |

---

## 3. Server Resource Telemetry
### RAM Allocation (`free -m`)
```text
total        used        free      shared  buff/cache   available
Mem:           11960        9062        2370          19        1035        2897
Swap:           2047         462        1585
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
| `pm2-logrotate` | **ONLINE** | 9694m | 0 | 75.2MB | 0.3% |
| `affiliate-scheduler` | **ONLINE** | 1822m | 23 | 89.7MB | 0.3% |
| `affiliate-health-monitor` | **ONLINE** | 9694m | 0 | 74.3MB | 0.2% |
| `affiliate-telegram-bot` | **ONLINE** | 9694m | 0 | 89.3MB | 0.3% |
| `cpa-keepalive` | **ONLINE** | 9692m | 0 | 136.2MB | 0.3% |
| `blog-syndication` | **ONLINE** | 0m | 45868 | 63.1MB | 0% |
| `cj-promoradar-sync` | **ONLINE** | 9692m | 0 | 65.4MB | 0.3% |
| `admitad-auto-applier` | **STOPPED** | 56m | 0 | 0MB | 0% |
| `awin-auto-applier` | **STOPPED** | 56m | 0 | 0MB | 0% |
| `awin-promoradar-sync` | **STOPPED** | 116m | 1 | 0MB | 0% |
| `promoradar-ssr` | **ONLINE** | 102m | 134 | 230.2MB | 14.3% |
| `promoradar-blog-daily` | **STOPPED** | 956m | 11 | 0MB | 0% |
| `promoradar-blog-weekly` | **STOPPED** | 2336m | 11 | 0MB | 0% |
| `promoradar-blog-monthly` | **STOPPED** | 2985m | 11 | 0MB | 0% |
| `promoradar-blog-guide` | **STOPPED** | 2985m | 0 | 0MB | 0% |
| `promoradar-link-audit` | **ONLINE** | 1166m | 1 | 65.7MB | 0.2% |

---

## 5. SQLite Content Queue Telemetry (`content_queue_v2`)
- **Queue Metrics:** `TOTAL:4041;DIRTY_MARKDOWN:0;STATUS:{'APPROVED': 30, 'CANCELLED': 43, 'DISPATCHED': 3886, 'POSTED': 43, 'REJECTED': 31, 'pending': 8}`
- **Markdown Bold Sanity Check:** 0 raw `**` in Twitter feeds.

---

## 6. Recent Git Commits on `promoradar-portal`
```text
a0df8443 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
cae810a9 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
104ad90e feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
88f44e69 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
caa5b3c9 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
88023338 fix(logos,sync): skip missing local PNG 404s via manifest and narrow RU terms check
b725e2af fix(sync): narrow BY token in legacy RU/BY/KZ purge regex
dd3c1332 fix(catalog): purge legacy VPS_SSD_RU and filter existing RU offers on sync
99336d34 fix(pagination): always release load lock, fix 403 category retry, sync backfill counter
238c8986 fix(pagination): reset loadMoreDealsBtn state in cancelRevealAll
```

---
*Note: This snapshot is continuously synced with Google Drive (`affiliate` folder: `1XFVlk8CUeiHCJZJsRAc0Shbw3z-fFw7_`) and GitHub.*
