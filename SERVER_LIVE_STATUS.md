# PromoRadar & FlirtCheck — Production Server Live Status Snapshot
*Generated automatically by `sync_ecosystem_state.cjs` at: 2026-12-26T05:34:30.347Z*

---

## 1. High-Level System Architecture & Live Releases
- **Target Host:** DigitalOcean Droplet `77.216.184.165` (Frankfurt / Ubuntu 24.04 LTS)
- **Active Git Commit:** `0bc32065fea40f66f2be038e28e42c513035482b` (Branch: `promoradar-portal`)
- **PromoRadar Active Release:** `none`
- **FlirtCheck Active Release:** `/var/www/flirtcheck.site/releases/rel_1798242697359`
- **Local Working Tree:** `M deals-portal/src/data/couponsData.ts`

---

## 2. HTTPS Availability & Latency Matrix
| Service | Target URL | HTTP Status | Response Time | Content Size |
|---|---|:---:|:---:|:---:|
| **PromoRadar** | `https://promoradar.store/` | **200** | 7817ms | 528.3 KB |
| **PromoRadar** | `https://promoradar.store/llms.txt` | **200** | 549ms | 6.9 KB |
| **FlirtCheck** | `https://flirtcheck.site/` | **200** | 1175ms | 489.0 KB |
| **FlirtCheck** | `https://flirtcheck.site/llms.txt` | **200** | 759ms | 40.6 KB |

---

## 3. Server Resource Telemetry
### RAM Allocation (`free -m`)
```text
total        used        free      shared  buff/cache   available
Mem:           11960        7398        4382           6         584        4561
Swap:           2047         217        1830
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
| `pm2-logrotate` | **ONLINE** | 1447m | 0 | 80.8MB | 0.3% |
| `affiliate-scheduler` | **ONLINE** | 1447m | 0 | 126.5MB | 0.2% |
| `affiliate-health-monitor` | **ONLINE** | 1447m | 0 | 84.7MB | 0.2% |
| `cpa-keepalive` | **ONLINE** | 1447m | 0 | 124.4MB | 0.3% |
| `blog-syndication` | **ONLINE** | 0m | 27642 | 0MB | 0% |
| `cj-promoradar-sync` | **ONLINE** | 1447m | 0 | 70.6MB | 0.2% |
| `admitad-auto-applier` | **STOPPED** | 35m | 0 | 0MB | 0% |
| `awin-auto-applier` | **STOPPED** | 35m | 0 | 0MB | 0% |
| `awin-promoradar-sync` | **STOPPED** | 35m | 1 | 0MB | 0% |
| `promoradar-ssr` | **ONLINE** | 102m | 7 | 222.0MB | 9.2% |
| `promoradar-blog-daily` | **ONLINE** | 1355m | 0 | 73.9MB | 0.2% |
| `promoradar-blog-weekly` | **STOPPED** | 7055m | 11 | 0MB | 0% |
| `promoradar-blog-monthly` | **STOPPED** | 7704m | 11 | 0MB | 0% |
| `promoradar-blog-guide` | **STOPPED** | 4055m | 0 | 0MB | 0% |
| `promoradar-link-audit` | **ONLINE** | 124m | 1 | 66.1MB | 0.2% |

---

## 5. SQLite Content Queue Telemetry (`content_queue_v2`)
- **Queue Metrics:** `TOTAL:4042;DIRTY_MARKDOWN:0;STATUS:{'APPROVED': 30, 'CANCELLED': 43, 'DISPATCHED': 3886, 'POSTED': 43, 'REJECTED': 31, 'pending': 9}`
- **Markdown Bold Sanity Check:** 0 raw `**` in Twitter feeds.

---

## 6. Recent Git Commits on `promoradar-portal`
```text
0bc32065 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
c3729c00 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
0d6ef5bf feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
d0b867d4 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
c6047b3f feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
c678d7bf chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
47300c30 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
9c132ffa chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
0a6ddfaa feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
b88f6f3f chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
```

---
*Note: This snapshot is continuously synced with Google Drive (`affiliate` folder: `1XFVlk8CUeiHCJZJsRAc0Shbw3z-fFw7_`) and GitHub.*
