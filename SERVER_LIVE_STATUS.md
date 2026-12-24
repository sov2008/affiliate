# PromoRadar & FlirtCheck — Production Server Live Status Snapshot
*Generated automatically by `sync_ecosystem_state.cjs` at: 2026-12-24T22:43:33.263Z*

---

## 1. High-Level System Architecture & Live Releases
- **Target Host:** DigitalOcean Droplet `77.216.184.165` (Frankfurt / Ubuntu 24.04 LTS)
- **Active Git Commit:** `0a6ddfaa04fd490f328e3a151aa3d61eec684597` (Branch: `promoradar-portal`)
- **PromoRadar Active Release:** `none`
- **FlirtCheck Active Release:** `/var/www/flirtcheck.site/releases/rel_1798137483867`
- **Local Working Tree:** `M deals-portal/src/data/couponsData.ts`

---

## 2. HTTPS Availability & Latency Matrix
| Service | Target URL | HTTP Status | Response Time | Content Size |
|---|---|:---:|:---:|:---:|
| **PromoRadar** | `https://promoradar.store/` | **200** | 6655ms | 528.3 KB |
| **PromoRadar** | `https://promoradar.store/llms.txt` | **200** | 368ms | 6.9 KB |
| **FlirtCheck** | `https://flirtcheck.site/` | **200** | 838ms | 476.7 KB |
| **FlirtCheck** | `https://flirtcheck.site/llms.txt` | **200** | 520ms | 39.2 KB |

---

## 3. Server Resource Telemetry
### RAM Allocation (`free -m`)
```text
total        used        free      shared  buff/cache   available
Mem:           11960        5887        5950          12         514        6073
Swap:           2047         249        1798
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
| `pm2-logrotate` | **ONLINE** | 1215m | 0 | 79.4MB | 0.3% |
| `affiliate-scheduler` | **ONLINE** | 1214m | 0 | 125.4MB | 0.3% |
| `affiliate-health-monitor` | **ONLINE** | 1214m | 0 | 83.1MB | 0.2% |
| `affiliate-telegram-bot` | **ONLINE** | 1214m | 0 | 98.9MB | 0.4% |
| `cpa-keepalive` | **ONLINE** | 1214m | 0 | 122.7MB | 0.4% |
| `blog-syndication` | **ONLINE** | 0m | 23267 | 62.8MB | 0% |
| `cj-promoradar-sync` | **ONLINE** | 1214m | 0 | 71.1MB | 0.3% |
| `admitad-auto-applier` | **STOPPED** | 44m | 0 | 0MB | 0% |
| `awin-auto-applier` | **STOPPED** | 44m | 0 | 0MB | 0% |
| `awin-promoradar-sync` | **STOPPED** | 104m | 1 | 0MB | 0% |
| `promoradar-ssr` | **ONLINE** | 102m | 5 | 230.1MB | 11.7% |
| `promoradar-blog-daily` | **ONLINE** | 944m | 1 | 73.7MB | 0.3% |
| `promoradar-blog-weekly` | **STOPPED** | 5204m | 11 | 0MB | 0% |
| `promoradar-blog-monthly` | **STOPPED** | 5853m | 11 | 0MB | 0% |
| `promoradar-blog-guide` | **STOPPED** | 2204m | 0 | 0MB | 0% |
| `promoradar-link-audit` | **ONLINE** | 1154m | 1 | 71.6MB | 0.2% |

---

## 5. SQLite Content Queue Telemetry (`content_queue_v2`)
- **Queue Metrics:** `TOTAL:4041;DIRTY_MARKDOWN:0;STATUS:{'APPROVED': 30, 'CANCELLED': 43, 'DISPATCHED': 3886, 'POSTED': 43, 'REJECTED': 31, 'pending': 8}`
- **Markdown Bold Sanity Check:** 0 raw `**` in Twitter feeds.

---

## 6. Recent Git Commits on `promoradar-portal`
```text
0a6ddfaa feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
b88f6f3f chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
227b3a97 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
29a590e2 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
1617a1ac feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
d66deab4 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
05552c80 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
7fe2f47b feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
985b4511 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
aee86841 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
```

---
*Note: This snapshot is continuously synced with Google Drive (`affiliate` folder: `1XFVlk8CUeiHCJZJsRAc0Shbw3z-fFw7_`) and GitHub.*
