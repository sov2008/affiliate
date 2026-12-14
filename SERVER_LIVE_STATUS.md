# PromoRadar & FlirtCheck — Production Server Live Status Snapshot
*Generated automatically by `sync_ecosystem_state.cjs` at: 2026-12-14T13:49:07.279Z*

---

## 1. High-Level System Architecture & Live Releases
- **Target Host:** DigitalOcean Droplet `178.128.199.28` (Frankfurt / Ubuntu 24.04 LTS)
- **Active Git Commit:** `40d3a97bf74cda5abd76127eed8cbb349993a3df` (Branch: `promoradar-portal`)
- **PromoRadar Active Release:** `none`
- **FlirtCheck Active Release:** `/var/www/flirtcheck.site/releases/rel_1797219663467`
- **Local Working Tree:** `M artifacts_admitad/promoradar_sync_state.json
 M deals-portal/src/data/couponsData.ts`

---

## 2. HTTPS Availability & Latency Matrix
| Service | Target URL | HTTP Status | Response Time | Content Size |
|---|---|:---:|:---:|:---:|
| **PromoRadar** | `https://promoradar.store/` | **200** | 9510ms | 716.6 KB |
| **PromoRadar** | `https://promoradar.store/llms.txt` | **200** | 474ms | 7.0 KB |
| **FlirtCheck** | `https://flirtcheck.site/` | **200** | 1203ms | 401.2 KB |
| **FlirtCheck** | `https://flirtcheck.site/llms.txt` | **200** | 637ms | 30.8 KB |

---

## 3. Server Resource Telemetry
### RAM Allocation (`free -m`)
```text
total        used        free      shared  buff/cache   available
Mem:           11960        7851        3872          43         570        4109
Swap:              0           0           0
```

### Disk Usage (`df -h /`)
```text
Filesystem      Size  Used Avail Use% Mounted on
/dev/sda1        96G   13G   83G  14% /
```

---

## 4. PM2 Daemon Fleet Status
| Daemon Name | Status | Uptime | Restarts | Memory | CPU |
|---|:---:|:---:|:---:|:---:|:---:|
| `pm2-logrotate` | **ONLINE** | 15968m | 0 | 52.0MB | 0.7% |
| `promoradar-ssr` | **ONLINE** | 647m | 56 | 207.3MB | 0.6% |
| `affiliate-dashboard` | **ONLINE** | 15937m | 0 | 125.4MB | 1.3% |
| `affiliate-scheduler` | **ONLINE** | 15937m | 0 | 83.2MB | 0.9% |
| `affiliate-health-monitor` | **ONLINE** | 15937m | 0 | 44.8MB | 0.6% |
| `affiliate-telegram-bot` | **ONLINE** | 15937m | 0 | 71.2MB | 0.9% |
| `affiliate-autopilot` | **ONLINE** | 15937m | 0 | 39.9MB | 0.6% |
| `affiliate-autonomous-agent` | **ONLINE** | 15937m | 0 | 151.0MB | 0.7% |
| `affiliate-pinterest-publisher` | **ONLINE** | 1585m | 5 | 158.3MB | 0.4% |
| `affiliate-twitter-publisher` | **ONLINE** | 15937m | 0 | 131.3MB | 0.4% |
| `cj-promoradar-sync` | **ONLINE** | 49m | 6 | 126.6MB | 1.4% |
| `awin-promoradar-sync` | **STOPPED** | 34m | 0 | 0MB | 0% |
| `promoradar-catalog-sync` | **STOPPED** | 19m | 0 | 0MB | 0% |
| `admitad-auto-applier` | **STOPPED** | 4m | 0 | 0MB | 0% |

---

## 5. SQLite Content Queue Telemetry (`content_queue_v2`)
- **Queue Metrics:** `TOTAL:4024;DIRTY_MARKDOWN:0;STATUS:{'APPROVED': 72, 'CANCELLED': 43, 'DISPATCHED': 3866, 'POSTED': 43}`
- **Markdown Bold Sanity Check:** 0 raw `**` in Twitter feeds.

---

## 6. Recent Git Commits on `promoradar-portal`
```text
40d3a97 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
45c262f chore(catalog): automated daily admitad & cj catalog sync [skip ci]
6ba7a01 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
10dfbab chore(catalog): automated daily admitad & cj catalog sync [skip ci]
a7e1015 Merge branch 'promoradar-portal' of https://github.com/sov2008/affiliate into promoradar-portal
1669003 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
4dcc515 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
3edb329 chore(catalog): automated daily admitad & cj catalog sync [skip ci]
d8a108d chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
a0d39b5 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
```

---
*Note: This snapshot is continuously synced with Google Drive (`affiliate` folder: `1XFVlk8CUeiHCJZJsRAc0Shbw3z-fFw7_`) and GitHub.*
