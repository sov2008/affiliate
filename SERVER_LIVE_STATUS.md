# PromoRadar & FlirtCheck — Production Server Live Status Snapshot
*Generated automatically by `sync_ecosystem_state.cjs` at: 2026-12-23T05:45:54.750Z*

---

## 1. High-Level System Architecture & Live Releases
- **Target Host:** DigitalOcean Droplet `77.216.184.165` (Frankfurt / Ubuntu 24.04 LTS)
- **Active Git Commit:** `aee868415ab37e21b34575c2def32291022a83a3` (Branch: `promoradar-portal`)
- **PromoRadar Active Release:** `none`
- **FlirtCheck Active Release:** `/var/www/flirtcheck.site/releases/rel_1797985191713`
- **Local Working Tree:** `M deals-portal/src/data/couponsData.ts`

---

## 2. HTTPS Availability & Latency Matrix
| Service | Target URL | HTTP Status | Response Time | Content Size |
|---|---|:---:|:---:|:---:|
| **PromoRadar** | `https://promoradar.store/` | **200** | 7105ms | 528.2 KB |
| **PromoRadar** | `https://promoradar.store/llms.txt` | **200** | 359ms | 6.9 KB |
| **FlirtCheck** | `https://flirtcheck.site/` | **200** | 770ms | 464.2 KB |
| **FlirtCheck** | `https://flirtcheck.site/llms.txt` | **200** | 422ms | 37.9 KB |

---

## 3. Server Resource Telemetry
### RAM Allocation (`free -m`)
```text
total        used        free      shared  buff/cache   available
Mem:           11960        9120        2293          13        1046        2839
Swap:           2047         460        1587
```

### Disk Usage (`df -h /`)
```text
Filesystem      Size  Used Avail Use% Mounted on
/dev/sda1        96G   22G   74G  23% /
```

---

## 4. PM2 Daemon Fleet Status
| Daemon Name | Status | Uptime | Restarts | Memory | CPU |
|---|:---:|:---:|:---:|:---:|:---:|
| `pm2-logrotate` | **ONLINE** | 10104m | 0 | 75.9MB | 0.5% |
| `affiliate-scheduler` | **ONLINE** | 2231m | 23 | 90.9MB | 0.2% |
| `affiliate-health-monitor` | **ONLINE** | 10104m | 0 | 74.5MB | 0.2% |
| `affiliate-telegram-bot` | **ONLINE** | 10104m | 0 | 89.3MB | 0.5% |
| `cpa-keepalive` | **ONLINE** | 10102m | 0 | 137.2MB | 0.7% |
| `blog-syndication` | **ONLINE** | 0m | 53725 | 61.3MB | 0% |
| `cj-promoradar-sync` | **ONLINE** | 10102m | 0 | 65.8MB | 0.5% |
| `admitad-auto-applier` | **STOPPED** | 46m | 0 | 0MB | 0% |
| `awin-auto-applier` | **STOPPED** | 46m | 0 | 0MB | 0% |
| `awin-promoradar-sync` | **STOPPED** | 46m | 1 | 0MB | 0% |
| `promoradar-ssr` | **ONLINE** | 103m | 136 | 219.4MB | 0.2% |
| `promoradar-blog-daily` | **STOPPED** | 1366m | 11 | 0MB | 0% |
| `promoradar-blog-weekly` | **STOPPED** | 2746m | 11 | 0MB | 0% |
| `promoradar-blog-monthly` | **STOPPED** | 3395m | 11 | 0MB | 0% |
| `promoradar-blog-guide` | **STOPPED** | 3395m | 0 | 0MB | 0% |
| `promoradar-link-audit` | **ONLINE** | 136m | 2 | 65.5MB | 0.2% |

---

## 5. SQLite Content Queue Telemetry (`content_queue_v2`)
- **Queue Metrics:** `TOTAL:4041;DIRTY_MARKDOWN:0;STATUS:{'APPROVED': 30, 'CANCELLED': 43, 'DISPATCHED': 3886, 'POSTED': 43, 'REJECTED': 31, 'pending': 8}`
- **Markdown Bold Sanity Check:** 0 raw `**` in Twitter feeds.

---

## 6. Recent Git Commits on `promoradar-portal`
```text
aee86841 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
6207a3f8 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
a0df8443 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
cae810a9 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
104ad90e feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
88f44e69 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
caa5b3c9 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
88023338 fix(logos,sync): skip missing local PNG 404s via manifest and narrow RU terms check
b725e2af fix(sync): narrow BY token in legacy RU/BY/KZ purge regex
dd3c1332 fix(catalog): purge legacy VPS_SSD_RU and filter existing RU offers on sync
```

---
*Note: This snapshot is continuously synced with Google Drive (`affiliate` folder: `1XFVlk8CUeiHCJZJsRAc0Shbw3z-fFw7_`) and GitHub.*
