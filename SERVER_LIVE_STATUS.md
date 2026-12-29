# PromoRadar & FlirtCheck — Production Server Live Status Snapshot
*Generated automatically by `sync_ecosystem_state.cjs` at: 2026-12-29T14:53:12.357Z*

---

## 1. High-Level System Architecture & Live Releases
- **Target Host:** DigitalOcean Droplet `77.216.184.165` (Frankfurt / Ubuntu 24.04 LTS)
- **Active Git Commit:** `9d6be66e4ac6b4a836d97e6b01a5768c3d351ccd` (Branch: `promoradar-portal`)
- **PromoRadar Active Release:** `none`
- **FlirtCheck Active Release:** `/var/www/flirtcheck.site/releases/rel_1798546672565`
- **Local Working Tree:** `M deals-portal/src/data/couponsData.ts`

---

## 2. HTTPS Availability & Latency Matrix
| Service | Target URL | HTTP Status | Response Time | Content Size |
|---|---|:---:|:---:|:---:|
| **PromoRadar** | `https://promoradar.store/` | **200** | 7945ms | 528.5 KB |
| **PromoRadar** | `https://promoradar.store/llms.txt` | **200** | 565ms | 6.9 KB |
| **FlirtCheck** | `https://flirtcheck.site/` | **200** | 1352ms | 517.1 KB |
| **FlirtCheck** | `https://flirtcheck.site/llms.txt` | **200** | 869ms | 43.8 KB |

---

## 3. Server Resource Telemetry
### RAM Allocation (`free -m`)
```text
total        used        free      shared  buff/cache   available
Mem:           11960        7956        3750          13         577        4004
Swap:           2047         971        1076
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
| `pm2-logrotate` | **ONLINE** | 1347m | 0 | 55.1MB | 2% |
| `affiliate-scheduler` | **ONLINE** | 1346m | 0 | 80.1MB | 1.3% |
| `affiliate-health-monitor` | **WAITING RESTART** | 0m | 5163 | 0MB | 0% |
| `cpa-keepalive` | **ONLINE** | 1346m | 0 | 92.6MB | 1.4% |
| `blog-syndication` | **ONLINE** | 0m | 23645 | 61.4MB | 0% |
| `cj-promoradar-sync` | **ONLINE** | 1345m | 0 | 42.1MB | 0.8% |
| `admitad-auto-applier` | **STOPPED** | 53m | 0 | 0MB | 0% |
| `awin-auto-applier` | **STOPPED** | 53m | 0 | 0MB | 0% |
| `awin-promoradar-sync` | **STOPPED** | 113m | 1 | 0MB | 0% |
| `promoradar-ssr` | **ONLINE** | 177m | 4 | 233.0MB | 15.7% |
| `promoradar-blog-daily` | **STOPPED** | 473m | 1 | 0MB | 0% |
| `promoradar-blog-weekly` | **ONLINE** | 1345m | 0 | 40.7MB | 1.1% |
| `promoradar-blog-monthly` | **STOPPED** | 12582m | 11 | 0MB | 0% |
| `promoradar-blog-guide` | **STOPPED** | 4613m | 0 | 0MB | 0% |
| `promoradar-link-audit` | **ONLINE** | 683m | 1 | 69.8MB | 1.5% |

---

## 5. SQLite Content Queue Telemetry (`content_queue_v2`)
- **Queue Metrics:** `TOTAL:4046;DIRTY_MARKDOWN:0;STATUS:{'APPROVED': 30, 'CANCELLED': 43, 'DISPATCHED': 3886, 'POSTED': 43, 'REJECTED': 31, 'pending': 13}`
- **Markdown Bold Sanity Check:** 0 raw `**` in Twitter feeds.

---

## 6. Recent Git Commits on `promoradar-portal`
```text
9d6be66e feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
e8a4b523 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
ef9fb557 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
0fbf378c feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
3b950945 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
78de63f2 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
943fdfab chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
953d5bad feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
14c2ed3a chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
f6acdbab feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
```

---
*Note: This snapshot is continuously synced with Google Drive (`affiliate` folder: `1XFVlk8CUeiHCJZJsRAc0Shbw3z-fFw7_`) and GitHub.*
