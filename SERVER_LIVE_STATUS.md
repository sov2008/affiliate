# PromoRadar & FlirtCheck — Production Server Live Status Snapshot
*Generated automatically by `sync_ecosystem_state.cjs` at: 2026-12-30T23:29:50.093Z*

---

## 1. High-Level System Architecture & Live Releases
- **Target Host:** DigitalOcean Droplet `77.216.184.165` (Frankfurt / Ubuntu 24.04 LTS)
- **Active Git Commit:** `169d50a27ab9a3ca34c8fdec73521bb96d29db59` (Branch: `promoradar-portal`)
- **PromoRadar Active Release:** `none`
- **FlirtCheck Active Release:** `/var/www/flirtcheck.site/releases/rel_1798658559247`
- **Local Working Tree:** `M deals-portal/src/data/couponsData.ts`

---

## 2. HTTPS Availability & Latency Matrix
| Service | Target URL | HTTP Status | Response Time | Content Size |
|---|---|:---:|:---:|:---:|
| **PromoRadar** | `https://promoradar.store/` | **200** | 7752ms | 528.5 KB |
| **PromoRadar** | `https://promoradar.store/llms.txt` | **200** | 420ms | 6.9 KB |
| **FlirtCheck** | `https://flirtcheck.site/` | **200** | 898ms | 526.1 KB |
| **FlirtCheck** | `https://flirtcheck.site/llms.txt` | **200** | 600ms | 44.8 KB |

---

## 3. Server Resource Telemetry
### RAM Allocation (`free -m`)
```text
total        used        free      shared  buff/cache   available
Mem:           11960        1650       10112          39         500       10310
Swap:           2047           0        2047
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
| `pm2-logrotate` | **ONLINE** | 876m | 0 | 80.6MB | 0.5% |
| `affiliate-scheduler` | **ONLINE** | 876m | 0 | 125.9MB | 0.3% |
| `affiliate-health-monitor` | **WAITING RESTART** | 0m | 3452 | 0MB | 0% |
| `cpa-keepalive` | **ONLINE** | 876m | 0 | 120.8MB | 0.4% |
| `blog-syndication` | **ONLINE** | 0m | 16537 | 61.8MB | 0% |
| `cj-promoradar-sync` | **ONLINE** | 876m | 0 | 71.6MB | 0.3% |
| `admitad-auto-applier` | **STOPPED** | 30m | 0 | 0MB | 0% |
| `awin-auto-applier` | **STOPPED** | 30m | 0 | 0MB | 0% |
| `awin-promoradar-sync` | **STOPPED** | 30m | 1 | 0MB | 0% |
| `promoradar-ssr` | **ONLINE** | 272m | 3 | 206.4MB | 10.8% |
| `promoradar-blog-daily` | **STOPPED** | 2430m | 1 | 0MB | 0% |
| `promoradar-blog-weekly` | **ONLINE** | 876m | 0 | 73.1MB | 0.2% |
| `promoradar-blog-monthly` | **STOPPED** | 14539m | 11 | 0MB | 0% |
| `promoradar-blog-guide` | **STOPPED** | 810m | 0 | 0MB | 0% |
| `promoradar-link-audit` | **ONLINE** | 876m | 0 | 70.7MB | 0.2% |

---

## 5. SQLite Content Queue Telemetry (`content_queue_v2`)
- **Queue Metrics:** `TOTAL:4047;DIRTY_MARKDOWN:0;STATUS:{'APPROVED': 30, 'CANCELLED': 43, 'DISPATCHED': 3886, 'POSTED': 43, 'REJECTED': 31, 'pending': 14}`
- **Markdown Bold Sanity Check:** 0 raw `**` in Twitter feeds.

---

## 6. Recent Git Commits on `promoradar-portal`
```text
169d50a2 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
5b45b4ff chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
0ba622b1 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
7290bf49 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
b6f3a70b feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
1e20cd54 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
fb0d09b4 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
9d6be66e feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
e8a4b523 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
ef9fb557 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
```

---
*Note: This snapshot is continuously synced with Google Drive (`affiliate` folder: `1XFVlk8CUeiHCJZJsRAc0Shbw3z-fFw7_`) and GitHub.*
