# PromoRadar & FlirtCheck — Production Server Live Status Snapshot
*Generated automatically by `sync_ecosystem_state.cjs` at: 2026-12-25T22:43:43.703Z*

---

## 1. High-Level System Architecture & Live Releases
- **Target Host:** DigitalOcean Droplet `77.216.184.165` (Frankfurt / Ubuntu 24.04 LTS)
- **Active Git Commit:** `0d6ef5bf8a6c1c060e0dc292bd1b5d7309809ae0` (Branch: `promoradar-portal`)
- **PromoRadar Active Release:** `none`
- **FlirtCheck Active Release:** `/var/www/flirtcheck.site/releases/rel_1798223970884`
- **Local Working Tree:** `M deals-portal/src/data/couponsData.ts`

---

## 2. HTTPS Availability & Latency Matrix
| Service | Target URL | HTTP Status | Response Time | Content Size |
|---|---|:---:|:---:|:---:|
| **PromoRadar** | `https://promoradar.store/` | **200** | 6696ms | 528.3 KB |
| **PromoRadar** | `https://promoradar.store/llms.txt` | **200** | 577ms | 6.9 KB |
| **FlirtCheck** | `https://flirtcheck.site/` | **200** | 1412ms | 486.0 KB |
| **FlirtCheck** | `https://flirtcheck.site/llms.txt` | **200** | 885ms | 40.2 KB |

---

## 3. Server Resource Telemetry
### RAM Allocation (`free -m`)
```text
total        used        free      shared  buff/cache   available
Mem:           11960        7121        4637           5         605        4839
Swap:           2047         218        1829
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
| `pm2-logrotate` | **ONLINE** | 1037m | 0 | 80.5MB | 0.2% |
| `affiliate-scheduler` | **ONLINE** | 1037m | 0 | 126.1MB | 0.2% |
| `affiliate-health-monitor` | **ONLINE** | 1037m | 0 | 84.4MB | 0.2% |
| `cpa-keepalive` | **ONLINE** | 1037m | 0 | 122.1MB | 0.2% |
| `blog-syndication` | **ONLINE** | 0m | 19850 | 64.2MB | 0% |
| `cj-promoradar-sync` | **ONLINE** | 1037m | 0 | 70.3MB | 0.4% |
| `admitad-auto-applier` | **STOPPED** | 44m | 0 | 0MB | 0% |
| `awin-auto-applier` | **STOPPED** | 44m | 0 | 0MB | 0% |
| `awin-promoradar-sync` | **STOPPED** | 104m | 1 | 0MB | 0% |
| `promoradar-ssr` | **ONLINE** | 276m | 4 | 213.9MB | 0.4% |
| `promoradar-blog-daily` | **ONLINE** | 944m | 0 | 73.5MB | 0.2% |
| `promoradar-blog-weekly` | **STOPPED** | 6644m | 11 | 0MB | 0% |
| `promoradar-blog-monthly` | **STOPPED** | 7293m | 11 | 0MB | 0% |
| `promoradar-blog-guide` | **STOPPED** | 3644m | 0 | 0MB | 0% |
| `promoradar-link-audit` | **ONLINE** | 1037m | 0 | 70.7MB | 0.4% |

---

## 5. SQLite Content Queue Telemetry (`content_queue_v2`)
- **Queue Metrics:** `TOTAL:4042;DIRTY_MARKDOWN:0;STATUS:{'APPROVED': 30, 'CANCELLED': 43, 'DISPATCHED': 3886, 'POSTED': 43, 'REJECTED': 31, 'pending': 9}`
- **Markdown Bold Sanity Check:** 0 raw `**` in Twitter feeds.

---

## 6. Recent Git Commits on `promoradar-portal`
```text
0d6ef5bf feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
d0b867d4 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
c6047b3f feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
c678d7bf chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
47300c30 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
9c132ffa chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
0a6ddfaa feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
b88f6f3f chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
227b3a97 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
29a590e2 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
```

---
*Note: This snapshot is continuously synced with Google Drive (`affiliate` folder: `1XFVlk8CUeiHCJZJsRAc0Shbw3z-fFw7_`) and GitHub.*
