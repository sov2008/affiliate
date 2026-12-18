# PromoRadar & FlirtCheck — Production Server Live Status Snapshot
*Generated automatically by `sync_ecosystem_state.cjs` at: 2026-12-18T21:50:56.296Z*

---

## 1. High-Level System Architecture & Live Releases
- **Target Host:** DigitalOcean Droplet `77.216.184.165` (Frankfurt / Ubuntu 24.04 LTS)
- **Active Git Commit:** `75d58f01fd6540e1d8672848ce6820017bb19371` (Branch: `promoradar-portal`)
- **PromoRadar Active Release:** `none`
- **FlirtCheck Active Release:** `/var/www/flirtcheck.site/releases/rel_1797615521728`
- **Local Working Tree:** `M deals-portal/src/data/couponsData.ts`

---

## 2. HTTPS Availability & Latency Matrix
| Service | Target URL | HTTP Status | Response Time | Content Size |
|---|---|:---:|:---:|:---:|
| **PromoRadar** | `https://promoradar.store/` | **200** | 7030ms | 881.4 KB |
| **PromoRadar** | `https://promoradar.store/llms.txt` | **200** | 433ms | 7.0 KB |
| **FlirtCheck** | `https://flirtcheck.site/` | **200** | 871ms | 426.7 KB |
| **FlirtCheck** | `https://flirtcheck.site/llms.txt` | **200** | 529ms | 33.6 KB |

---

## 3. Server Resource Telemetry
### RAM Allocation (`free -m`)
```text
total        used        free      shared  buff/cache   available
Mem:           11960        4221        7060          48        1065        7738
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
| `pm2-logrotate` | **ONLINE** | 3869m | 0 | 82.2MB | 0.3% |
| `affiliate-scheduler` | **ONLINE** | 3869m | 0 | 191.7MB | 0.3% |
| `affiliate-health-monitor` | **ONLINE** | 3869m | 0 | 84.0MB | 0.3% |
| `affiliate-telegram-bot` | **ONLINE** | 3869m | 0 | 98.8MB | 0.3% |
| `cpa-keepalive` | **ONLINE** | 3867m | 0 | 191.3MB | 0.5% |
| `blog-syndication` | **ONLINE** | 3867m | 0 | 99.0MB | 0.4% |
| `cj-promoradar-sync` | **ONLINE** | 3867m | 0 | 70.8MB | 0.3% |
| `admitad-auto-applier` | **STOPPED** | 51m | 0 | 0MB | 0% |
| `awin-auto-applier` | **STOPPED** | 51m | 0 | 0MB | 0% |
| `awin-promoradar-sync` | **STOPPED** | 51m | 0 | 0MB | 0% |
| `promoradar-ssr` | **ONLINE** | 281m | 49 | 217.1MB | 16.9% |

---

## 5. SQLite Content Queue Telemetry (`content_queue_v2`)
- **Queue Metrics:** `TOTAL:4033;DIRTY_MARKDOWN:0;STATUS:{'APPROVED': 61, 'CANCELLED': 43, 'DISPATCHED': 3886, 'POSTED': 43}`
- **Markdown Bold Sanity Check:** 0 raw `**` in Twitter feeds.

---

## 6. Recent Git Commits on `promoradar-portal`
```text
75d58f0 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
9b9dcc4 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
9ca3fa3 fix(build): include dealPagination and related pagination assets
9cf7a61 feat(hero): add 4-column Solari-style SplitFlapDealsBoard
685cd9b fix(ops): declare awin/admitad USD vars in GET scope
96e2232 fix(ops): rename totalUsd to totalAllUsd in ops-dashboard.json.ts
0774257 fix(ops): move CPA sums before db.close for True-Zero 0 and lock before SQLite open
8840e7c feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
e855249 fix(ops): fix cutoffIso scope for True-Zero 0 in ops-dashboard and polish mobile grid
8762fbd feat(ops): add Awin transactions collector (cpa_awin) with 35d split window
```

---
*Note: This snapshot is continuously synced with Google Drive (`affiliate` folder: `1XFVlk8CUeiHCJZJsRAc0Shbw3z-fFw7_`) and GitHub.*
