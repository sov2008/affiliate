# PromoRadar & FlirtCheck — Production Server Live Status Snapshot
*Generated automatically by `sync_ecosystem_state.cjs` at: 2026-12-29T01:44:06.692Z*

---

## 1. High-Level System Architecture & Live Releases
- **Target Host:** DigitalOcean Droplet `77.216.184.165` (Frankfurt / Ubuntu 24.04 LTS)
- **Active Git Commit:** `0fbf378c41a98eacfdd164e4b6a28f13273d6473` (Branch: `promoradar-portal`)
- **PromoRadar Active Release:** `none`
- **FlirtCheck Active Release:** `/var/www/flirtcheck.site/releases/rel_1798462681752`
- **Local Working Tree:** `M deals-portal/src/data/couponsData.ts`

---

## 2. HTTPS Availability & Latency Matrix
| Service | Target URL | HTTP Status | Response Time | Content Size |
|---|---|:---:|:---:|:---:|
| **PromoRadar** | `https://promoradar.store/` | **200** | 5430ms | 528.5 KB |
| **PromoRadar** | `https://promoradar.store/llms.txt` | **200** | 440ms | 6.9 KB |
| **FlirtCheck** | `https://flirtcheck.site/` | **200** | 1028ms | 510.7 KB |
| **FlirtCheck** | `https://flirtcheck.site/llms.txt` | **200** | 706ms | 43.0 KB |

---

## 3. Server Resource Telemetry
### RAM Allocation (`free -m`)
```text
total        used        free      shared  buff/cache   available
Mem:           11960        7647        4125          19         502        4313
Swap:           2047         980        1067
```

### Disk Usage (`df -h /`)
```text
Filesystem      Size  Used Avail Use% Mounted on
/dev/sda1        96G   24G   73G  25% /
```

---

## 4. PM2 Daemon Fleet Status
| Daemon Name | Status | Uptime | Restarts | Memory | CPU |
|---|:---:|:---:|:---:|:---:|:---:|
| `pm2-logrotate` | **ONLINE** | 558m | 0 | 55.0MB | 2.1% |
| `affiliate-scheduler` | **ONLINE** | 557m | 0 | 74.7MB | 0% |
| `affiliate-health-monitor` | **WAITING RESTART** | 0m | 2137 | 0MB | 0% |
| `cpa-keepalive` | **ONLINE** | 557m | 0 | 90.7MB | 0% |
| `blog-syndication` | **ONLINE** | 0m | 9842 | 52.1MB | 0% |
| `cj-promoradar-sync` | **ONLINE** | 556m | 0 | 39.5MB | 0% |
| `admitad-auto-applier` | **STOPPED** | 44m | 0 | 0MB | 0% |
| `awin-auto-applier` | **STOPPED** | 44m | 0 | 0MB | 0% |
| `awin-promoradar-sync` | **STOPPED** | 44m | 1 | 0MB | 0% |
| `promoradar-ssr` | **ONLINE** | 78m | 2 | 190.4MB | 0% |
| `promoradar-blog-daily` | **STOPPED** | 1124m | 1 | 0MB | 0% |
| `promoradar-blog-weekly` | **ONLINE** | 556m | 0 | 39.4MB | 0% |
| `promoradar-blog-monthly` | **STOPPED** | 11793m | 11 | 0MB | 0% |
| `promoradar-blog-guide` | **STOPPED** | 3824m | 0 | 0MB | 0% |
| `promoradar-link-audit` | **ONLINE** | 556m | 0 | 37.4MB | 1.1% |

---

## 5. SQLite Content Queue Telemetry (`content_queue_v2`)
- **Queue Metrics:** `TOTAL:4045;DIRTY_MARKDOWN:0;STATUS:{'APPROVED': 30, 'CANCELLED': 43, 'DISPATCHED': 3886, 'POSTED': 43, 'REJECTED': 31, 'pending': 12}`
- **Markdown Bold Sanity Check:** 0 raw `**` in Twitter feeds.

---

## 6. Recent Git Commits on `promoradar-portal`
```text
0fbf378c feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
3b950945 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
78de63f2 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
943fdfab chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
953d5bad feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
14c2ed3a chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
f6acdbab feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
cf9c59b2 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
b9d48e3c feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
32f8cdda chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
```

---
*Note: This snapshot is continuously synced with Google Drive (`affiliate` folder: `1XFVlk8CUeiHCJZJsRAc0Shbw3z-fFw7_`) and GitHub.*
