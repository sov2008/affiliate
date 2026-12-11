# PromoRadar & FlirtCheck — Production Server Live Status Snapshot
*Generated automatically by `sync_ecosystem_state.cjs` at: 2026-12-11T14:52:59.405Z*

---

## 1. High-Level System Architecture & Live Releases
- **Target Host:** DigitalOcean Droplet `178.128.199.28` (Frankfurt / Ubuntu 24.04 LTS)
- **Active Git Commit:** `e470de62af576b9394457633361b443f2770a38e` (Branch: `promoradar-portal`)
- **PromoRadar Active Release:** `none`
- **FlirtCheck Active Release:** `/var/www/flirtcheck.site/releases/rel_1796967842744`
- **Local Working Tree:** `M artifacts_admitad/promoradar_sync_state.json
 M deals-portal/src/data/couponsData.ts`

---

## 2. HTTPS Availability & Latency Matrix
| Service | Target URL | HTTP Status | Response Time | Content Size |
|---|---|:---:|:---:|:---:|
| **PromoRadar** | `https://promoradar.store/` | **200** | 8519ms | 716.3 KB |
| **PromoRadar** | `https://promoradar.store/llms.txt` | **200** | 308ms | 7.0 KB |
| **FlirtCheck** | `https://flirtcheck.site/` | **200** | 704ms | 391.7 KB |
| **FlirtCheck** | `https://flirtcheck.site/llms.txt` | **200** | 428ms | 29.8 KB |

---

## 3. Server Resource Telemetry
### RAM Allocation (`free -m`)
```text
total        used        free      shared  buff/cache   available
Mem:           11960        3929        7703          42         842        8031
Swap:              0           0           0
```

### Disk Usage (`df -h /`)
```text
Filesystem      Size  Used Avail Use% Mounted on
/dev/sda1        96G   11G   86G  12% /
```

---

## 4. PM2 Daemon Fleet Status
| Daemon Name | Status | Uptime | Restarts | Memory | CPU |
|---|:---:|:---:|:---:|:---:|:---:|
| `pm2-logrotate` | **ONLINE** | 11712m | 0 | 80.4MB | 0.3% |
| `promoradar-ssr` | **ONLINE** | 554m | 48 | 212.2MB | 10.3% |
| `affiliate-dashboard` | **ONLINE** | 11681m | 0 | 154.0MB | 0.3% |
| `affiliate-scheduler` | **ONLINE** | 11681m | 0 | 119.7MB | 0.3% |
| `affiliate-health-monitor` | **ONLINE** | 11681m | 0 | 80.7MB | 0.2% |
| `affiliate-telegram-bot` | **ONLINE** | 11681m | 0 | 96.5MB | 0.4% |
| `affiliate-autopilot` | **ONLINE** | 11681m | 0 | 70.1MB | 0.2% |
| `affiliate-autonomous-agent` | **ONLINE** | 11681m | 0 | 152.4MB | 0.2% |
| `affiliate-pinterest-publisher` | **ONLINE** | 3698m | 4 | 188.5MB | 0.2% |
| `affiliate-twitter-publisher` | **ONLINE** | 11681m | 0 | 154.8MB | 0.2% |

---

## 5. SQLite Content Queue Telemetry (`content_queue_v2`)
- **Queue Metrics:** `TOTAL:3984;DIRTY_MARKDOWN:0;STATUS:{'APPROVED': 74, 'CANCELLED': 43, 'DISPATCHED': 3824, 'POSTED': 43}`
- **Markdown Bold Sanity Check:** 0 raw `**` in Twitter feeds.

---

## 6. Recent Git Commits on `promoradar-portal`
```text
e470de6 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
b83ad91 chore(catalog): automated daily admitad & cj catalog sync [skip ci]
b810a80 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
37faa7a perf(ai-worker): increase batch application limit to 50 per network
f0ee337 perf(ai-worker): increase batch application limit from 5 to 15 per network
3f5ac90 chore(catalog): automated daily admitad & cj catalog sync [skip ci]
00556de feat(ai-worker): execute real Join/Apply clicks and modal confirmations in nim_adaptive_cpa_worker.cjs
5ce78c2 chore(catalog): automated daily admitad & cj catalog sync [skip ci]
b0962d1 fix(validator): treat coupon without code as deal instead of rejecting
aeb6c99 fix(catalog): default missing expiryDate to 2026-12-31 evergreen
```

---
*Note: This snapshot is continuously synced with Google Drive (`affiliate` folder: `1XFVlk8CUeiHCJZJsRAc0Shbw3z-fFw7_`) and GitHub.*
