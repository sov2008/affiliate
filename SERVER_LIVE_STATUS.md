# PromoRadar & FlirtCheck — Production Server Live Status Snapshot
*Generated automatically by `sync_ecosystem_state.cjs` at: 2026-12-25T13:30:54.519Z*

---

## 1. High-Level System Architecture & Live Releases
- **Target Host:** DigitalOcean Droplet `77.216.184.165` (Frankfurt / Ubuntu 24.04 LTS)
- **Active Git Commit:** `c6047b3fdf0028f576d5f4d41075ebd581007572` (Branch: `promoradar-portal`)
- **PromoRadar Active Release:** `none`
- **FlirtCheck Active Release:** `/var/www/flirtcheck.site/releases/rel_1798198060710`
- **Local Working Tree:** `M deals-portal/src/data/couponsData.ts`

---

## 2. HTTPS Availability & Latency Matrix
| Service | Target URL | HTTP Status | Response Time | Content Size |
|---|---|:---:|:---:|:---:|
| **PromoRadar** | `https://promoradar.store/` | **200** | 6204ms | 528.3 KB |
| **PromoRadar** | `https://promoradar.store/llms.txt` | **200** | 472ms | 6.9 KB |
| **FlirtCheck** | `https://flirtcheck.site/` | **200** | 841ms | 482.9 KB |
| **FlirtCheck** | `https://flirtcheck.site/llms.txt` | **200** | 586ms | 39.9 KB |

---

## 3. Server Resource Telemetry
### RAM Allocation (`free -m`)
```text
total        used        free      shared  buff/cache   available
Mem:           11960        7259        4555          25         568        4700
Swap:           2047         219        1828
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
| `pm2-logrotate` | **ONLINE** | 484m | 0 | 80.4MB | 0.5% |
| `affiliate-scheduler` | **ONLINE** | 484m | 0 | 124.8MB | 0.3% |
| `affiliate-health-monitor` | **ONLINE** | 484m | 0 | 82.7MB | 0.4% |
| `cpa-keepalive` | **ONLINE** | 484m | 0 | 120.5MB | 0.3% |
| `blog-syndication` | **ONLINE** | 0m | 9299 | 61.0MB | 0% |
| `cj-promoradar-sync` | **ONLINE** | 484m | 0 | 68.7MB | 0.3% |
| `admitad-auto-applier` | **STOPPED** | 31m | 0 | 0MB | 0% |
| `awin-auto-applier` | **STOPPED** | 31m | 0 | 0MB | 0% |
| `awin-promoradar-sync` | **STOPPED** | 31m | 1 | 0MB | 0% |
| `promoradar-ssr` | **ONLINE** | 133m | 2 | 229.5MB | 12.2% |
| `promoradar-blog-daily` | **ONLINE** | 391m | 0 | 70.8MB | 0.3% |
| `promoradar-blog-weekly` | **STOPPED** | 6091m | 11 | 0MB | 0% |
| `promoradar-blog-monthly` | **STOPPED** | 6740m | 11 | 0MB | 0% |
| `promoradar-blog-guide` | **STOPPED** | 3091m | 0 | 0MB | 0% |
| `promoradar-link-audit` | **ONLINE** | 484m | 0 | 68.6MB | 0.3% |

---

## 5. SQLite Content Queue Telemetry (`content_queue_v2`)
- **Queue Metrics:** `TOTAL:4042;DIRTY_MARKDOWN:0;STATUS:{'APPROVED': 30, 'CANCELLED': 43, 'DISPATCHED': 3886, 'POSTED': 43, 'REJECTED': 31, 'pending': 9}`
- **Markdown Bold Sanity Check:** 0 raw `**` in Twitter feeds.

---

## 6. Recent Git Commits on `promoradar-portal`
```text
c6047b3f feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
c678d7bf chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
47300c30 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
9c132ffa chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
0a6ddfaa feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
b88f6f3f chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
227b3a97 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
29a590e2 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
1617a1ac feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
d66deab4 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
```

---
*Note: This snapshot is continuously synced with Google Drive (`affiliate` folder: `1XFVlk8CUeiHCJZJsRAc0Shbw3z-fFw7_`) and GitHub.*
