# PromoRadar & FlirtCheck — Production Server Live Status Snapshot
*Generated automatically by `sync_ecosystem_state.cjs` at: 2026-12-24T05:49:23.301Z*

---

## 1. High-Level System Architecture & Live Releases
- **Target Host:** DigitalOcean Droplet `77.216.184.165` (Frankfurt / Ubuntu 24.04 LTS)
- **Active Git Commit:** `1617a1ac6a3b827bd80f346f976ad9a36076a1cd` (Branch: `promoradar-portal`)
- **PromoRadar Active Release:** `none`
- **FlirtCheck Active Release:** `/var/www/flirtcheck.site/releases/rel_1798070998631`
- **Local Working Tree:** `M deals-portal/src/data/couponsData.ts`

---

## 2. HTTPS Availability & Latency Matrix
| Service | Target URL | HTTP Status | Response Time | Content Size |
|---|---|:---:|:---:|:---:|
| **PromoRadar** | `https://promoradar.store/` | **200** | 7801ms | 528.3 KB |
| **PromoRadar** | `https://promoradar.store/llms.txt` | **200** | 389ms | 6.9 KB |
| **FlirtCheck** | `https://flirtcheck.site/` | **200** | 817ms | 470.3 KB |
| **FlirtCheck** | `https://flirtcheck.site/llms.txt` | **200** | 542ms | 38.5 KB |

---

## 3. Server Resource Telemetry
### RAM Allocation (`free -m`)
```text
total        used        free      shared  buff/cache   available
Mem:           11960        4600        7183           7         558        7360
Swap:           2047         369        1678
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
| `pm2-logrotate` | **ONLINE** | 200m | 0 | 78.4MB | 0.3% |
| `affiliate-scheduler` | **ONLINE** | 200m | 0 | 120.1MB | 0.3% |
| `affiliate-health-monitor` | **ONLINE** | 200m | 0 | 77.9MB | 0.1% |
| `affiliate-telegram-bot` | **ONLINE** | 200m | 0 | 94.6MB | 0.4% |
| `cpa-keepalive` | **ONLINE** | 200m | 0 | 119.2MB | 0.3% |
| `blog-syndication` | **ONLINE** | 0m | 3817 | 64.2MB | 0% |
| `cj-promoradar-sync` | **ONLINE** | 200m | 0 | 65.7MB | 0.7% |
| `admitad-auto-applier` | **STOPPED** | 49m | 0 | 0MB | 0% |
| `awin-auto-applier` | **STOPPED** | 49m | 0 | 0MB | 0% |
| `awin-promoradar-sync` | **STOPPED** | 49m | 1 | 0MB | 0% |
| `promoradar-ssr` | **ONLINE** | 101m | 1 | 164.0MB | 0.3% |
| `promoradar-blog-daily` | **ONLINE** | 200m | 0 | 67.2MB | 0.3% |
| `promoradar-blog-weekly` | **STOPPED** | 4189m | 11 | 0MB | 0% |
| `promoradar-blog-monthly` | **STOPPED** | 4838m | 11 | 0MB | 0% |
| `promoradar-blog-guide` | **STOPPED** | 1189m | 0 | 0MB | 0% |
| `promoradar-link-audit` | **ONLINE** | 139m | 1 | 65.7MB | 0.3% |

---

## 5. SQLite Content Queue Telemetry (`content_queue_v2`)
- **Queue Metrics:** `TOTAL:4041;DIRTY_MARKDOWN:0;STATUS:{'APPROVED': 30, 'CANCELLED': 43, 'DISPATCHED': 3886, 'POSTED': 43, 'REJECTED': 31, 'pending': 8}`
- **Markdown Bold Sanity Check:** 0 raw `**` in Twitter feeds.

---

## 6. Recent Git Commits on `promoradar-portal`
```text
1617a1ac feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
d66deab4 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
05552c80 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
7fe2f47b feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
985b4511 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
aee86841 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
6207a3f8 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
a0df8443 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
cae810a9 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
104ad90e feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
```

---
*Note: This snapshot is continuously synced with Google Drive (`affiliate` folder: `1XFVlk8CUeiHCJZJsRAc0Shbw3z-fFw7_`) and GitHub.*
