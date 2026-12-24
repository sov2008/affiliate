# PromoRadar & FlirtCheck — Production Server Live Status Snapshot
*Generated automatically by `sync_ecosystem_state.cjs` at: 2026-12-24T13:40:03.983Z*

---

## 1. High-Level System Architecture & Live Releases
- **Target Host:** DigitalOcean Droplet `77.216.184.165` (Frankfurt / Ubuntu 24.04 LTS)
- **Active Git Commit:** `227b3a97360a92b704ba3df2c1a7b2e27ec9997b` (Branch: `promoradar-portal`)
- **PromoRadar Active Release:** `none`
- **FlirtCheck Active Release:** `/var/www/flirtcheck.site/releases/rel_1798111281486`
- **Local Working Tree:** `M deals-portal/src/data/couponsData.ts`

---

## 2. HTTPS Availability & Latency Matrix
| Service | Target URL | HTTP Status | Response Time | Content Size |
|---|---|:---:|:---:|:---:|
| **PromoRadar** | `https://promoradar.store/` | **200** | 7802ms | 528.3 KB |
| **PromoRadar** | `https://promoradar.store/llms.txt` | **200** | 370ms | 6.9 KB |
| **FlirtCheck** | `https://flirtcheck.site/` | **200** | 783ms | 473.6 KB |
| **FlirtCheck** | `https://flirtcheck.site/llms.txt` | **200** | 527ms | 38.9 KB |

---

## 3. Server Resource Telemetry
### RAM Allocation (`free -m`)
```text
total        used        free      shared  buff/cache   available
Mem:           11960        5376        6492           9         477        6583
Swap:           2047         268        1779
```

### Disk Usage (`df -h /`)
```text
Filesystem      Size  Used Avail Use% Mounted on
/dev/sda1        96G   22G   75G  23% /
```

---

## 4. PM2 Daemon Fleet Status
| Daemon Name | Status | Uptime | Restarts | Memory | CPU |
|---|:---:|:---:|:---:|:---:|:---:|
| `pm2-logrotate` | **ONLINE** | 671m | 0 | 79.1MB | 0% |
| `affiliate-scheduler` | **ONLINE** | 671m | 0 | 125.4MB | 2.1% |
| `affiliate-health-monitor` | **ONLINE** | 671m | 0 | 83.1MB | 0% |
| `affiliate-telegram-bot` | **ONLINE** | 671m | 0 | 98.2MB | 0% |
| `cpa-keepalive` | **ONLINE** | 671m | 0 | 120.1MB | 2.1% |
| `blog-syndication` | **ONLINE** | 0m | 12833 | 62.4MB | 0% |
| `cj-promoradar-sync` | **ONLINE** | 671m | 0 | 71.1MB | 2.1% |
| `admitad-auto-applier` | **STOPPED** | 40m | 0 | 0MB | 0% |
| `awin-auto-applier` | **STOPPED** | 40m | 0 | 0MB | 0% |
| `awin-promoradar-sync` | **STOPPED** | 40m | 1 | 0MB | 0% |
| `promoradar-ssr` | **ONLINE** | 470m | 2 | 238.5MB | 0% |
| `promoradar-blog-daily` | **ONLINE** | 400m | 1 | 70.8MB | 2.1% |
| `promoradar-blog-weekly` | **STOPPED** | 4660m | 11 | 0MB | 0% |
| `promoradar-blog-monthly` | **STOPPED** | 5309m | 11 | 0MB | 0% |
| `promoradar-blog-guide` | **STOPPED** | 1660m | 0 | 0MB | 0% |
| `promoradar-link-audit` | **ONLINE** | 610m | 1 | 71.6MB | 0% |

---

## 5. SQLite Content Queue Telemetry (`content_queue_v2`)
- **Queue Metrics:** `TOTAL:4041;DIRTY_MARKDOWN:0;STATUS:{'APPROVED': 30, 'CANCELLED': 43, 'DISPATCHED': 3886, 'POSTED': 43, 'REJECTED': 31, 'pending': 8}`
- **Markdown Bold Sanity Check:** 0 raw `**` in Twitter feeds.

---

## 6. Recent Git Commits on `promoradar-portal`
```text
227b3a97 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
29a590e2 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
1617a1ac feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
d66deab4 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
05552c80 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
7fe2f47b feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
985b4511 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
aee86841 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
6207a3f8 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
a0df8443 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
```

---
*Note: This snapshot is continuously synced with Google Drive (`affiliate` folder: `1XFVlk8CUeiHCJZJsRAc0Shbw3z-fFw7_`) and GitHub.*
