# PromoRadar & FlirtCheck — Production Server Live Status Snapshot
*Generated automatically by `sync_ecosystem_state.cjs` at: 2026-12-10T02:54:38.861Z*

---

## 1. High-Level System Architecture & Live Releases
- **Target Host:** DigitalOcean Droplet `178.128.199.28` (Frankfurt / Ubuntu 24.04 LTS)
- **Active Git Commit:** `7c8cb12efbcfad8b6164733eb9ca14f90353dd1a` (Branch: `promoradar-portal`)
- **PromoRadar Active Release:** `none`
- **FlirtCheck Active Release:** `/var/www/flirtcheck.site/releases/rel_1796838530539`
- **Local Working Tree:** `M artifacts_admitad/promoradar_sync_state.json
 M deals-portal/src/data/couponsData.ts`

---

## 2. HTTPS Availability & Latency Matrix
| Service | Target URL | HTTP Status | Response Time | Content Size |
|---|---|:---:|:---:|:---:|
| **PromoRadar** | `https://promoradar.store/` | **200** | 8220ms | 716.8 KB |
| **PromoRadar** | `https://promoradar.store/llms.txt` | **200** | 470ms | 7.0 KB |
| **FlirtCheck** | `https://flirtcheck.site/` | **200** | 1049ms | 385.5 KB |
| **FlirtCheck** | `https://flirtcheck.site/llms.txt` | **200** | 648ms | 29.1 KB |

---

## 3. Server Resource Telemetry
### RAM Allocation (`free -m`)
```text
total        used        free      shared  buff/cache   available
Mem:           11960        2105        9372          41         846        9854
Swap:              0           0           0
```

### Disk Usage (`df -h /`)
```text
Filesystem      Size  Used Avail Use% Mounted on
/dev/sda1        96G   11G   86G  11% /
```

---

## 4. PM2 Daemon Fleet Status
| Daemon Name | Status | Uptime | Restarts | Memory | CPU |
|---|:---:|:---:|:---:|:---:|:---:|
| `pm2-logrotate` | **ONLINE** | 9553m | 0 | 83.1MB | 0.5% |
| `promoradar-ssr` | **ONLINE** | 233m | 42 | 187.2MB | 0.2% |
| `affiliate-dashboard` | **ONLINE** | 9522m | 0 | 157.6MB | 0.2% |
| `affiliate-scheduler` | **ONLINE** | 9522m | 0 | 122.7MB | 0.2% |
| `affiliate-health-monitor` | **ONLINE** | 9522m | 0 | 85.2MB | 0.2% |
| `affiliate-telegram-bot` | **ONLINE** | 9522m | 0 | 101.2MB | 0.2% |
| `affiliate-autopilot` | **ONLINE** | 9522m | 0 | 73.5MB | 0% |
| `affiliate-autonomous-agent` | **ONLINE** | 9522m | 0 | 166.2MB | 0.5% |
| `affiliate-pinterest-publisher` | **ONLINE** | 1540m | 4 | 190.7MB | 0.2% |
| `affiliate-twitter-publisher` | **ONLINE** | 9522m | 0 | 154.9MB | 0.2% |

---

## 5. SQLite Content Queue Telemetry (`content_queue_v2`)
- **Queue Metrics:** `TOTAL:3966;DIRTY_MARKDOWN:0;STATUS:{'APPROVED': 77, 'CANCELLED': 43, 'DISPATCHED': 3803, 'POSTED': 43}`
- **Markdown Bold Sanity Check:** 0 raw `**` in Twitter feeds.

---

## 6. Recent Git Commits on `promoradar-portal`
```text
7c8cb12 chore(catalog): automated daily admitad & cj catalog sync [skip ci]
1e02f88 fix(ui): make Stores mega-dropdown responsive with max-h-[75vh] and internal scroll
cef7e94 feat(blog): add autonomous NVIDIA NIM SEO blog autopublisher and publish first article
ba5b9a7 feat(ui): expand Header megaCategories to 17 live CPA categories
3801817 feat(ui): show clean borderless brand logos in Header mega menu
4bc87b3 fix(ui): use storesCount variable in Header.astro
985d587 fix(ui): replace hardcoded 830+ store count with dynamic count and remove missing PIA link in Header
131904d feat(seo): 301 redirect unknown store 404s to /stores/ and add internal /compare/ + /alternatives/ hub links
1262077 chore(catalog): automated daily admitad & cj catalog sync [skip ci]
46ee743 fix(ci): add timeout-minutes: 15 and concurrency cancel-in-progress
```

---
*Note: This snapshot is continuously synced with Google Drive (`affiliate` folder: `1XFVlk8CUeiHCJZJsRAc0Shbw3z-fFw7_`) and GitHub.*
