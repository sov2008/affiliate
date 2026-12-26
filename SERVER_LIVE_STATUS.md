# PromoRadar & FlirtCheck — Production Server Live Status Snapshot
*Generated automatically by `sync_ecosystem_state.cjs` at: 2026-12-26T21:39:37.598Z*

---

## 1. High-Level System Architecture & Live Releases
- **Target Host:** DigitalOcean Droplet `77.216.184.165` (Frankfurt / Ubuntu 24.04 LTS)
- **Active Git Commit:** `7beb8b40d0b909f1f1a9c02ac4973ac3aa462398` (Branch: `promoradar-portal`)
- **PromoRadar Active Release:** `none`
- **FlirtCheck Active Release:** `/var/www/flirtcheck.site/releases/rel_1798306679065`
- **Local Working Tree:** `M deals-portal/src/data/couponsData.ts`

---

## 2. HTTPS Availability & Latency Matrix
| Service | Target URL | HTTP Status | Response Time | Content Size |
|---|---|:---:|:---:|:---:|
| **PromoRadar** | `https://promoradar.store/` | **200** | 7528ms | 528.3 KB |
| **PromoRadar** | `https://promoradar.store/llms.txt` | **200** | 522ms | 6.9 KB |
| **FlirtCheck** | `https://flirtcheck.site/` | **200** | 1217ms | 495.2 KB |
| **FlirtCheck** | `https://flirtcheck.site/llms.txt` | **200** | 758ms | 41.2 KB |

---

## 3. Server Resource Telemetry
### RAM Allocation (`free -m`)
```text
total        used        free      shared  buff/cache   available
Mem:           11960        8304        3461           6         603        3656
Swap:           2047         215        1832
```

### Disk Usage (`df -h /`)
```text
Filesystem      Size  Used Avail Use% Mounted on
/dev/sda1        96G   24G   73G  25% /
```

---

## 4. PM2 Daemon Fleet Status
| Daemon Name | Status | Uptime | Restarts | Memory | CPU |
|---|:---:|:---:|:---:|:---:|:---:|
| `pm2-logrotate` | **ONLINE** | 2413m | 0 | 81.2MB | 0.3% |
| `affiliate-scheduler` | **ONLINE** | 2413m | 0 | 126.5MB | 0.2% |
| `affiliate-health-monitor` | **ONLINE** | 2413m | 0 | 84.7MB | 0.4% |
| `cpa-keepalive` | **ONLINE** | 2413m | 0 | 125.1MB | 0.3% |
| `blog-syndication` | **ONLINE** | 0m | 45746 | 64.4MB | 0% |
| `cj-promoradar-sync` | **ONLINE** | 2413m | 0 | 70.6MB | 0.3% |
| `admitad-auto-applier` | **STOPPED** | 40m | 0 | 0MB | 0% |
| `awin-auto-applier` | **STOPPED** | 40m | 0 | 0MB | 0% |
| `awin-promoradar-sync` | **STOPPED** | 40m | 1 | 0MB | 0% |
| `promoradar-ssr` | **ONLINE** | 267m | 11 | 236.3MB | 11.5% |
| `promoradar-blog-daily` | **STOPPED** | 880m | 1 | 0MB | 0% |
| `promoradar-blog-weekly` | **STOPPED** | 8020m | 11 | 0MB | 0% |
| `promoradar-blog-monthly` | **STOPPED** | 8669m | 11 | 0MB | 0% |
| `promoradar-blog-guide` | **STOPPED** | 700m | 0 | 0MB | 0% |
| `promoradar-link-audit` | **ONLINE** | 1090m | 1 | 72.3MB | 0.3% |

---

## 5. SQLite Content Queue Telemetry (`content_queue_v2`)
- **Queue Metrics:** `TOTAL:4043;DIRTY_MARKDOWN:0;STATUS:{'APPROVED': 30, 'CANCELLED': 43, 'DISPATCHED': 3886, 'POSTED': 43, 'REJECTED': 31, 'pending': 10}`
- **Markdown Bold Sanity Check:** 0 raw `**` in Twitter feeds.

---

## 6. Recent Git Commits on `promoradar-portal`
```text
7beb8b40 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
2c433035 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
c4da6711 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
d7240b9f chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
0bc32065 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
c3729c00 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
0d6ef5bf feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
d0b867d4 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
c6047b3f feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
c678d7bf chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
```

---
*Note: This snapshot is continuously synced with Google Drive (`affiliate` folder: `1XFVlk8CUeiHCJZJsRAc0Shbw3z-fFw7_`) and GitHub.*
