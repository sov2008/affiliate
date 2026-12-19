# PromoRadar & FlirtCheck — Production Server Live Status Snapshot
*Generated automatically by `sync_ecosystem_state.cjs` at: 2026-12-19T16:54:46.341Z*

---

## 1. High-Level System Architecture & Live Releases
- **Target Host:** DigitalOcean Droplet `77.216.184.165` (Frankfurt / Ubuntu 24.04 LTS)
- **Active Git Commit:** `fe59124c6a5514fb6239eebc2c88883f0459a303` (Branch: `promoradar-portal`)
- **PromoRadar Active Release:** `none`
- **FlirtCheck Active Release:** `/var/www/flirtcheck.site/releases/rel_1797699255715`
- **Local Working Tree:** `M deals-portal/src/data/couponsData.ts`

---

## 2. HTTPS Availability & Latency Matrix
| Service | Target URL | HTTP Status | Response Time | Content Size |
|---|---|:---:|:---:|:---:|
| **PromoRadar** | `https://promoradar.store/` | **200** | 568ms | 881.9 KB |
| **PromoRadar** | `https://promoradar.store/llms.txt` | **200** | 373ms | 7.0 KB |
| **FlirtCheck** | `https://flirtcheck.site/` | **200** | 845ms | 433.2 KB |
| **FlirtCheck** | `https://flirtcheck.site/llms.txt` | **200** | 465ms | 34.3 KB |

---

## 3. Server Resource Telemetry
### RAM Allocation (`free -m`)
```text
total        used        free      shared  buff/cache   available
Mem:           11960        5163        5630          48        1554        6797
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
| `pm2-logrotate` | **ONLINE** | 5012m | 0 | 82.3MB | 0.4% |
| `affiliate-scheduler` | **ONLINE** | 5012m | 0 | 191.7MB | 0.4% |
| `affiliate-health-monitor` | **ONLINE** | 5012m | 0 | 84.0MB | 0.3% |
| `affiliate-telegram-bot` | **ONLINE** | 5012m | 0 | 98.9MB | 2.3% |
| `cpa-keepalive` | **ONLINE** | 5011m | 0 | 194.0MB | 4.6% |
| `blog-syndication` | **ONLINE** | 5011m | 0 | 99.2MB | 0.5% |
| `cj-promoradar-sync` | **ONLINE** | 5011m | 0 | 70.8MB | 0.3% |
| `admitad-auto-applier` | **STOPPED** | 55m | 0 | 0MB | 0% |
| `awin-auto-applier` | **STOPPED** | 55m | 0 | 0MB | 0% |
| `awin-promoradar-sync` | **STOPPED** | 115m | 0 | 0MB | 0% |
| `promoradar-ssr` | **ONLINE** | 35m | 56 | 182.2MB | 0.5% |

---

## 5. SQLite Content Queue Telemetry (`content_queue_v2`)
- **Queue Metrics:** `TOTAL:4033;DIRTY_MARKDOWN:0;STATUS:{'APPROVED': 61, 'CANCELLED': 43, 'DISPATCHED': 3886, 'POSTED': 43}`
- **Markdown Bold Sanity Check:** 0 raw `**` in Twitter feeds.

---

## 6. Recent Git Commits on `promoradar-portal`
```text
fe59124 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
2a4caf8 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
2d04b78 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
aa0629a chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
75d58f0 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
9b9dcc4 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
9ca3fa3 fix(build): include dealPagination and related pagination assets
9cf7a61 feat(hero): add 4-column Solari-style SplitFlapDealsBoard
685cd9b fix(ops): declare awin/admitad USD vars in GET scope
96e2232 fix(ops): rename totalUsd to totalAllUsd in ops-dashboard.json.ts
```

---
*Note: This snapshot is continuously synced with Google Drive (`affiliate` folder: `1XFVlk8CUeiHCJZJsRAc0Shbw3z-fFw7_`) and GitHub.*
