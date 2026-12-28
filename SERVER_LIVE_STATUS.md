# PromoRadar & FlirtCheck — Production Server Live Status Snapshot
*Generated automatically by `sync_ecosystem_state.cjs` at: 2026-12-28T05:54:21.788Z*

---

## 1. High-Level System Architecture & Live Releases
- **Target Host:** DigitalOcean Droplet `77.216.184.165` (Frankfurt / Ubuntu 24.04 LTS)
- **Active Git Commit:** `78de63f2c9740940e2f7d728321d5b44748ee267` (Branch: `promoradar-portal`)
- **PromoRadar Active Release:** `none`
- **FlirtCheck Active Release:** `/var/www/flirtcheck.site/releases/rel_1798414822527`
- **Local Working Tree:** `M deals-portal/src/data/couponsData.ts`

---

## 2. HTTPS Availability & Latency Matrix
| Service | Target URL | HTTP Status | Response Time | Content Size |
|---|---|:---:|:---:|:---:|
| **PromoRadar** | `https://promoradar.store/` | **200** | 806ms | 528.3 KB |
| **PromoRadar** | `https://promoradar.store/llms.txt` | **200** | 527ms | 6.9 KB |
| **FlirtCheck** | `https://flirtcheck.site/` | **200** | 1278ms | 507.6 KB |
| **FlirtCheck** | `https://flirtcheck.site/llms.txt` | **200** | 877ms | 42.6 KB |

---

## 3. Server Resource Telemetry
### RAM Allocation (`free -m`)
```text
total        used        free      shared  buff/cache   available
Mem:           11960        9604        2105           4         575        2356
Swap:           2047         606        1441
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
| `pm2-logrotate` | **ONLINE** | 4347m | 0 | 74.6MB | 0.5% |
| `affiliate-scheduler` | **ONLINE** | 4347m | 0 | 62.4MB | 0.7% |
| `affiliate-health-monitor` | **ONLINE** | 4347m | 0 | 58.6MB | 0.4% |
| `cpa-keepalive` | **ONLINE** | 4347m | 0 | 105.1MB | 0.4% |
| `blog-syndication` | **ONLINE** | 0m | 80877 | 64.2MB | 0% |
| `cj-promoradar-sync` | **ONLINE** | 4347m | 0 | 54.6MB | 0.3% |
| `admitad-auto-applier` | **STOPPED** | 54m | 0 | 0MB | 0% |
| `awin-auto-applier` | **STOPPED** | 54m | 0 | 0MB | 0% |
| `awin-promoradar-sync` | **STOPPED** | 54m | 1 | 0MB | 0% |
| `promoradar-ssr` | **ONLINE** | 118m | 20 | 231.2MB | 14.3% |
| `promoradar-blog-daily` | **STOPPED** | 1374m | 1 | 0MB | 0% |
| `promoradar-blog-weekly` | **STOPPED** | 9954m | 11 | 0MB | 0% |
| `promoradar-blog-monthly` | **STOPPED** | 10603m | 11 | 0MB | 0% |
| `promoradar-blog-guide` | **STOPPED** | 2634m | 0 | 0MB | 0% |
| `promoradar-link-audit` | **ONLINE** | 144m | 3 | 65.1MB | 0.3% |

---

## 5. SQLite Content Queue Telemetry (`content_queue_v2`)
- **Queue Metrics:** `TOTAL:4044;DIRTY_MARKDOWN:0;STATUS:{'APPROVED': 30, 'CANCELLED': 43, 'DISPATCHED': 3886, 'POSTED': 43, 'REJECTED': 31, 'pending': 11}`
- **Markdown Bold Sanity Check:** 0 raw `**` in Twitter feeds.

---

## 6. Recent Git Commits on `promoradar-portal`
```text
78de63f2 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
943fdfab chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
953d5bad feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
14c2ed3a chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
f6acdbab feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
cf9c59b2 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
b9d48e3c feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
32f8cdda chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
7beb8b40 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
2c433035 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
```

---
*Note: This snapshot is continuously synced with Google Drive (`affiliate` folder: `1XFVlk8CUeiHCJZJsRAc0Shbw3z-fFw7_`) and GitHub.*
