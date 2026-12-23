# PromoRadar & FlirtCheck — Production Server Live Status Snapshot
*Generated automatically by `sync_ecosystem_state.cjs` at: 2026-12-23T00:19:57.222Z*

---

## 1. High-Level System Architecture & Live Releases
- **Target Host:** DigitalOcean Droplet `77.216.184.165` (Frankfurt / Ubuntu 24.04 LTS)
- **Active Git Commit:** `6207a3f8e0eca13ad642e872e636bf7964d6b5a0` (Branch: `promoradar-portal`)
- **PromoRadar Active Release:** `none`
- **FlirtCheck Active Release:** `/var/www/flirtcheck.site/releases/rel_1797966378025`
- **Local Working Tree:** `?? blog/public/images/posts/ghost-banning-and-feed-throttling-forensic-analysis-of-shadowban--4682.webp
?? blog/src/content/posts/ghost-banning-and-feed-throttling-forensic-analysis-of-shadowban--4682.md`

---

## 2. HTTPS Availability & Latency Matrix
| Service | Target URL | HTTP Status | Response Time | Content Size |
|---|---|:---:|:---:|:---:|
| **PromoRadar** | `https://promoradar.store/` | **200** | 2487ms | 528.2 KB |
| **PromoRadar** | `https://promoradar.store/llms.txt` | **200** | 497ms | 6.9 KB |
| **FlirtCheck** | `https://flirtcheck.site/` | **200** | 1262ms | 460.8 KB |
| **FlirtCheck** | `https://flirtcheck.site/llms.txt` | **200** | 674ms | 37.3 KB |

---

## 3. Server Resource Telemetry
### RAM Allocation (`free -m`)
```text
total        used        free      shared  buff/cache   available
Mem:           11960        9069        2722          19         662        2891
Swap:           2047         457        1590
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
| `pm2-logrotate` | **ONLINE** | 9778m | 0 | 75.9MB | 0.4% |
| `affiliate-scheduler` | **ONLINE** | 1905m | 23 | 90.5MB | 0.6% |
| `affiliate-health-monitor` | **ONLINE** | 9778m | 0 | 74.5MB | 0.3% |
| `affiliate-telegram-bot` | **ONLINE** | 9778m | 0 | 89.3MB | 0.6% |
| `cpa-keepalive` | **ONLINE** | 9776m | 0 | 136.6MB | 0.6% |
| `blog-syndication` | **ONLINE** | 0m | 47457 | 64.5MB | 0% |
| `cj-promoradar-sync` | **ONLINE** | 9776m | 0 | 65.7MB | 0.3% |
| `admitad-auto-applier` | **STOPPED** | 20m | 0 | 0MB | 0% |
| `awin-auto-applier` | **STOPPED** | 20m | 0 | 0MB | 0% |
| `awin-promoradar-sync` | **STOPPED** | 80m | 1 | 0MB | 0% |
| `promoradar-ssr` | **ONLINE** | 83m | 135 | 203.1MB | 26.8% |
| `promoradar-blog-daily` | **STOPPED** | 1040m | 11 | 0MB | 0% |
| `promoradar-blog-weekly` | **STOPPED** | 2420m | 11 | 0MB | 0% |
| `promoradar-blog-monthly` | **STOPPED** | 3069m | 11 | 0MB | 0% |
| `promoradar-blog-guide` | **STOPPED** | 3069m | 0 | 0MB | 0% |
| `promoradar-link-audit` | **ONLINE** | 1250m | 1 | 66.5MB | 0.3% |

---

## 5. SQLite Content Queue Telemetry (`content_queue_v2`)
- **Queue Metrics:** `TOTAL:4041;DIRTY_MARKDOWN:0;STATUS:{'APPROVED': 30, 'CANCELLED': 43, 'DISPATCHED': 3886, 'POSTED': 43, 'REJECTED': 31, 'pending': 8}`
- **Markdown Bold Sanity Check:** 0 raw `**` in Twitter feeds.

---

## 6. Recent Git Commits on `promoradar-portal`
```text
6207a3f8 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
a0df8443 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
cae810a9 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
104ad90e feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
88f44e69 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
caa5b3c9 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
88023338 fix(logos,sync): skip missing local PNG 404s via manifest and narrow RU terms check
b725e2af fix(sync): narrow BY token in legacy RU/BY/KZ purge regex
dd3c1332 fix(catalog): purge legacy VPS_SSD_RU and filter existing RU offers on sync
99336d34 fix(pagination): always release load lock, fix 403 category retry, sync backfill counter
```

---
*Note: This snapshot is continuously synced with Google Drive (`affiliate` folder: `1XFVlk8CUeiHCJZJsRAc0Shbw3z-fFw7_`) and GitHub.*
