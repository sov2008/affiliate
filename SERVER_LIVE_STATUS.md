# PromoRadar & FlirtCheck — Production Server Live Status Snapshot
*Generated automatically by `sync_ecosystem_state.cjs` at: 2026-12-25T00:02:59.338Z*

---

## 1. High-Level System Architecture & Live Releases
- **Target Host:** DigitalOcean Droplet `77.216.184.165` (Frankfurt / Ubuntu 24.04 LTS)
- **Active Git Commit:** `9c132ffaa89fb408001b50002389aa343f30cc76` (Branch: `promoradar-portal`)
- **PromoRadar Active Release:** `none`
- **FlirtCheck Active Release:** `/var/www/flirtcheck.site/releases/rel_1798137483867`
- **Local Working Tree:** `?? blog/public/images/posts/ghost-banning-and-feed-throttling-forensic-analysis-of-shadowban--8938.webp
?? blog/src/content/posts/ghost-banning-and-feed-throttling-forensic-analysis-of-shadowban--8938.md`

---

## 2. HTTPS Availability & Latency Matrix
| Service | Target URL | HTTP Status | Response Time | Content Size |
|---|---|:---:|:---:|:---:|
| **PromoRadar** | `https://promoradar.store/` | **200** | 2185ms | 528.3 KB |
| **PromoRadar** | `https://promoradar.store/llms.txt` | **200** | 368ms | 6.9 KB |
| **FlirtCheck** | `https://flirtcheck.site/` | **200** | 773ms | 476.7 KB |
| **FlirtCheck** | `https://flirtcheck.site/llms.txt` | **200** | 509ms | 39.2 KB |

---

## 3. Server Resource Telemetry
### RAM Allocation (`free -m`)
```text
total        used        free      shared  buff/cache   available
Mem:           11960        6074        5734          23         553        5885
Swap:           2047         248        1799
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
| `pm2-logrotate` | **ONLINE** | 1294m | 0 | 80.1MB | 0.3% |
| `affiliate-scheduler` | **ONLINE** | 1294m | 0 | 125.8MB | 0.3% |
| `affiliate-health-monitor` | **ONLINE** | 1294m | 0 | 83.4MB | 0.3% |
| `affiliate-telegram-bot` | **ONLINE** | 1294m | 0 | 98.9MB | 0.4% |
| `cpa-keepalive` | **ONLINE** | 1294m | 0 | 122.8MB | 0.3% |
| `blog-syndication` | **ONLINE** | 0m | 24794 | 64.3MB | 0% |
| `cj-promoradar-sync` | **ONLINE** | 1294m | 0 | 71.2MB | 0.2% |
| `admitad-auto-applier` | **STOPPED** | 3m | 0 | 0MB | 0% |
| `awin-auto-applier` | **STOPPED** | 3m | 0 | 0MB | 0% |
| `awin-promoradar-sync` | **STOPPED** | 63m | 1 | 0MB | 0% |
| `promoradar-ssr` | **ONLINE** | 79m | 6 | 184.5MB | 15.8% |
| `promoradar-blog-daily` | **ONLINE** | 1023m | 1 | 73.7MB | 0.3% |
| `promoradar-blog-weekly` | **STOPPED** | 5283m | 11 | 0MB | 0% |
| `promoradar-blog-monthly` | **STOPPED** | 5932m | 11 | 0MB | 0% |
| `promoradar-blog-guide` | **STOPPED** | 2283m | 0 | 0MB | 0% |
| `promoradar-link-audit` | **ONLINE** | 1233m | 1 | 71.9MB | 0.2% |

---

## 5. SQLite Content Queue Telemetry (`content_queue_v2`)
- **Queue Metrics:** `TOTAL:4041;DIRTY_MARKDOWN:0;STATUS:{'APPROVED': 30, 'CANCELLED': 43, 'DISPATCHED': 3886, 'POSTED': 43, 'REJECTED': 31, 'pending': 8}`
- **Markdown Bold Sanity Check:** 0 raw `**` in Twitter feeds.

---

## 6. Recent Git Commits on `promoradar-portal`
```text
9c132ffa chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
0a6ddfaa feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
b88f6f3f chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
227b3a97 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
29a590e2 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
1617a1ac feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
d66deab4 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
05552c80 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
7fe2f47b feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
985b4511 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
```

---
*Note: This snapshot is continuously synced with Google Drive (`affiliate` folder: `1XFVlk8CUeiHCJZJsRAc0Shbw3z-fFw7_`) and GitHub.*
