# PromoRadar & FlirtCheck — Production Server Live Status Snapshot
*Generated automatically by `sync_ecosystem_state.cjs` at: 2026-12-30T05:56:31.974Z*

---

## 1. High-Level System Architecture & Live Releases
- **Target Host:** DigitalOcean Droplet `77.216.184.165` (Frankfurt / Ubuntu 24.04 LTS)
- **Active Git Commit:** `b6f3a70bd2fdc7f130472d14ee57a979baea841d` (Branch: `promoradar-portal`)
- **PromoRadar Active Release:** `none`
- **FlirtCheck Active Release:** `/var/www/flirtcheck.site/releases/rel_1798593507221`
- **Local Working Tree:** `M deals-portal/src/data/couponsData.ts`

---

## 2. HTTPS Availability & Latency Matrix
| Service | Target URL | HTTP Status | Response Time | Content Size |
|---|---|:---:|:---:|:---:|
| **PromoRadar** | `https://promoradar.store/` | **200** | 6284ms | 528.5 KB |
| **PromoRadar** | `https://promoradar.store/llms.txt` | **200** | 422ms | 6.9 KB |
| **FlirtCheck** | `https://flirtcheck.site/` | **200** | 837ms | 520.0 KB |
| **FlirtCheck** | `https://flirtcheck.site/llms.txt` | **200** | 577ms | 44.1 KB |

---

## 3. Server Resource Telemetry
### RAM Allocation (`free -m`)
```text
total        used        free      shared  buff/cache   available
Mem:           11960        8232        2990           7        1064        3728
Swap:           2047         959        1088
```

### Disk Usage (`df -h /`)
```text
Filesystem      Size  Used Avail Use% Mounted on
/dev/sda1        96G   25G   71G  27% /
```

---

## 4. PM2 Daemon Fleet Status
| Daemon Name | Status | Uptime | Restarts | Memory | CPU |
|---|:---:|:---:|:---:|:---:|:---:|
| `pm2-logrotate` | **ONLINE** | 2250m | 0 | 57.0MB | 1% |
| `affiliate-scheduler` | **ONLINE** | 2249m | 0 | 80.1MB | 0.3% |
| `affiliate-health-monitor` | **WAITING RESTART** | 0m | 8614 | 0MB | 0% |
| `cpa-keepalive` | **ONLINE** | 2249m | 0 | 94.0MB | 0.3% |
| `blog-syndication` | **ONLINE** | 0m | 39237 | 61.4MB | 0% |
| `cj-promoradar-sync` | **ONLINE** | 2249m | 0 | 42.1MB | 0.6% |
| `admitad-auto-applier` | **STOPPED** | 57m | 0 | 0MB | 0% |
| `awin-auto-applier` | **STOPPED** | 57m | 0 | 0MB | 0% |
| `awin-promoradar-sync` | **STOPPED** | 57m | 1 | 0MB | 0% |
| `promoradar-ssr` | **ONLINE** | 289m | 7 | 215.9MB | 15.9% |
| `promoradar-blog-daily` | **STOPPED** | 1377m | 1 | 0MB | 0% |
| `promoradar-blog-weekly` | **ONLINE** | 2249m | 0 | 40.8MB | 0.4% |
| `promoradar-blog-monthly` | **STOPPED** | 13486m | 11 | 0MB | 0% |
| `promoradar-blog-guide` | **STOPPED** | 5517m | 0 | 0MB | 0% |
| `promoradar-link-audit` | **ONLINE** | 147m | 2 | 68.0MB | 0.3% |

---

## 5. SQLite Content Queue Telemetry (`content_queue_v2`)
- **Queue Metrics:** `TOTAL:4046;DIRTY_MARKDOWN:0;STATUS:{'APPROVED': 30, 'CANCELLED': 43, 'DISPATCHED': 3886, 'POSTED': 43, 'REJECTED': 31, 'pending': 13}`
- **Markdown Bold Sanity Check:** 0 raw `**` in Twitter feeds.

---

## 6. Recent Git Commits on `promoradar-portal`
```text
b6f3a70b feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
1e20cd54 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
fb0d09b4 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
9d6be66e feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
e8a4b523 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
ef9fb557 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
0fbf378c feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
3b950945 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
78de63f2 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
943fdfab chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
```

---
*Note: This snapshot is continuously synced with Google Drive (`affiliate` folder: `1XFVlk8CUeiHCJZJsRAc0Shbw3z-fFw7_`) and GitHub.*
