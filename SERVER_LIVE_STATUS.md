# PromoRadar & FlirtCheck — Production Server Live Status Snapshot
*Generated automatically by `sync_ecosystem_state.cjs` at: 2026-12-23T13:32:42.049Z*

---

## 1. High-Level System Architecture & Live Releases
- **Target Host:** DigitalOcean Droplet `77.216.184.165` (Frankfurt / Ubuntu 24.04 LTS)
- **Active Git Commit:** `7fe2f47b5a8588da489da770480c4aaeb0498fbc` (Branch: `promoradar-portal`)
- **PromoRadar Active Release:** `none`
- **FlirtCheck Active Release:** `/var/www/flirtcheck.site/releases/rel_1798024923255`
- **Local Working Tree:** `M deals-portal/src/data/couponsData.ts`

---

## 2. HTTPS Availability & Latency Matrix
| Service | Target URL | HTTP Status | Response Time | Content Size |
|---|---|:---:|:---:|:---:|
| **PromoRadar** | `https://promoradar.store/` | **200** | 795ms | 528.2 KB |
| **PromoRadar** | `https://promoradar.store/llms.txt` | **200** | 513ms | 6.9 KB |
| **FlirtCheck** | `https://flirtcheck.site/` | **200** | 1268ms | 467.2 KB |
| **FlirtCheck** | `https://flirtcheck.site/llms.txt` | **200** | 671ms | 38.2 KB |

---

## 3. Server Resource Telemetry
### RAM Allocation (`free -m`)
```text
total        used        free      shared  buff/cache   available
Mem:           11960        9553        1905          13         966        2407
Swap:           2047         599        1448
```

### Disk Usage (`df -h /`)
```text
Filesystem      Size  Used Avail Use% Mounted on
/dev/sda1        96G   23G   74G  24% /
```

---

## 4. PM2 Daemon Fleet Status
| Daemon Name | Status | Uptime | Restarts | Memory | CPU |
|---|:---:|:---:|:---:|:---:|:---:|
| `pm2-logrotate` | **ONLINE** | 10570m | 0 | 75.5MB | 0.4% |
| `affiliate-scheduler` | **ONLINE** | 2698m | 23 | 86.9MB | 0.4% |
| `affiliate-health-monitor` | **ONLINE** | 10570m | 0 | 71.3MB | 0.3% |
| `affiliate-telegram-bot` | **ONLINE** | 10570m | 0 | 88.9MB | 0.8% |
| `cpa-keepalive` | **ONLINE** | 10569m | 0 | 135.8MB | 0.3% |
| `blog-syndication` | **ONLINE** | 0m | 62568 | 64.6MB | 0% |
| `cj-promoradar-sync` | **ONLINE** | 10569m | 0 | 62.0MB | 0.5% |
| `admitad-auto-applier` | **STOPPED** | 33m | 0 | 0MB | 0% |
| `awin-auto-applier` | **STOPPED** | 33m | 0 | 0MB | 0% |
| `awin-promoradar-sync` | **STOPPED** | 33m | 1 | 0MB | 0% |
| `promoradar-ssr` | **ONLINE** | 136m | 138 | 204.5MB | 0.7% |
| `promoradar-blog-daily` | **ONLINE** | 393m | 11 | 67.6MB | 0.3% |
| `promoradar-blog-weekly` | **STOPPED** | 3213m | 11 | 0MB | 0% |
| `promoradar-blog-monthly` | **STOPPED** | 3862m | 11 | 0MB | 0% |
| `promoradar-blog-guide` | **STOPPED** | 213m | 0 | 0MB | 0% |
| `promoradar-link-audit` | **ONLINE** | 603m | 2 | 57.4MB | 0.4% |

---

## 5. SQLite Content Queue Telemetry (`content_queue_v2`)
- **Queue Metrics:** `TOTAL:4041;DIRTY_MARKDOWN:0;STATUS:{'APPROVED': 30, 'CANCELLED': 43, 'DISPATCHED': 3886, 'POSTED': 43, 'REJECTED': 31, 'pending': 8}`
- **Markdown Bold Sanity Check:** 0 raw `**` in Twitter feeds.

---

## 6. Recent Git Commits on `promoradar-portal`
```text
7fe2f47b feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
985b4511 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
aee86841 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
6207a3f8 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
a0df8443 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
cae810a9 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
104ad90e feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
88f44e69 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
caa5b3c9 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
88023338 fix(logos,sync): skip missing local PNG 404s via manifest and narrow RU terms check
```

---
*Note: This snapshot is continuously synced with Google Drive (`affiliate` folder: `1XFVlk8CUeiHCJZJsRAc0Shbw3z-fFw7_`) and GitHub.*
