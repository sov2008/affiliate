# PromoRadar & FlirtCheck — Production Server Live Status Snapshot
*Generated automatically by `sync_ecosystem_state.cjs` at: 2026-12-20T04:42:35.093Z*

---

## 1. High-Level System Architecture & Live Releases
- **Target Host:** DigitalOcean Droplet `77.216.184.165` (Frankfurt / Ubuntu 24.04 LTS)
- **Active Git Commit:** `d22056f691fde2e5a05a2da8b78c156243e4b34a` (Branch: `promoradar-portal`)
- **PromoRadar Active Release:** `none`
- **FlirtCheck Active Release:** `/var/www/flirtcheck.site/releases/rel_1797720945685`
- **Local Working Tree:** `M deals-portal/src/data/couponsData.ts`

---

## 2. HTTPS Availability & Latency Matrix
| Service | Target URL | HTTP Status | Response Time | Content Size |
|---|---|:---:|:---:|:---:|
| **PromoRadar** | `https://promoradar.store/` | **200** | 8189ms | 881.9 KB |
| **PromoRadar** | `https://promoradar.store/llms.txt` | **200** | 536ms | 7.0 KB |
| **FlirtCheck** | `https://flirtcheck.site/` | **200** | 1130ms | 436.2 KB |
| **FlirtCheck** | `https://flirtcheck.site/llms.txt` | **200** | 579ms | 34.6 KB |

---

## 3. Server Resource Telemetry
### RAM Allocation (`free -m`)
```text
total        used        free      shared  buff/cache   available
Mem:           11960        5678        5266          48        1402        6281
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
| `pm2-logrotate` | **ONLINE** | 5720m | 0 | 82.4MB | 0.3% |
| `affiliate-scheduler` | **ONLINE** | 5720m | 0 | 191.7MB | 0% |
| `affiliate-health-monitor` | **ONLINE** | 5720m | 0 | 84.0MB | 0.3% |
| `affiliate-telegram-bot` | **ONLINE** | 5720m | 0 | 99.0MB | 0.5% |
| `cpa-keepalive` | **ONLINE** | 5719m | 0 | 194.1MB | 0.3% |
| `blog-syndication` | **ONLINE** | 5719m | 0 | 99.2MB | 0% |
| `cj-promoradar-sync` | **ONLINE** | 5719m | 0 | 70.8MB | 0% |
| `admitad-auto-applier` | **STOPPED** | 43m | 0 | 0MB | 0% |
| `awin-auto-applier` | **STOPPED** | 43m | 0 | 0MB | 0% |
| `awin-promoradar-sync` | **STOPPED** | 103m | 0 | 0MB | 0% |
| `promoradar-ssr` | **ONLINE** | 110m | 60 | 180.2MB | 0.3% |

---

## 5. SQLite Content Queue Telemetry (`content_queue_v2`)
- **Queue Metrics:** `TOTAL:4033;DIRTY_MARKDOWN:0;STATUS:{'APPROVED': 61, 'CANCELLED': 43, 'DISPATCHED': 3886, 'POSTED': 43}`
- **Markdown Bold Sanity Check:** 0 raw `**` in Twitter feeds.

---

## 6. Recent Git Commits on `promoradar-portal`
```text
d22056f feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
19b01dd chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
6ae061b Merge branch 'promoradar-portal' of https://github.com/sov2008/affiliate into promoradar-portal
5ca66f6 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
d0c2de1 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
fe59124 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
2a4caf8 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
2d04b78 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
aa0629a chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
75d58f0 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
```

---
*Note: This snapshot is continuously synced with Google Drive (`affiliate` folder: `1XFVlk8CUeiHCJZJsRAc0Shbw3z-fFw7_`) and GitHub.*
