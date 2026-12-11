# PromoRadar & FlirtCheck — Production Server Live Status Snapshot
*Generated automatically by `sync_ecosystem_state.cjs` at: 2026-12-11T05:44:26.124Z*

---

## 1. High-Level System Architecture & Live Releases
- **Target Host:** DigitalOcean Droplet `178.128.199.28` (Frankfurt / Ubuntu 24.04 LTS)
- **Active Git Commit:** `b83ad91380eb4dc9cfa69626f0116e6e1fb8005c` (Branch: `promoradar-portal`)
- **PromoRadar Active Release:** `N/A`
- **FlirtCheck Active Release:** `N/A`
- **Local Working Tree:** `?? blog/public/images/posts/ghost-banning-and-feed-throttling-forensic-analysis-of-shadowban--8766.webp
?? blog/src/content/posts/ghost-banning-and-feed-throttling-forensic-analysis-of-shadowban--8766.md`

---

## 2. HTTPS Availability & Latency Matrix
| Service | Target URL | HTTP Status | Response Time | Content Size |
|---|---|:---:|:---:|:---:|
| **PromoRadar** | `https://promoradar.store/` | **200** | 3340ms | 716.3 KB |
| **PromoRadar** | `https://promoradar.store/llms.txt` | **200** | 491ms | 7.0 KB |
| **FlirtCheck** | `https://flirtcheck.site/` | **200** | 1158ms | 388.5 KB |
| **FlirtCheck** | `https://flirtcheck.site/llms.txt` | **200** | 682ms | 29.4 KB |

---

## 3. Server Resource Telemetry
### RAM Allocation (`free -m`)
```text
N/A
```

### Disk Usage (`df -h /`)
```text
N/A
```

---

## 4. PM2 Daemon Fleet Status
| Daemon Name | Status | Uptime | Restarts | Memory | CPU |
|---|:---:|:---:|:---:|:---:|:---:|
| No PM2 data available | - | - | - | - | - |

---

## 5. SQLite Content Queue Telemetry (`content_queue_v2`)
- **Queue Metrics:** `N/A`
- **Markdown Bold Sanity Check:** 0 raw `**` in Twitter feeds.

---

## 6. Recent Git Commits on `promoradar-portal`
```text
b83ad91 chore(catalog): automated daily admitad & cj catalog sync [skip ci]
b810a80 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
37faa7a perf(ai-worker): increase batch application limit to 50 per network
f0ee337 perf(ai-worker): increase batch application limit from 5 to 15 per network
3f5ac90 chore(catalog): automated daily admitad & cj catalog sync [skip ci]
00556de feat(ai-worker): execute real Join/Apply clicks and modal confirmations in nim_adaptive_cpa_worker.cjs
5ce78c2 chore(catalog): automated daily admitad & cj catalog sync [skip ci]
b0962d1 fix(validator): treat coupon without code as deal instead of rejecting
aeb6c99 fix(catalog): default missing expiryDate to 2026-12-31 evergreen
bcf73a7 fix(catalog): allow valid active network deals without rigid description/discount regex rejection
```

---
*Note: This snapshot is continuously synced with Google Drive (`affiliate` folder: `1XFVlk8CUeiHCJZJsRAc0Shbw3z-fFw7_`) and GitHub.*
