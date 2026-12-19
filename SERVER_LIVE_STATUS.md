# PromoRadar & FlirtCheck — Production Server Live Status Snapshot
*Generated automatically by `sync_ecosystem_state.cjs` at: 2026-12-19T21:09:36.684Z*

---

## 1. High-Level System Architecture & Live Releases
- **Target Host:** DigitalOcean Droplet `77.216.184.165` (Frankfurt / Ubuntu 24.04 LTS)
- **Active Git Commit:** `6ae061bf2cb58a8b7d90aaa72f3253652a5310b4` (Branch: `promoradar-portal`)
- **PromoRadar Active Release:** `none`
- **FlirtCheck Active Release:** `/var/www/flirtcheck.site/releases/rel_1797699255715`
- **Local Working Tree:** `M deals-portal/src/data/couponsData.ts`

---

## 2. HTTPS Availability & Latency Matrix
| Service | Target URL | HTTP Status | Response Time | Content Size |
|---|---|:---:|:---:|:---:|
| **PromoRadar** | `https://promoradar.store/` | **200** | 7442ms | 881.9 KB |
| **PromoRadar** | `https://promoradar.store/llms.txt` | **200** | 492ms | 7.0 KB |
| **FlirtCheck** | `https://flirtcheck.site/` | **200** | 1244ms | 433.2 KB |
| **FlirtCheck** | `https://flirtcheck.site/llms.txt` | **200** | 642ms | 34.3 KB |

---

## 3. Server Resource Telemetry
### RAM Allocation (`free -m`)
```text
total        used        free      shared  buff/cache   available
Mem:           11960        5692        5402          55        1259        6267
Swap:           2047           0        2047
```

### Disk Usage (`df -h /`)
```text
Filesystem      Size  Used Avail Use% Mounted on
/dev/sda1        96G   20G   77G  21% /
```

---

## 4. PM2 Daemon Fleet Status
| Daemon Name | Status | Uptime | Restarts | Memory | CPU |
|---|:---:|:---:|:---:|:---:|:---:|
| `pm2-logrotate` | **ONLINE** | 5267m | 0 | 82.3MB | 0.5% |
| `affiliate-scheduler` | **ONLINE** | 5267m | 0 | 191.7MB | 0.5% |
| `affiliate-health-monitor` | **ONLINE** | 5267m | 0 | 84.0MB | 0.3% |
| `affiliate-telegram-bot` | **ONLINE** | 5267m | 0 | 99.0MB | 0.8% |
| `cpa-keepalive` | **ONLINE** | 5266m | 0 | 194.1MB | 0.8% |
| `blog-syndication` | **ONLINE** | 5266m | 0 | 99.2MB | 0.5% |
| `cj-promoradar-sync` | **ONLINE** | 5266m | 0 | 70.8MB | 0.8% |
| `admitad-auto-applier` | **STOPPED** | 10m | 0 | 0MB | 0% |
| `awin-auto-applier` | **STOPPED** | 10m | 0 | 0MB | 0% |
| `awin-promoradar-sync` | **STOPPED** | 10m | 0 | 0MB | 0% |
| `promoradar-ssr` | **ONLINE** | 253m | 57 | 211.8MB | 75.3% |

---

## 5. SQLite Content Queue Telemetry (`content_queue_v2`)
- **Queue Metrics:** `TOTAL:4033;DIRTY_MARKDOWN:0;STATUS:{'APPROVED': 61, 'CANCELLED': 43, 'DISPATCHED': 3886, 'POSTED': 43}`
- **Markdown Bold Sanity Check:** 0 raw `**` in Twitter feeds.

---

## 6. Recent Git Commits on `promoradar-portal`
```text
6ae061b Merge branch 'promoradar-portal' of https://github.com/sov2008/affiliate into promoradar-portal
5ca66f6 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
d0c2de1 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
fe59124 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
2a4caf8 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
2d04b78 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
aa0629a chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
75d58f0 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
9b9dcc4 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
9ca3fa3 fix(build): include dealPagination and related pagination assets
```

---
*Note: This snapshot is continuously synced with Google Drive (`affiliate` folder: `1XFVlk8CUeiHCJZJsRAc0Shbw3z-fFw7_`) and GitHub.*
