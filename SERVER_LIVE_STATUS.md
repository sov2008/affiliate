# PromoRadar & FlirtCheck — Production Server Live Status Snapshot
*Generated automatically by `sync_ecosystem_state.cjs` at: 2026-12-18T12:28:02.973Z*

---

## 1. High-Level System Architecture & Live Releases
- **Target Host:** DigitalOcean Droplet `77.216.184.165` (Frankfurt / Ubuntu 24.04 LTS)
- **Active Git Commit:** `9ca3fa37ffb51474c8a7c3d881ef490fc217f688` (Branch: `promoradar-portal`)
- **PromoRadar Active Release:** `none`
- **FlirtCheck Active Release:** `/var/www/flirtcheck.site/releases/rel_1797589684700`
- **Local Working Tree:** `M deals-portal/src/data/couponsData.ts`

---

## 2. HTTPS Availability & Latency Matrix
| Service | Target URL | HTTP Status | Response Time | Content Size |
|---|---|:---:|:---:|:---:|
| **PromoRadar** | `https://promoradar.store/` | **200** | 6715ms | 881.4 KB |
| **PromoRadar** | `https://promoradar.store/llms.txt` | **200** | 349ms | 7.0 KB |
| **FlirtCheck** | `https://flirtcheck.site/` | **200** | 877ms | 423.6 KB |
| **FlirtCheck** | `https://flirtcheck.site/llms.txt` | **200** | 463ms | 33.2 KB |

---

## 3. Server Resource Telemetry
### RAM Allocation (`free -m`)
```text
total        used        free      shared  buff/cache   available
Mem:           11960        3703        7110          48        1533        8257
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
| `pm2-logrotate` | **ONLINE** | 3306m | 0 | 82.2MB | 0.4% |
| `affiliate-scheduler` | **ONLINE** | 3306m | 0 | 191.7MB | 0.2% |
| `affiliate-health-monitor` | **ONLINE** | 3306m | 0 | 84.0MB | 0% |
| `affiliate-telegram-bot` | **ONLINE** | 3306m | 0 | 98.8MB | 0.2% |
| `cpa-keepalive` | **ONLINE** | 3304m | 0 | 191.2MB | 0% |
| `blog-syndication` | **ONLINE** | 3304m | 0 | 99.0MB | 0.4% |
| `cj-promoradar-sync` | **ONLINE** | 3304m | 0 | 70.8MB | 0.4% |
| `admitad-auto-applier` | **STOPPED** | 28m | 0 | 0MB | 0% |
| `awin-auto-applier` | **STOPPED** | 28m | 0 | 0MB | 0% |
| `awin-promoradar-sync` | **STOPPED** | 88m | 0 | 0MB | 0% |
| `promoradar-ssr` | **ONLINE** | 4m | 47 | 159.6MB | 0.2% |

---

## 5. SQLite Content Queue Telemetry (`content_queue_v2`)
- **Queue Metrics:** `TOTAL:4033;DIRTY_MARKDOWN:0;STATUS:{'APPROVED': 61, 'CANCELLED': 43, 'DISPATCHED': 3886, 'POSTED': 43}`
- **Markdown Bold Sanity Check:** 0 raw `**` in Twitter feeds.

---

## 6. Recent Git Commits on `promoradar-portal`
```text
9ca3fa3 fix(build): include dealPagination and related pagination assets
9cf7a61 feat(hero): add 4-column Solari-style SplitFlapDealsBoard
685cd9b fix(ops): declare awin/admitad USD vars in GET scope
96e2232 fix(ops): rename totalUsd to totalAllUsd in ops-dashboard.json.ts
0774257 fix(ops): move CPA sums before db.close for True-Zero 0 and lock before SQLite open
8840e7c feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
e855249 fix(ops): fix cutoffIso scope for True-Zero 0 in ops-dashboard and polish mobile grid
8762fbd feat(ops): add Awin transactions collector (cpa_awin) with 35d split window
eae486d feat(ops): merge affiliate-dashboard core status and recent transactions into /ops
74ecc19 fix(ops): return true-zero 0 instead of null when cpa_admitad status is ok
```

---
*Note: This snapshot is continuously synced with Google Drive (`affiliate` folder: `1XFVlk8CUeiHCJZJsRAc0Shbw3z-fFw7_`) and GitHub.*
