# PromoRadar & FlirtCheck — Production Server Live Status Snapshot
*Generated automatically by `sync_ecosystem_state.cjs` at: 2026-12-13T21:20:24.544Z*

---

## 1. High-Level System Architecture & Live Releases
- **Target Host:** DigitalOcean Droplet `178.128.199.28` (Frankfurt / Ubuntu 24.04 LTS)
- **Active Git Commit:** `10dfbab320afc387a4c14c49a78ce8aa14e222ec` (Branch: `promoradar-portal`)
- **PromoRadar Active Release:** `none`
- **FlirtCheck Active Release:** `/var/www/flirtcheck.site/releases/rel_1797135367324`
- **Local Working Tree:** `M artifacts_admitad/promoradar_sync_state.json
 M deals-portal/src/data/couponsData.ts`

---

## 2. HTTPS Availability & Latency Matrix
| Service | Target URL | HTTP Status | Response Time | Content Size |
|---|---|:---:|:---:|:---:|
| **PromoRadar** | `https://promoradar.store/` | **200** | 7048ms | 716.2 KB |
| **PromoRadar** | `https://promoradar.store/llms.txt` | **200** | 463ms | 7.0 KB |
| **FlirtCheck** | `https://flirtcheck.site/` | **200** | 1110ms | 398.2 KB |
| **FlirtCheck** | `https://flirtcheck.site/llms.txt` | **200** | 651ms | 30.5 KB |

---

## 3. Server Resource Telemetry
### RAM Allocation (`free -m`)
```text
total        used        free      shared  buff/cache   available
Mem:           11960        7060        4908          42         330        4899
Swap:              0           0           0
```

### Disk Usage (`df -h /`)
```text
Filesystem      Size  Used Avail Use% Mounted on
/dev/sda1        96G   13G   84G  14% /
```

---

## 4. PM2 Daemon Fleet Status
| Daemon Name | Status | Uptime | Restarts | Memory | CPU |
|---|:---:|:---:|:---:|:---:|:---:|
| `pm2-logrotate` | **ONLINE** | 14979m | 0 | 48.3MB | 0.5% |
| `promoradar-ssr` | **ONLINE** | 773m | 54 | 179.7MB | 9% |
| `affiliate-dashboard` | **ONLINE** | 14948m | 0 | 125.1MB | 0.4% |
| `affiliate-scheduler` | **ONLINE** | 14948m | 0 | 74.9MB | 0.2% |
| `affiliate-health-monitor` | **ONLINE** | 14948m | 0 | 36.3MB | 0.5% |
| `affiliate-telegram-bot` | **ONLINE** | 14948m | 0 | 70.2MB | 0.6% |
| `affiliate-autopilot` | **ONLINE** | 14948m | 0 | 39.0MB | 0.3% |
| `affiliate-autonomous-agent` | **ONLINE** | 14948m | 0 | 147.6MB | 0.3% |
| `affiliate-pinterest-publisher` | **ONLINE** | 596m | 5 | 141.0MB | 0.3% |
| `affiliate-twitter-publisher` | **ONLINE** | 14948m | 0 | 130.3MB | 0.4% |

---

## 5. SQLite Content Queue Telemetry (`content_queue_v2`)
- **Queue Metrics:** `TOTAL:4016;DIRTY_MARKDOWN:0;STATUS:{'APPROVED': 73, 'CANCELLED': 43, 'DISPATCHED': 3857, 'POSTED': 43}`
- **Markdown Bold Sanity Check:** 0 raw `**` in Twitter feeds.

---

## 6. Recent Git Commits on `promoradar-portal`
```text
10dfbab chore(catalog): automated daily admitad & cj catalog sync [skip ci]
a7e1015 Merge branch 'promoradar-portal' of https://github.com/sov2008/affiliate into promoradar-portal
1669003 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
4dcc515 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
3edb329 chore(catalog): automated daily admitad & cj catalog sync [skip ci]
d8a108d chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
a0d39b5 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
45e7c77 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
e470de6 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
b83ad91 chore(catalog): automated daily admitad & cj catalog sync [skip ci]
```

---
*Note: This snapshot is continuously synced with Google Drive (`affiliate` folder: `1XFVlk8CUeiHCJZJsRAc0Shbw3z-fFw7_`) and GitHub.*
