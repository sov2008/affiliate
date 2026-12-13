# PromoRadar & FlirtCheck — Production Server Live Status Snapshot
*Generated automatically by `sync_ecosystem_state.cjs` at: 2026-12-13T04:19:53.209Z*

---

## 1. High-Level System Architecture & Live Releases
- **Target Host:** DigitalOcean Droplet `178.128.199.28` (Frankfurt / Ubuntu 24.04 LTS)
- **Active Git Commit:** `3edb32953eef0cc74d35899f2a12222172cc2835` (Branch: `promoradar-portal`)
- **PromoRadar Active Release:** `none`
- **FlirtCheck Active Release:** `/var/www/flirtcheck.site/releases/rel_1797135367324`
- **Local Working Tree:** `M artifacts_admitad/promoradar_sync_state.json
 M deals-portal/src/data/couponsData.ts`

---

## 2. HTTPS Availability & Latency Matrix
| Service | Target URL | HTTP Status | Response Time | Content Size |
|---|---|:---:|:---:|:---:|
| **PromoRadar** | `https://promoradar.store/` | **200** | 8649ms | 716.2 KB |
| **PromoRadar** | `https://promoradar.store/llms.txt` | **200** | 500ms | 7.0 KB |
| **FlirtCheck** | `https://flirtcheck.site/` | **200** | 1275ms | 398.2 KB |
| **FlirtCheck** | `https://flirtcheck.site/llms.txt` | **200** | 676ms | 30.5 KB |

---

## 3. Server Resource Telemetry
### RAM Allocation (`free -m`)
```text
total        used        free      shared  buff/cache   available
Mem:           11960        7266        4667          42         400        4693
Swap:              0           0           0
```

### Disk Usage (`df -h /`)
```text
Filesystem      Size  Used Avail Use% Mounted on
/dev/sda1        96G   13G   84G  13% /
```

---

## 4. PM2 Daemon Fleet Status
| Daemon Name | Status | Uptime | Restarts | Memory | CPU |
|---|:---:|:---:|:---:|:---:|:---:|
| `pm2-logrotate` | **ONLINE** | 13959m | 0 | 50.9MB | 3.9% |
| `promoradar-ssr` | **ONLINE** | 371m | 52 | 152.6MB | 10.4% |
| `affiliate-dashboard` | **ONLINE** | 13927m | 0 | 107.3MB | 0.7% |
| `affiliate-scheduler` | **ONLINE** | 13927m | 0 | 77.6MB | 0.4% |
| `affiliate-health-monitor` | **ONLINE** | 13927m | 0 | 39.1MB | 1.4% |
| `affiliate-telegram-bot` | **ONLINE** | 13927m | 0 | 71.0MB | 0.7% |
| `affiliate-autopilot` | **ONLINE** | 13927m | 0 | 30.1MB | 0.4% |
| `affiliate-autonomous-agent` | **ONLINE** | 13927m | 0 | 126.0MB | 0.7% |
| `affiliate-pinterest-publisher` | **ONLINE** | 5945m | 4 | 163.7MB | 5.7% |
| `affiliate-twitter-publisher` | **ONLINE** | 13927m | 0 | 129.4MB | 0.4% |

---

## 5. SQLite Content Queue Telemetry (`content_queue_v2`)
- **Queue Metrics:** `TOTAL:4006;DIRTY_MARKDOWN:0;STATUS:{'APPROVED': 74, 'CANCELLED': 43, 'DISPATCHED': 3846, 'POSTED': 43}`
- **Markdown Bold Sanity Check:** 0 raw `**` in Twitter feeds.

---

## 6. Recent Git Commits on `promoradar-portal`
```text
3edb329 chore(catalog): automated daily admitad & cj catalog sync [skip ci]
d8a108d chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
a0d39b5 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
45e7c77 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
e470de6 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
b83ad91 chore(catalog): automated daily admitad & cj catalog sync [skip ci]
b810a80 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
37faa7a perf(ai-worker): increase batch application limit to 50 per network
f0ee337 perf(ai-worker): increase batch application limit from 5 to 15 per network
3f5ac90 chore(catalog): automated daily admitad & cj catalog sync [skip ci]
```

---
*Note: This snapshot is continuously synced with Google Drive (`affiliate` folder: `1XFVlk8CUeiHCJZJsRAc0Shbw3z-fFw7_`) and GitHub.*
