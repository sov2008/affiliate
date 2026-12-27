# PromoRadar & FlirtCheck — Production Server Live Status Snapshot
*Generated automatically by `sync_ecosystem_state.cjs` at: 2026-12-27T22:04:15.298Z*

---

## 1. High-Level System Architecture & Live Releases
- **Target Host:** DigitalOcean Droplet `77.216.184.165` (Frankfurt / Ubuntu 24.04 LTS)
- **Active Git Commit:** `953d5bad6424a0052f99c538bd3372960d1e5501` (Branch: `promoradar-portal`)
- **PromoRadar Active Release:** `none`
- **FlirtCheck Active Release:** `/var/www/flirtcheck.site/releases/rel_1798394302579`
- **Local Working Tree:** `M deals-portal/src/data/couponsData.ts`

---

## 2. HTTPS Availability & Latency Matrix
| Service | Target URL | HTTP Status | Response Time | Content Size |
|---|---|:---:|:---:|:---:|
| **PromoRadar** | `https://promoradar.store/` | **200** | 6753ms | 528.3 KB |
| **PromoRadar** | `https://promoradar.store/llms.txt` | **200** | 528ms | 6.9 KB |
| **FlirtCheck** | `https://flirtcheck.site/` | **200** | 1283ms | 504.5 KB |
| **FlirtCheck** | `https://flirtcheck.site/llms.txt` | **200** | 832ms | 42.2 KB |

---

## 3. Server Resource Telemetry
### RAM Allocation (`free -m`)
```text
total        used        free      shared  buff/cache   available
Mem:           11960       10456        1125          31         709        1503
Swap:           2047         225        1822
```

### Disk Usage (`df -h /`)
```text
Filesystem      Size  Used Avail Use% Mounted on
/dev/sda1        96G   25G   72G  26% /
```

---

## 4. PM2 Daemon Fleet Status
| Daemon Name | Status | Uptime | Restarts | Memory | CPU |
|---|:---:|:---:|:---:|:---:|:---:|
| `pm2-logrotate` | **ONLINE** | 3877m | 0 | 81.7MB | 0.4% |
| `affiliate-scheduler` | **ONLINE** | 3877m | 0 | 126.5MB | 0.5% |
| `affiliate-health-monitor` | **ONLINE** | 3877m | 0 | 84.7MB | 0.3% |
| `cpa-keepalive` | **ONLINE** | 3877m | 0 | 125.9MB | 0.7% |
| `blog-syndication` | **ONLINE** | 0m | 72611 | 61.0MB | 0% |
| `cj-promoradar-sync` | **ONLINE** | 3877m | 0 | 70.6MB | 0.6% |
| `admitad-auto-applier` | **STOPPED** | 4m | 0 | 0MB | 0% |
| `awin-auto-applier` | **STOPPED** | 4m | 0 | 0MB | 0% |
| `awin-promoradar-sync` | **STOPPED** | 64m | 1 | 0MB | 0% |
| `promoradar-ssr` | **ONLINE** | 543m | 17 | 246.8MB | 11.7% |
| `promoradar-blog-daily` | **STOPPED** | 904m | 1 | 0MB | 0% |
| `promoradar-blog-weekly` | **STOPPED** | 9484m | 11 | 0MB | 0% |
| `promoradar-blog-monthly` | **STOPPED** | 10133m | 11 | 0MB | 0% |
| `promoradar-blog-guide` | **STOPPED** | 2164m | 0 | 0MB | 0% |
| `promoradar-link-audit` | **ONLINE** | 1114m | 2 | 71.3MB | 0.3% |

---

## 5. SQLite Content Queue Telemetry (`content_queue_v2`)
- **Queue Metrics:** `TOTAL:4044;DIRTY_MARKDOWN:0;STATUS:{'APPROVED': 30, 'CANCELLED': 43, 'DISPATCHED': 3886, 'POSTED': 43, 'REJECTED': 31, 'pending': 11}`
- **Markdown Bold Sanity Check:** 0 raw `**` in Twitter feeds.

---

## 6. Recent Git Commits on `promoradar-portal`
```text
953d5bad feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
14c2ed3a chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
f6acdbab feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
cf9c59b2 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
b9d48e3c feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
32f8cdda chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
7beb8b40 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
2c433035 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
c4da6711 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
d7240b9f chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
```

---
*Note: This snapshot is continuously synced with Google Drive (`affiliate` folder: `1XFVlk8CUeiHCJZJsRAc0Shbw3z-fFw7_`) and GitHub.*
