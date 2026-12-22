# PromoRadar & FlirtCheck — Production Server Live Status Snapshot
*Generated automatically by `sync_ecosystem_state.cjs` at: 2026-12-22T11:18:30.677Z*

---

## 1. High-Level System Architecture & Live Releases
- **Target Host:** DigitalOcean Droplet `77.216.184.165` (Frankfurt / Ubuntu 24.04 LTS)
- **Active Git Commit:** `88f44e6939f301e6a54877fdda59f933e711d6d7` (Branch: `promoradar-portal`)
- **PromoRadar Active Release:** `none`
- **FlirtCheck Active Release:** `/var/www/flirtcheck.site/releases/rel_1797886846247`
- **Local Working Tree:** `?? blog/public/images/posts/ghost-banning-and-feed-throttling-forensic-analysis-of-shadowban--7267.webp
?? blog/src/content/posts/ghost-banning-and-feed-throttling-forensic-analysis-of-shadowban--7267.md`

---

## 2. HTTPS Availability & Latency Matrix
| Service | Target URL | HTTP Status | Response Time | Content Size |
|---|---|:---:|:---:|:---:|
| **PromoRadar** | `https://promoradar.store/` | **200** | 3799ms | 528.0 KB |
| **PromoRadar** | `https://promoradar.store/llms.txt` | **200** | 528ms | 6.9 KB |
| **FlirtCheck** | `https://flirtcheck.site/` | **200** | 1183ms | 454.5 KB |
| **FlirtCheck** | `https://flirtcheck.site/llms.txt` | **200** | 590ms | 36.6 KB |

---

## 3. Server Resource Telemetry
### RAM Allocation (`free -m`)
```text
total        used        free      shared  buff/cache   available
Mem:           11960        8671        3083          24         723        3289
Swap:           2047         166        1881
```

### Disk Usage (`df -h /`)
```text
Filesystem      Size  Used Avail Use% Mounted on
/dev/sda1        96G   22G   75G  22% /
```

---

## 4. PM2 Daemon Fleet Status
| Daemon Name | Status | Uptime | Restarts | Memory | CPU |
|---|:---:|:---:|:---:|:---:|:---:|
| `pm2-logrotate` | **ONLINE** | 8996m | 0 | 79.7MB | 2.2% |
| `affiliate-scheduler` | **ONLINE** | 1124m | 23 | 126.9MB | 1.1% |
| `affiliate-health-monitor` | **ONLINE** | 8996m | 0 | 78.2MB | 0.7% |
| `affiliate-telegram-bot` | **ONLINE** | 8996m | 0 | 93.8MB | 1.9% |
| `cpa-keepalive` | **ONLINE** | 8994m | 0 | 175.7MB | 1.4% |
| `blog-syndication` | **ONLINE** | 0m | 32771 | 62.8MB | 0% |
| `cj-promoradar-sync` | **ONLINE** | 8994m | 0 | 68.4MB | 1.3% |
| `admitad-auto-applier` | **STOPPED** | 19m | 0 | 0MB | 0% |
| `awin-auto-applier` | **STOPPED** | 19m | 0 | 0MB | 0% |
| `awin-promoradar-sync` | **STOPPED** | 19m | 1 | 0MB | 0% |
| `promoradar-ssr` | **ONLINE** | 385m | 131 | 259.0MB | 52.4% |
| `promoradar-blog-daily` | **STOPPED** | 259m | 11 | 0MB | 0% |
| `promoradar-blog-weekly` | **STOPPED** | 1639m | 11 | 0MB | 0% |
| `promoradar-blog-monthly` | **STOPPED** | 2288m | 11 | 0MB | 0% |
| `promoradar-blog-guide` | **STOPPED** | 2288m | 0 | 0MB | 0% |
| `promoradar-link-audit` | **ONLINE** | 469m | 1 | 70.7MB | 0.6% |

---

## 5. SQLite Content Queue Telemetry (`content_queue_v2`)
- **Queue Metrics:** `TOTAL:4041;DIRTY_MARKDOWN:0;STATUS:{'APPROVED': 30, 'CANCELLED': 43, 'DISPATCHED': 3886, 'POSTED': 43, 'REJECTED': 31, 'pending': 8}`
- **Markdown Bold Sanity Check:** 0 raw `**` in Twitter feeds.

---

## 6. Recent Git Commits on `promoradar-portal`
```text
88f44e69 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
caa5b3c9 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
88023338 fix(logos,sync): skip missing local PNG 404s via manifest and narrow RU terms check
b725e2af fix(sync): narrow BY token in legacy RU/BY/KZ purge regex
dd3c1332 fix(catalog): purge legacy VPS_SSD_RU and filter existing RU offers on sync
99336d34 fix(pagination): always release load lock, fix 403 category retry, sync backfill counter
238c8986 fix(pagination): reset loadMoreDealsBtn state in cancelRevealAll
d9f2d6bc fix(pagination): recover blocked/403 buttons and backfill GEO-hidden slots
34a132c2 fix(ui): abort reveal-all on category/search switch and guard lock with runId
3dd235b2 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
```

---
*Note: This snapshot is continuously synced with Google Drive (`affiliate` folder: `1XFVlk8CUeiHCJZJsRAc0Shbw3z-fFw7_`) and GitHub.*
