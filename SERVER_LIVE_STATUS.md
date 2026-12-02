# PromoRadar & FlirtCheck — Production Server Live Status Snapshot
*Generated automatically by `sync_ecosystem_state.cjs` at: 2026-12-01T15:40:57.917Z*

---

## 1. High-Level System Architecture & Live Releases
- **Target Host:** DigitalOcean Droplet `178.128.199.28` (Frankfurt / Ubuntu 24.04 LTS)
- **Active Git Commit:** `201106655675080bd93f402413862c0bc64db710` (Branch: `promoradar-portal`)
- **PromoRadar Active Release:** `/var/www/promoradar.store/releases/rel_1796131788931`
- **FlirtCheck Active Release:** `/var/www/flirtcheck.site/releases/rel_1795968904594`
- **Local Working Tree:** `M CONTEXT.md
 M SERVER_LIVE_STATUS.md
 M TRAFFIC_SEO_REPORT.md
 M scripts/gsc_seo_faq_autopilot.cjs
 M scripts/promoradar_catalog_sync.cjs`

---

## 2. HTTPS Availability & Latency Matrix
| Service | Target URL | HTTP Status | Response Time | Content Size |
|---|---|:---:|:---:|:---:|
| **PromoRadar** | `https://promoradar.store/` | **200** | 477ms | 538.8 KB |
| **PromoRadar** | `https://promoradar.store/llms.txt` | **200** | 174ms | 6.8 KB |
| **FlirtCheck** | `https://flirtcheck.site/` | **200** | 433ms | 355.5 KB |
| **FlirtCheck** | `https://flirtcheck.site/llms.txt` | **200** | 232ms | 26.6 KB |

---

## 3. Server Resource Telemetry
### RAM Allocation (`free -m`)
```text
total        used        free      shared  buff/cache   available
Mem:            3915        1389         750          46        2112        2526
Swap:           2047          21        2026
```

### Disk Usage (`df -h /`)
```text
Filesystem      Size  Used Avail Use% Mounted on
/dev/vda1        24G   16G  8.2G  65% /
```

---

## 4. PM2 Daemon Fleet Status
| Daemon Name | Status | Uptime | Restarts | Memory | CPU |
|---|:---:|:---:|:---:|:---:|:---:|
| `pm2-logrotate` | **ONLINE** | 1985m | 0 | 84.7MB | 0.7% |
| `affiliate-dashboard` | **ONLINE** | 1138m | 0 | 150.8MB | 0.4% |
| `affiliate-scheduler` | **ONLINE** | 1138m | 0 | 120.7MB | 0.3% |
| `affiliate-health-monitor` | **ONLINE** | 1138m | 0 | 83.4MB | 0.1% |
| `affiliate-telegram-bot` | **ONLINE** | 1138m | 0 | 96.5MB | 0.3% |
| `affiliate-autopilot` | **ONLINE** | 1138m | 0 | 70.8MB | 0.3% |
| `affiliate-pinterest-publisher` | **ONLINE** | 31m | 14 | 269.3MB | 0.4% |
| `affiliate-twitter-publisher` | **ONLINE** | 1138m | 0 | 138.3MB | 0.1% |
| `affiliate-support-monitor` | **STOPPED** | 37740m | 0 | 0MB | 0% |
| `affiliate-admitad-daemon` | **STOPPED** | 37740m | 0 | 0MB | 0% |
| `affiliate-autonomous-agent` | **ONLINE** | 1138m | 0 | 134.8MB | 0.3% |
| `affiliate-reddit-scout` | **STOPPED** | 56689m | 20 | 0MB | 0% |
| `affiliate-fleet-commander` | **STOPPED** | 37740m | 0 | 0MB | 0% |
| `cj-promoradar-sync` | **STOPPED** | 37740m | 0 | 0MB | 0% |
| `promoradar-reporter-daemon` | **ERRORED** | 1138m | 994954 | 0MB | 0% |
| `affiliate-gemini-bridge` | **ONLINE** | 1138m | 0 | 68.0MB | 0.3% |

---

## 5. SQLite Content Queue Telemetry (`content_queue_v2`)
- **Queue Metrics:** `TOTAL:3852;DIRTY_MARKDOWN:0;STATUS:{'APPROVED': 89, 'CANCELLED': 43, 'DISPATCHED': 3677, 'POSTED': 43}`
- **Markdown Bold Sanity Check:** 0 raw `**` in Twitter feeds.

---

## 6. Recent Git Commits on `promoradar-portal`
```text
2011066 seo(ctr): optimize meta description for top-2 GSC Tinder shadowban post
ad07e52 feat(seo): add automated 20-filter GSC regex SEO opportunity harvester
d9c7937 seo(faq): inject high-impression GSC question FAQs into FlirtCheck posts and PromoRadar stores
14530a5 fix(awin): update publisher ID 3148787 and my-programmes URL in awin_auto_applier.cjs
036746c feat(automation): add Awin Playwright auto-applier for invitations and new programmes
941da1b feat(catalog): add Tornado Watches (Awin) and Sharaf DG UAE National Day Sale (CJ)
06f3588 Merge branch 'promoradar-portal' of https://github.com/sov2008/affiliate into promoradar-portal
d0d7623 chore: update admitad sync state
4b4843f fix(catalog): restore 3516 active coupons across 3168 stores
1ab1c25 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
```

---
*Note: This snapshot is continuously synced with Google Drive (`affiliate` folder: `1XFVlk8CUeiHCJZJsRAc0Shbw3z-fFw7_`) and GitHub.*
