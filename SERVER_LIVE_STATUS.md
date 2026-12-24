# PromoRadar & FlirtCheck — Production Server Live Status Snapshot
*Generated automatically by `sync_ecosystem_state.cjs` at: 2026-12-24T18:38:09.359Z*

---

## 1. High-Level System Architecture & Live Releases
- **Target Host:** DigitalOcean Droplet `77.216.184.165` (Frankfurt / Ubuntu 24.04 LTS)
- **Active Git Commit:** `b88f6f3f1050aecbea489f716f5115670d6397f4` (Branch: `promoradar-portal`)
- **PromoRadar Active Release:** `none`
- **FlirtCheck Active Release:** `/var/www/flirtcheck.site/releases/rel_1798111281486`
- **Local Working Tree:** `?? blog/public/images/posts/ghost-banning-and-feed-throttling-forensic-analysis-of-shadowban--9085.webp
?? blog/src/content/posts/ghost-banning-and-feed-throttling-forensic-analysis-of-shadowban--9085.md`

---

## 2. HTTPS Availability & Latency Matrix
| Service | Target URL | HTTP Status | Response Time | Content Size |
|---|---|:---:|:---:|:---:|
| **PromoRadar** | `https://promoradar.store/` | **200** | 2511ms | 528.3 KB |
| **PromoRadar** | `https://promoradar.store/llms.txt` | **200** | 529ms | 6.9 KB |
| **FlirtCheck** | `https://flirtcheck.site/` | **200** | 1313ms | 473.6 KB |
| **FlirtCheck** | `https://flirtcheck.site/llms.txt` | **200** | 862ms | 38.9 KB |

---

## 3. Server Resource Telemetry
### RAM Allocation (`free -m`)
```text
total        used        free      shared  buff/cache   available
Mem:           11960        5837        6018          11         493        6122
Swap:           2047         252        1795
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
| `pm2-logrotate` | **ONLINE** | 969m | 0 | 79.1MB | 0.6% |
| `affiliate-scheduler` | **ONLINE** | 969m | 0 | 125.4MB | 0.4% |
| `affiliate-health-monitor` | **ONLINE** | 969m | 0 | 83.1MB | 0.4% |
| `affiliate-telegram-bot` | **ONLINE** | 969m | 0 | 98.9MB | 0.4% |
| `cpa-keepalive` | **ONLINE** | 969m | 0 | 120.9MB | 0.4% |
| `blog-syndication` | **ONLINE** | 0m | 18558 | 64.5MB | 0% |
| `cj-promoradar-sync` | **ONLINE** | 969m | 0 | 71.1MB | 0.4% |
| `admitad-auto-applier` | **STOPPED** | 38m | 0 | 0MB | 0% |
| `awin-auto-applier` | **STOPPED** | 38m | 0 | 0MB | 0% |
| `awin-promoradar-sync` | **STOPPED** | 98m | 1 | 0MB | 0% |
| `promoradar-ssr` | **ONLINE** | 199m | 4 | 199.1MB | 33.8% |
| `promoradar-blog-daily` | **ONLINE** | 698m | 1 | 73.7MB | 0.4% |
| `promoradar-blog-weekly` | **STOPPED** | 4958m | 11 | 0MB | 0% |
| `promoradar-blog-monthly` | **STOPPED** | 5607m | 11 | 0MB | 0% |
| `promoradar-blog-guide` | **STOPPED** | 1958m | 0 | 0MB | 0% |
| `promoradar-link-audit` | **ONLINE** | 908m | 1 | 71.6MB | 0.6% |

---

## 5. SQLite Content Queue Telemetry (`content_queue_v2`)
- **Queue Metrics:** `TOTAL:4041;DIRTY_MARKDOWN:0;STATUS:{'APPROVED': 30, 'CANCELLED': 43, 'DISPATCHED': 3886, 'POSTED': 43, 'REJECTED': 31, 'pending': 8}`
- **Markdown Bold Sanity Check:** 0 raw `**` in Twitter feeds.

---

## 6. Recent Git Commits on `promoradar-portal`
```text
b88f6f3f chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
227b3a97 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
29a590e2 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
1617a1ac feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
d66deab4 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
05552c80 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
7fe2f47b feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
985b4511 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
aee86841 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
6207a3f8 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
```

---
*Note: This snapshot is continuously synced with Google Drive (`affiliate` folder: `1XFVlk8CUeiHCJZJsRAc0Shbw3z-fFw7_`) and GitHub.*
