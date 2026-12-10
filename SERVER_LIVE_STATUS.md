# PromoRadar & FlirtCheck — Production Server Live Status Snapshot
*Generated automatically by `sync_ecosystem_state.cjs` at: 2026-12-10T22:27:22.676Z*

---

## 1. High-Level System Architecture & Live Releases
- **Target Host:** DigitalOcean Droplet `178.128.199.28` (Frankfurt / Ubuntu 24.04 LTS)
- **Active Git Commit:** `37faa7af4ad884bc75b4b312877d015cc623a49b` (Branch: `promoradar-portal`)
- **PromoRadar Active Release:** `none`
- **FlirtCheck Active Release:** `/var/www/flirtcheck.site/releases/rel_1796892498499`
- **Local Working Tree:** `M artifacts_admitad/promoradar_sync_state.json
 M deals-portal/src/data/couponsData.ts`

---

## 2. HTTPS Availability & Latency Matrix
| Service | Target URL | HTTP Status | Response Time | Content Size |
|---|---|:---:|:---:|:---:|
| **PromoRadar** | `https://promoradar.store/` | **200** | 9554ms | 716.3 KB |
| **PromoRadar** | `https://promoradar.store/llms.txt` | **200** | 374ms | 7.0 KB |
| **FlirtCheck** | `https://flirtcheck.site/` | **200** | 858ms | 388.5 KB |
| **FlirtCheck** | `https://flirtcheck.site/llms.txt` | **200** | 542ms | 29.4 KB |

---

## 3. Server Resource Telemetry
### RAM Allocation (`free -m`)
```text
total        used        free      shared  buff/cache   available
Mem:           11960        3032        8453          42         839        8928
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
| `pm2-logrotate` | **ONLINE** | 10726m | 0 | 83.4MB | 0.2% |
| `promoradar-ssr` | **ONLINE** | 598m | 46 | 177.9MB | 11.5% |
| `affiliate-dashboard` | **ONLINE** | 10695m | 0 | 157.7MB | 0.4% |
| `affiliate-scheduler` | **ONLINE** | 10695m | 0 | 122.7MB | 0.4% |
| `affiliate-health-monitor` | **ONLINE** | 10695m | 0 | 85.2MB | 0.2% |
| `affiliate-telegram-bot` | **ONLINE** | 10695m | 0 | 101.2MB | 0.3% |
| `affiliate-autopilot` | **ONLINE** | 10695m | 0 | 73.1MB | 0.2% |
| `affiliate-autonomous-agent` | **ONLINE** | 10695m | 0 | 174.1MB | 0.2% |
| `affiliate-pinterest-publisher` | **ONLINE** | 2712m | 4 | 196.8MB | 0.1% |
| `affiliate-twitter-publisher` | **ONLINE** | 10695m | 0 | 155.9MB | 0.2% |

---

## 5. SQLite Content Queue Telemetry (`content_queue_v2`)
- **Queue Metrics:** `TOTAL:3980;DIRTY_MARKDOWN:0;STATUS:{'APPROVED': 77, 'CANCELLED': 43, 'DISPATCHED': 3817, 'POSTED': 43}`
- **Markdown Bold Sanity Check:** 0 raw `**` in Twitter feeds.

---

## 6. Recent Git Commits on `promoradar-portal`
```text
37faa7a perf(ai-worker): increase batch application limit to 50 per network
f0ee337 perf(ai-worker): increase batch application limit from 5 to 15 per network
3f5ac90 chore(catalog): automated daily admitad & cj catalog sync [skip ci]
00556de feat(ai-worker): execute real Join/Apply clicks and modal confirmations in nim_adaptive_cpa_worker.cjs
5ce78c2 chore(catalog): automated daily admitad & cj catalog sync [skip ci]
b0962d1 fix(validator): treat coupon without code as deal instead of rejecting
aeb6c99 fix(catalog): default missing expiryDate to 2026-12-31 evergreen
bcf73a7 fix(catalog): allow valid active network deals without rigid description/discount regex rejection
b18453b feat(sessions): persist sliding session cookies every 30m in nim_adaptive_cpa_worker.cjs
5c746ef feat(cj): add automatic Auth0 session refresh in nim_adaptive_cpa_worker.cjs
```

---
*Note: This snapshot is continuously synced with Google Drive (`affiliate` folder: `1XFVlk8CUeiHCJZJsRAc0Shbw3z-fFw7_`) and GitHub.*
