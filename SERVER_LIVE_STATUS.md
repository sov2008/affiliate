# PromoRadar & FlirtCheck — Production Server Live Status Snapshot
*Generated automatically by `sync_ecosystem_state.cjs` at: 2027-01-02T05:49:07.141Z*

---

## 1. High-Level System Architecture & Live Releases
- **Target Host:** DigitalOcean Droplet `77.216.184.165` (Frankfurt / Ubuntu 24.04 LTS)
- **Active Git Commit:** `f0ee67c1b2e9a68563aa7091fc33b142ea7b8a37` (Branch: `promoradar-portal`)
- **PromoRadar Active Release:** `none`
- **FlirtCheck Active Release:** `/var/www/flirtcheck.site/releases/rel_1798852198680`
- **Local Working Tree:** `M deals-portal/src/data/couponsData.ts`

---

## 2. HTTPS Availability & Latency Matrix
| Service | Target URL | HTTP Status | Response Time | Content Size |
|---|---|:---:|:---:|:---:|
| **PromoRadar** | `https://promoradar.store/` | **200** | 1008ms | 465.2 KB |
| **PromoRadar** | `https://promoradar.store/llms.txt` | **200** | 389ms | 6.2 KB |
| **FlirtCheck** | `https://flirtcheck.site/` | **200** | 810ms | 541.3 KB |
| **FlirtCheck** | `https://flirtcheck.site/llms.txt` | **200** | 537ms | 46.4 KB |

---

## 3. Server Resource Telemetry
### RAM Allocation (`free -m`)
```text
total        used        free      shared  buff/cache   available
Mem:           11960        4069        7594          41         639        7890
Swap:           2047           0        2047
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
| `pm2-logrotate` | **ONLINE** | 4135m | 0 | 81.3MB | 0.6% |
| `affiliate-scheduler` | **ONLINE** | 4135m | 0 | 126.4MB | 0.5% |
| `affiliate-health-monitor` | **WAITING RESTART** | 0m | 16223 | 0MB | 0% |
| `cpa-keepalive` | **ONLINE** | 4135m | 0 | 124.7MB | 0.6% |
| `blog-syndication` | **ONLINE** | 0m | 77313 | 23.6MB | 0% |
| `cj-promoradar-sync` | **ONLINE** | 4135m | 0 | 71.7MB | 0.6% |
| `admitad-auto-applier` | **STOPPED** | 49m | 0 | 0MB | 0% |
| `awin-auto-applier` | **STOPPED** | 49m | 0 | 0MB | 0% |
| `awin-promoradar-sync` | **STOPPED** | 49m | 1 | 0MB | 0% |
| `promoradar-ssr` | **ONLINE** | 285m | 15 | 204.7MB | 3% |
| `promoradar-blog-daily` | **STOPPED** | 1369m | 2 | 0MB | 0% |
| `promoradar-blog-weekly` | **ONLINE** | 4135m | 0 | 73.4MB | 1% |
| `promoradar-blog-monthly` | **STOPPED** | 1249m | 11 | 0MB | 0% |
| `promoradar-blog-guide` | **STOPPED** | 4069m | 0 | 0MB | 0% |
| `promoradar-link-audit` | **ONLINE** | 139m | 3 | 65.6MB | 0.7% |

---

## 5. SQLite Content Queue Telemetry (`content_queue_v2`)
- **Queue Metrics:** `TOTAL:4049;DIRTY_MARKDOWN:0;STATUS:{'APPROVED': 30, 'CANCELLED': 43, 'DISPATCHED': 3886, 'POSTED': 43, 'REJECTED': 31, 'pending': 16}`
- **Markdown Bold Sanity Check:** 0 raw `**` in Twitter feeds.

---

## 6. Recent Git Commits on `promoradar-portal`
```text
f0ee67c1 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
1922e1c1 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
d387c131 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
94cf476f chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
49612713 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
721dc512 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
58a19397 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
5679ecd3 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
d6b5d5db chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
e1d32116 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
```

---
*Note: This snapshot is continuously synced with Google Drive (`affiliate` folder: `1XFVlk8CUeiHCJZJsRAc0Shbw3z-fFw7_`) and GitHub.*
