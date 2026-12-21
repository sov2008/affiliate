# PromoRadar & FlirtCheck — Production Server Live Status Snapshot
*Generated automatically by `sync_ecosystem_state.cjs` at: 2026-12-21T21:01:06.943Z*

---

## 1. High-Level System Architecture & Live Releases
- **Target Host:** DigitalOcean Droplet `77.216.184.165` (Frankfurt / Ubuntu 24.04 LTS)
- **Active Git Commit:** `88023338fafa801cc1058cb1cc9ec1e0d83c535f` (Branch: `promoradar-portal`)
- **PromoRadar Active Release:** `none`
- **FlirtCheck Active Release:** `/var/www/flirtcheck.site/releases/rel_1797886846247`
- **Local Working Tree:** `?? blog/public/images/posts/ghost-banning-and-feed-throttling-forensic-analysis-of-shadowban--2743.webp
?? blog/src/content/posts/ghost-banning-and-feed-throttling-forensic-analysis-of-shadowban--2743.md`

---

## 2. HTTPS Availability & Latency Matrix
| Service | Target URL | HTTP Status | Response Time | Content Size |
|---|---|:---:|:---:|:---:|
| **PromoRadar** | `https://promoradar.store/` | **200** | 9969ms | 528.0 KB |
| **PromoRadar** | `https://promoradar.store/llms.txt` | **200** | 673ms | 6.9 KB |
| **FlirtCheck** | `https://flirtcheck.site/` | **200** | 1725ms | 451.6 KB |
| **FlirtCheck** | `https://flirtcheck.site/llms.txt` | **200** | 824ms | 36.2 KB |

---

## 3. Server Resource Telemetry
### RAM Allocation (`free -m`)
```text
total        used        free      shared  buff/cache   available
Mem:           11960        8365        2455          78        1555        3594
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
| `pm2-logrotate` | **ONLINE** | 8139m | 0 | 82.5MB | 1.3% |
| `affiliate-scheduler` | **ONLINE** | 267m | 23 | 122.1MB | 2.4% |
| `affiliate-health-monitor` | **ONLINE** | 8139m | 0 | 84.0MB | 0.8% |
| `affiliate-telegram-bot` | **ONLINE** | 8139m | 0 | 99.5MB | 1.7% |
| `cpa-keepalive` | **ONLINE** | 8137m | 0 | 192.6MB | 0.8% |
| `blog-syndication` | **ONLINE** | 0m | 16803 | 64.4MB | 0% |
| `cj-promoradar-sync` | **ONLINE** | 8137m | 0 | 70.8MB | 0.9% |
| `admitad-auto-applier` | **STOPPED** | 1m | 0 | 0MB | 0% |
| `awin-auto-applier` | **ONLINE** | 1m | 0 | 110.2MB | 5.1% |
| `awin-promoradar-sync` | **STOPPED** | 1m | 0 | 0MB | 0% |
| `promoradar-ssr` | **ONLINE** | 21m | 129 | 179.2MB | 47% |
| `promoradar-blog-daily` | **STOPPED** | 841m | 11 | 0MB | 0% |
| `promoradar-blog-weekly` | **STOPPED** | 781m | 11 | 0MB | 0% |
| `promoradar-blog-monthly` | **STOPPED** | 1430m | 11 | 0MB | 0% |
| `promoradar-blog-guide` | **STOPPED** | 1430m | 0 | 0MB | 0% |
| `promoradar-link-audit` | **STOPPED** | 1051m | 1 | 0MB | 0% |

---

## 5. SQLite Content Queue Telemetry (`content_queue_v2`)
- **Queue Metrics:** `TOTAL:4040;DIRTY_MARKDOWN:0;STATUS:{'APPROVED': 30, 'CANCELLED': 43, 'DISPATCHED': 3886, 'POSTED': 43, 'REJECTED': 31, 'pending': 7}`
- **Markdown Bold Sanity Check:** 0 raw `**` in Twitter feeds.

---

## 6. Recent Git Commits on `promoradar-portal`
```text
88023338 fix(logos,sync): skip missing local PNG 404s via manifest and narrow RU terms check
b725e2af fix(sync): narrow BY token in legacy RU/BY/KZ purge regex
dd3c1332 fix(catalog): purge legacy VPS_SSD_RU and filter existing RU offers on sync
99336d34 fix(pagination): always release load lock, fix 403 category retry, sync backfill counter
238c8986 fix(pagination): reset loadMoreDealsBtn state in cancelRevealAll
d9f2d6bc fix(pagination): recover blocked/403 buttons and backfill GEO-hidden slots
34a132c2 fix(ui): abort reveal-all on category/search switch and guard lock with runId
3dd235b2 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
b5d9d2fb fix(ui): update pagination counter live during reveal-all and guard against category race
9f0d24fc feat: create deals portal home page and candidate dataset script
```

---
*Note: This snapshot is continuously synced with Google Drive (`affiliate` folder: `1XFVlk8CUeiHCJZJsRAc0Shbw3z-fFw7_`) and GitHub.*
