# PromoRadar & FlirtCheck — Production Server Live Status Snapshot
*Generated automatically by `sync_ecosystem_state.cjs` at: 2026-12-16T21:04:40.907Z*

---

## 1. High-Level System Architecture & Live Releases
- **Target Host:** DigitalOcean Droplet `178.128.199.28` (Frankfurt / Ubuntu 24.04 LTS)
- **Active Git Commit:** `67769ef73a7b5b9097959f05b3e3e4946c85a033` (Branch: `promoradar-portal`)
- **PromoRadar Active Release:** `none`
- **FlirtCheck Active Release:** `/var/www/flirtcheck.site/releases/rel_1797379950401`
- **Local Working Tree:** `M artifacts_admitad/promoradar_sync_state.json
 M deals-portal/src/data/couponsData.ts`

---

## 2. HTTPS Availability & Latency Matrix
| Service | Target URL | HTTP Status | Response Time | Content Size |
|---|---|:---:|:---:|:---:|
| **PromoRadar** | `https://promoradar.store/` | **200** | 9914ms | 2181.9 KB |
| **PromoRadar** | `https://promoradar.store/llms.txt` | **200** | 504ms | 6.1 KB |
| **FlirtCheck** | `https://flirtcheck.site/` | **200** | 1191ms | 407.8 KB |
| **FlirtCheck** | `https://flirtcheck.site/llms.txt` | **200** | 656ms | 31.6 KB |

---

## 3. Server Resource Telemetry
### RAM Allocation (`free -m`)
```text
total        used        free      shared  buff/cache   available
Mem:           11960        1996        8271          42        2041        9963
Swap:           2047           0        2047
```

### Disk Usage (`df -h /`)
```text
Filesystem      Size  Used Avail Use% Mounted on
/dev/sda1        96G   17G   80G  17% /
```

---

## 4. PM2 Daemon Fleet Status
| Daemon Name | Status | Uptime | Restarts | Memory | CPU |
|---|:---:|:---:|:---:|:---:|:---:|
| `pm2-logrotate` | **ONLINE** | 942m | 0 | 79.4MB | 0.6% |
| `promoradar-ssr` | **ONLINE** | 2m | 14 | 144.2MB | 7.3% |
| `affiliate-dashboard` | **ONLINE** | 942m | 0 | 217.5MB | 0.5% |
| `affiliate-scheduler` | **ONLINE** | 942m | 0 | 191.2MB | 0.3% |
| `affiliate-health-monitor` | **ONLINE** | 942m | 0 | 83.7MB | 0.3% |
| `affiliate-telegram-bot` | **ONLINE** | 942m | 0 | 98.0MB | 0.6% |
| `cpa-keepalive` | **ONLINE** | 941m | 0 | 189.2MB | 0.6% |
| `blog-syndication` | **ONLINE** | 941m | 0 | 98.3MB | 1.7% |
| `cj-promoradar-sync` | **ONLINE** | 941m | 0 | 70.5MB | 0.3% |
| `admitad-auto-applier` | **STOPPED** | 5m | 0 | 0MB | 0% |
| `awin-auto-applier` | **STOPPED** | 5m | 0 | 0MB | 0% |
| `awin-promoradar-sync` | **STOPPED** | 5m | 0 | 0MB | 0% |
| `promoradar-auto-publish` | **STOPPED** | 5m | 0 | 0MB | 0% |

---

## 5. SQLite Content Queue Telemetry (`content_queue_v2`)
- **Queue Metrics:** `TOTAL:4033;DIRTY_MARKDOWN:0;STATUS:{'APPROVED': 61, 'CANCELLED': 43, 'DISPATCHED': 3886, 'POSTED': 43}`
- **Markdown Bold Sanity Check:** 0 raw `**` in Twitter feeds.

---

## 6. Recent Git Commits on `promoradar-portal`
```text
67769ef chore(catalog): automated daily admitad & cj catalog sync [skip ci]
ae418f7 feat(cj): add session updater, keep-alive worker and tests
7ee02fc chore(catalog): automated daily admitad & cj catalog sync [skip ci]
5d11774 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
d29b096 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
2bbbb4e chore(catalog): automated daily admitad & cj catalog sync [skip ci]
50d7ff1 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
0b74d70 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
c7c74e4 chore(catalog): automated daily admitad & cj catalog sync [skip ci]
f675a07 chore: set CJ applier batch size to 25 and auto headless on Linux server
```

---
*Note: This snapshot is continuously synced with Google Drive (`affiliate` folder: `1XFVlk8CUeiHCJZJsRAc0Shbw3z-fFw7_`) and GitHub.*
