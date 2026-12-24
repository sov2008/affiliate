# PromoRadar & FlirtCheck — Production Server Live Status Snapshot
*Generated automatically by `sync_ecosystem_state.cjs` at: 2026-12-24T11:21:26.393Z*

---

## 1. High-Level System Architecture & Live Releases
- **Target Host:** DigitalOcean Droplet `77.216.184.165` (Frankfurt / Ubuntu 24.04 LTS)
- **Active Git Commit:** `29a590e2ec8aaab2b56921fc9b58b1f2269766f8` (Branch: `promoradar-portal`)
- **PromoRadar Active Release:** `none`
- **FlirtCheck Active Release:** `/var/www/flirtcheck.site/releases/rel_1798070998631`
- **Local Working Tree:** `?? blog/public/images/posts/ghost-banning-and-feed-throttling-forensic-analysis-of-shadowban--4939.webp
?? blog/src/content/posts/ghost-banning-and-feed-throttling-forensic-analysis-of-shadowban--4939.md`

---

## 2. HTTPS Availability & Latency Matrix
| Service | Target URL | HTTP Status | Response Time | Content Size |
|---|---|:---:|:---:|:---:|
| **PromoRadar** | `https://promoradar.store/` | **200** | 2269ms | 528.3 KB |
| **PromoRadar** | `https://promoradar.store/llms.txt` | **200** | 360ms | 6.9 KB |
| **FlirtCheck** | `https://flirtcheck.site/` | **200** | 782ms | 470.3 KB |
| **FlirtCheck** | `https://flirtcheck.site/llms.txt` | **200** | 509ms | 38.5 KB |

---

## 3. Server Resource Telemetry
### RAM Allocation (`free -m`)
```text
total        used        free      shared  buff/cache   available
Mem:           11960        4790        7197           8         259        7169
Swap:           2047         332        1715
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
| `pm2-logrotate` | **ONLINE** | 532m | 0 | 79.1MB | 0.3% |
| `affiliate-scheduler` | **ONLINE** | 532m | 0 | 124.3MB | 0.2% |
| `affiliate-health-monitor` | **ONLINE** | 532m | 0 | 82.0MB | 0.3% |
| `affiliate-telegram-bot` | **ONLINE** | 532m | 0 | 96.6MB | 0.5% |
| `cpa-keepalive` | **ONLINE** | 532m | 0 | 120.0MB | 0.2% |
| `blog-syndication` | **ONLINE** | 0m | 10175 | 64.4MB | 0% |
| `cj-promoradar-sync` | **ONLINE** | 532m | 0 | 69.7MB | 0.2% |
| `admitad-auto-applier` | **STOPPED** | 21m | 0 | 0MB | 0% |
| `awin-auto-applier` | **STOPPED** | 21m | 0 | 0MB | 0% |
| `awin-promoradar-sync` | **STOPPED** | 21m | 1 | 0MB | 0% |
| `promoradar-ssr` | **ONLINE** | 331m | 2 | 235.8MB | 25.4% |
| `promoradar-blog-daily` | **ONLINE** | 261m | 1 | 68.9MB | 0.2% |
| `promoradar-blog-weekly` | **STOPPED** | 4521m | 11 | 0MB | 0% |
| `promoradar-blog-monthly` | **STOPPED** | 5170m | 11 | 0MB | 0% |
| `promoradar-blog-guide` | **STOPPED** | 1521m | 0 | 0MB | 0% |
| `promoradar-link-audit` | **ONLINE** | 471m | 1 | 69.9MB | 0.3% |

---

## 5. SQLite Content Queue Telemetry (`content_queue_v2`)
- **Queue Metrics:** `TOTAL:4041;DIRTY_MARKDOWN:0;STATUS:{'APPROVED': 30, 'CANCELLED': 43, 'DISPATCHED': 3886, 'POSTED': 43, 'REJECTED': 31, 'pending': 8}`
- **Markdown Bold Sanity Check:** 0 raw `**` in Twitter feeds.

---

## 6. Recent Git Commits on `promoradar-portal`
```text
29a590e2 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
1617a1ac feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
d66deab4 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
05552c80 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
7fe2f47b feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
985b4511 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
aee86841 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
6207a3f8 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
a0df8443 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
cae810a9 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
```

---
*Note: This snapshot is continuously synced with Google Drive (`affiliate` folder: `1XFVlk8CUeiHCJZJsRAc0Shbw3z-fFw7_`) and GitHub.*
