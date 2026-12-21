# PromoRadar & FlirtCheck — Production Server Live Status Snapshot
*Generated automatically by `sync_ecosystem_state.cjs` at: 2026-12-21T14:52:46.859Z*

---

## 1. High-Level System Architecture & Live Releases
- **Target Host:** DigitalOcean Droplet `77.216.184.165` (Frankfurt / Ubuntu 24.04 LTS)
- **Active Git Commit:** `b5d9d2fbc5416c14f42b777bc1a7fa47bc439a15` (Branch: `promoradar-portal`)
- **PromoRadar Active Release:** `none`
- **FlirtCheck Active Release:** `/var/www/flirtcheck.site/releases/rel_1797853278112`
- **Local Working Tree:** `M deals-portal/src/data/couponsData.ts`

---

## 2. HTTPS Availability & Latency Matrix
| Service | Target URL | HTTP Status | Response Time | Content Size |
|---|---|:---:|:---:|:---:|
| **PromoRadar** | `https://promoradar.store/` | **200** | 7100ms | 528.2 KB |
| **PromoRadar** | `https://promoradar.store/llms.txt` | **200** | 424ms | 6.9 KB |
| **FlirtCheck** | `https://flirtcheck.site/` | **200** | 820ms | 451.6 KB |
| **FlirtCheck** | `https://flirtcheck.site/llms.txt` | **200** | 459ms | 36.2 KB |

---

## 3. Server Resource Telemetry
### RAM Allocation (`free -m`)
```text
total        used        free      shared  buff/cache   available
Mem:           11960        7153        3652          48        1540        4806
Swap:           2047           0        2047
```

### Disk Usage (`df -h /`)
```text
Filesystem      Size  Used Avail Use% Mounted on
/dev/sda1        96G   21G   76G  22% /
```

---

## 4. PM2 Daemon Fleet Status
| Daemon Name | Status | Uptime | Restarts | Memory | CPU |
|---|:---:|:---:|:---:|:---:|:---:|
| `pm2-logrotate` | **ONLINE** | 7770m | 0 | 82.5MB | 0.4% |
| `affiliate-scheduler` | **ONLINE** | 2m | 17 | 104.2MB | 0.3% |
| `affiliate-health-monitor` | **ONLINE** | 7770m | 0 | 84.0MB | 0.2% |
| `affiliate-telegram-bot` | **ONLINE** | 7770m | 0 | 99.5MB | 0.4% |
| `cpa-keepalive` | **ONLINE** | 7769m | 0 | 192.5MB | 0.3% |
| `blog-syndication` | **ONLINE** | 0m | 9820 | 64.7MB | 0% |
| `cj-promoradar-sync` | **ONLINE** | 7769m | 0 | 70.8MB | 0.4% |
| `admitad-auto-applier` | **STOPPED** | 53m | 0 | 0MB | 0% |
| `awin-auto-applier` | **STOPPED** | 53m | 0 | 0MB | 0% |
| `awin-promoradar-sync` | **STOPPED** | 113m | 0 | 0MB | 0% |
| `promoradar-ssr` | **ONLINE** | 2m | 121 | 256.0MB | 41.6% |
| `promoradar-blog-daily` | **STOPPED** | 473m | 11 | 0MB | 0% |
| `promoradar-blog-weekly` | **STOPPED** | 413m | 11 | 0MB | 0% |
| `promoradar-blog-monthly` | **STOPPED** | 1062m | 11 | 0MB | 0% |
| `promoradar-blog-guide` | **STOPPED** | 1062m | 0 | 0MB | 0% |
| `promoradar-link-audit` | **STOPPED** | 683m | 1 | 0MB | 0% |

---

## 5. SQLite Content Queue Telemetry (`content_queue_v2`)
- **Queue Metrics:** `TOTAL:4040;DIRTY_MARKDOWN:0;STATUS:{'APPROVED': 30, 'CANCELLED': 43, 'DISPATCHED': 3886, 'POSTED': 43, 'REJECTED': 31, 'pending': 7}`
- **Markdown Bold Sanity Check:** 0 raw `**` in Twitter feeds.

---

## 6. Recent Git Commits on `promoradar-portal`
```text
b5d9d2fb fix(ui): update pagination counter live during reveal-all and guard against category race
9f0d24fc feat: create deals portal home page and candidate dataset script
71dc9de4 fix(ui): force deal cards visible instead of opacity-0 animFadeIn
147ed32e chore(catalog): strip stale Factory-Direct template copy
bbd3788f fix(nginx): quote regex quantifier so nginx -t passes on deploy
9349c5ca fix(sync): block RU/BY/KZ markers in promo codes and terms
ed601e92 fix(nginx): let /api/deals-chunks and /api/category-chunks proxy to SSR
685de2d6 fix(ui): remove 4-card truncation and add client UTC holiday toggle
b3cb1162 feat: add deals portal index page and animation styles
aa0002f5 feat(ui): add hover favorite icon, 4-column row guard, and holiday theme
```

---
*Note: This snapshot is continuously synced with Google Drive (`affiliate` folder: `1XFVlk8CUeiHCJZJsRAc0Shbw3z-fFw7_`) and GitHub.*
