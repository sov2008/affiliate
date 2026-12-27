# PromoRadar & FlirtCheck — Production Server Live Status Snapshot
*Generated automatically by `sync_ecosystem_state.cjs` at: 2026-12-27T05:24:43.782Z*

---

## 1. High-Level System Architecture & Live Releases
- **Target Host:** DigitalOcean Droplet `77.216.184.165` (Frankfurt / Ubuntu 24.04 LTS)
- **Active Git Commit:** `b9d48e3c430df6fc5d40bb1189c57868c65e4f66` (Branch: `promoradar-portal`)
- **PromoRadar Active Release:** `none`
- **FlirtCheck Active Release:** `/var/www/flirtcheck.site/releases/rel_1798327901125`
- **Local Working Tree:** `M deals-portal/src/data/couponsData.ts`

---

## 2. HTTPS Availability & Latency Matrix
| Service | Target URL | HTTP Status | Response Time | Content Size |
|---|---|:---:|:---:|:---:|
| **PromoRadar** | `https://promoradar.store/` | **200** | 6216ms | 528.3 KB |
| **PromoRadar** | `https://promoradar.store/llms.txt` | **200** | 342ms | 6.9 KB |
| **FlirtCheck** | `https://flirtcheck.site/` | **200** | 800ms | 498.2 KB |
| **FlirtCheck** | `https://flirtcheck.site/llms.txt` | **200** | 510ms | 41.5 KB |

---

## 3. Server Resource Telemetry
### RAM Allocation (`free -m`)
```text
total        used        free      shared  buff/cache   available
Mem:           11960        8485        3302           6         582        3475
Swap:           2047         215        1832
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
| `pm2-logrotate` | **ONLINE** | 2878m | 0 | 81.4MB | 0.5% |
| `affiliate-scheduler` | **ONLINE** | 2878m | 0 | 126.5MB | 0.3% |
| `affiliate-health-monitor` | **ONLINE** | 2878m | 0 | 84.7MB | 0.2% |
| `cpa-keepalive` | **ONLINE** | 2878m | 0 | 124.6MB | 0.7% |
| `blog-syndication` | **ONLINE** | 0m | 54213 | 64.5MB | 0% |
| `cj-promoradar-sync` | **ONLINE** | 2878m | 0 | 70.6MB | 0.5% |
| `admitad-auto-applier` | **STOPPED** | 25m | 0 | 0MB | 0% |
| `awin-auto-applier` | **STOPPED** | 25m | 0 | 0MB | 0% |
| `awin-promoradar-sync` | **STOPPED** | 25m | 1 | 0MB | 0% |
| `promoradar-ssr` | **ONLINE** | 116m | 14 | 219.9MB | 24.8% |
| `promoradar-blog-daily` | **STOPPED** | 1345m | 1 | 0MB | 0% |
| `promoradar-blog-weekly` | **STOPPED** | 8485m | 11 | 0MB | 0% |
| `promoradar-blog-monthly` | **STOPPED** | 9134m | 11 | 0MB | 0% |
| `promoradar-blog-guide` | **STOPPED** | 1165m | 0 | 0MB | 0% |
| `promoradar-link-audit` | **ONLINE** | 115m | 2 | 64.9MB | 0.7% |

---

## 5. SQLite Content Queue Telemetry (`content_queue_v2`)
- **Queue Metrics:** `TOTAL:4043;DIRTY_MARKDOWN:0;STATUS:{'APPROVED': 30, 'CANCELLED': 43, 'DISPATCHED': 3886, 'POSTED': 43, 'REJECTED': 31, 'pending': 10}`
- **Markdown Bold Sanity Check:** 0 raw `**` in Twitter feeds.

---

## 6. Recent Git Commits on `promoradar-portal`
```text
b9d48e3c feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
32f8cdda chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
7beb8b40 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
2c433035 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
c4da6711 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
d7240b9f chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
0bc32065 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
c3729c00 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
0d6ef5bf feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
d0b867d4 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
```

---
*Note: This snapshot is continuously synced with Google Drive (`affiliate` folder: `1XFVlk8CUeiHCJZJsRAc0Shbw3z-fFw7_`) and GitHub.*
