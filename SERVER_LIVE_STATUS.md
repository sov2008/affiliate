# PromoRadar & FlirtCheck — Production Server Live Status Snapshot
*Generated automatically by `sync_ecosystem_state.cjs` at: 2026-12-12T09:24:10.951Z*

---

## 1. High-Level System Architecture & Live Releases
- **Target Host:** DigitalOcean Droplet `178.128.199.28` (Frankfurt / Ubuntu 24.04 LTS)
- **Active Git Commit:** `a0d39b5e3c2f78d3b779ed89b66e945e8e2fdc4c` (Branch: `promoradar-portal`)
- **PromoRadar Active Release:** `none`
- **FlirtCheck Active Release:** `/var/www/flirtcheck.site/releases/rel_1797054206669`
- **Local Working Tree:** `M artifacts_admitad/promoradar_sync_state.json
 M deals-portal/src/data/couponsData.ts`

---

## 2. HTTPS Availability & Latency Matrix
| Service | Target URL | HTTP Status | Response Time | Content Size |
|---|---|:---:|:---:|:---:|
| **PromoRadar** | `https://promoradar.store/` | **200** | 6843ms | 716.3 KB |
| **PromoRadar** | `https://promoradar.store/llms.txt` | **200** | 427ms | 7.0 KB |
| **FlirtCheck** | `https://flirtcheck.site/` | **200** | 968ms | 394.9 KB |
| **FlirtCheck** | `https://flirtcheck.site/llms.txt` | **200** | 591ms | 30.1 KB |

---

## 3. Server Resource Telemetry
### RAM Allocation (`free -m`)
```text
total        used        free      shared  buff/cache   available
Mem:           11960        5820        6208          42         210        6139
Swap:              0           0           0
```

### Disk Usage (`df -h /`)
```text
Filesystem      Size  Used Avail Use% Mounted on
/dev/sda1        96G   12G   85G  12% /
```

---

## 4. PM2 Daemon Fleet Status
| Daemon Name | Status | Uptime | Restarts | Memory | CPU |
|---|:---:|:---:|:---:|:---:|:---:|
| `pm2-logrotate` | **ONLINE** | 12823m | 0 | 45.0MB | 0.8% |
| `promoradar-ssr` | **ONLINE** | 1110m | 49 | 171.4MB | 45.8% |
| `affiliate-dashboard` | **ONLINE** | 12792m | 0 | 112.7MB | 0.7% |
| `affiliate-scheduler` | **ONLINE** | 12792m | 0 | 75.5MB | 0.3% |
| `affiliate-health-monitor` | **ONLINE** | 12792m | 0 | 36.9MB | 0.3% |
| `affiliate-telegram-bot` | **ONLINE** | 12792m | 0 | 61.3MB | 2.3% |
| `affiliate-autopilot` | **ONLINE** | 12792m | 0 | 29.9MB | 0.3% |
| `affiliate-autonomous-agent` | **ONLINE** | 12792m | 0 | 116.1MB | 0.3% |
| `affiliate-pinterest-publisher` | **ONLINE** | 4809m | 4 | 153.6MB | 0.5% |
| `affiliate-twitter-publisher` | **ONLINE** | 12792m | 0 | 117.9MB | 0.3% |

---

## 5. SQLite Content Queue Telemetry (`content_queue_v2`)
- **Queue Metrics:** `TOTAL:3994;DIRTY_MARKDOWN:0;STATUS:{'APPROVED': 73, 'CANCELLED': 43, 'DISPATCHED': 3835, 'POSTED': 43}`
- **Markdown Bold Sanity Check:** 0 raw `**` in Twitter feeds.

---

## 6. Recent Git Commits on `promoradar-portal`
```text
a0d39b5 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
45e7c77 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
e470de6 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
b83ad91 chore(catalog): automated daily admitad & cj catalog sync [skip ci]
b810a80 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
37faa7a perf(ai-worker): increase batch application limit to 50 per network
f0ee337 perf(ai-worker): increase batch application limit from 5 to 15 per network
3f5ac90 chore(catalog): automated daily admitad & cj catalog sync [skip ci]
00556de feat(ai-worker): execute real Join/Apply clicks and modal confirmations in nim_adaptive_cpa_worker.cjs
5ce78c2 chore(catalog): automated daily admitad & cj catalog sync [skip ci]
```

---
*Note: This snapshot is continuously synced with Google Drive (`affiliate` folder: `1XFVlk8CUeiHCJZJsRAc0Shbw3z-fFw7_`) and GitHub.*
