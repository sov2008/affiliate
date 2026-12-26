# PromoRadar & FlirtCheck — Production Server Live Status Snapshot
*Generated automatically by `sync_ecosystem_state.cjs` at: 2026-12-26T12:49:41.386Z*

---

## 1. High-Level System Architecture & Live Releases
- **Target Host:** DigitalOcean Droplet `77.216.184.165` (Frankfurt / Ubuntu 24.04 LTS)
- **Active Git Commit:** `c4da671192b2ffc2833c822cd27dafddf1a76d11` (Branch: `promoradar-portal`)
- **PromoRadar Active Release:** `none`
- **FlirtCheck Active Release:** `/var/www/flirtcheck.site/releases/rel_1798282493214`
- **Local Working Tree:** `M deals-portal/src/data/couponsData.ts`

---

## 2. HTTPS Availability & Latency Matrix
| Service | Target URL | HTTP Status | Response Time | Content Size |
|---|---|:---:|:---:|:---:|
| **PromoRadar** | `https://promoradar.store/` | **200** | 8289ms | 528.3 KB |
| **PromoRadar** | `https://promoradar.store/llms.txt` | **200** | 498ms | 6.9 KB |
| **FlirtCheck** | `https://flirtcheck.site/` | **200** | 1275ms | 492.1 KB |
| **FlirtCheck** | `https://flirtcheck.site/llms.txt` | **200** | 805ms | 40.9 KB |

---

## 3. Server Resource Telemetry
### RAM Allocation (`free -m`)
```text
total        used        free      shared  buff/cache   available
Mem:           11960        7776        3966           6         624        4184
Swap:           2047         217        1830
```

### Disk Usage (`df -h /`)
```text
Filesystem      Size  Used Avail Use% Mounted on
/dev/sda1        96G   23G   73G  24% /
```

---

## 4. PM2 Daemon Fleet Status
| Daemon Name | Status | Uptime | Restarts | Memory | CPU |
|---|:---:|:---:|:---:|:---:|:---:|
| `pm2-logrotate` | **ONLINE** | 1883m | 0 | 81.2MB | 12.5% |
| `affiliate-scheduler` | **ONLINE** | 1883m | 0 | 126.5MB | 12.5% |
| `affiliate-health-monitor` | **ONLINE** | 1883m | 0 | 84.7MB | 0% |
| `cpa-keepalive` | **ONLINE** | 1883m | 0 | 124.8MB | 0% |
| `blog-syndication` | **ONLINE** | 0m | 35919 | 62.8MB | 0% |
| `cj-promoradar-sync` | **ONLINE** | 1883m | 0 | 70.6MB | 0% |
| `admitad-auto-applier` | **STOPPED** | 50m | 0 | 0MB | 0% |
| `awin-auto-applier` | **STOPPED** | 50m | 0 | 0MB | 0% |
| `awin-promoradar-sync` | **STOPPED** | 110m | 1 | 0MB | 0% |
| `promoradar-ssr` | **ONLINE** | 121m | 9 | 220.4MB | 0% |
| `promoradar-blog-daily` | **STOPPED** | 350m | 1 | 0MB | 0% |
| `promoradar-blog-weekly` | **STOPPED** | 7490m | 11 | 0MB | 0% |
| `promoradar-blog-monthly` | **STOPPED** | 8139m | 11 | 0MB | 0% |
| `promoradar-blog-guide` | **STOPPED** | 170m | 0 | 0MB | 0% |
| `promoradar-link-audit` | **ONLINE** | 560m | 1 | 71.6MB | 0% |

---

## 5. SQLite Content Queue Telemetry (`content_queue_v2`)
- **Queue Metrics:** `TOTAL:4043;DIRTY_MARKDOWN:0;STATUS:{'APPROVED': 30, 'CANCELLED': 43, 'DISPATCHED': 3886, 'POSTED': 43, 'REJECTED': 31, 'pending': 10}`
- **Markdown Bold Sanity Check:** 0 raw `**` in Twitter feeds.

---

## 6. Recent Git Commits on `promoradar-portal`
```text
c4da6711 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
d7240b9f chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
0bc32065 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
c3729c00 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
0d6ef5bf feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
d0b867d4 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
c6047b3f feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
c678d7bf chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
47300c30 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
9c132ffa chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
```

---
*Note: This snapshot is continuously synced with Google Drive (`affiliate` folder: `1XFVlk8CUeiHCJZJsRAc0Shbw3z-fFw7_`) and GitHub.*
