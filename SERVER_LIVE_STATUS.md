# PromoRadar & FlirtCheck — Production Server Live Status Snapshot
*Generated automatically by `sync_ecosystem_state.cjs` at: 2026-12-31T05:58:08.381Z*

---

## 1. High-Level System Architecture & Live Releases
- **Target Host:** DigitalOcean Droplet `77.216.184.165` (Frankfurt / Ubuntu 24.04 LTS)
- **Active Git Commit:** `e1d32116b703c32a1f1b7e631afcdf1ed458dfe7` (Branch: `promoradar-portal`)
- **PromoRadar Active Release:** `none`
- **FlirtCheck Active Release:** `/var/www/flirtcheck.site/releases/rel_1798678744669`
- **Local Working Tree:** `M deals-portal/src/data/couponsData.ts`

---

## 2. HTTPS Availability & Latency Matrix
| Service | Target URL | HTTP Status | Response Time | Content Size |
|---|---|:---:|:---:|:---:|
| **PromoRadar** | `https://promoradar.store/` | **200** | 7623ms | 528.7 KB |
| **PromoRadar** | `https://promoradar.store/llms.txt` | **200** | 526ms | 6.9 KB |
| **FlirtCheck** | `https://flirtcheck.site/` | **200** | 1222ms | 529.2 KB |
| **FlirtCheck** | `https://flirtcheck.site/llms.txt` | **200** | 773ms | 45.2 KB |

---

## 3. Server Resource Telemetry
### RAM Allocation (`free -m`)
```text
total        used        free      shared  buff/cache   available
Mem:           11960        1894        9818          40         558       10065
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
| `pm2-logrotate` | **ONLINE** | 1264m | 0 | 80.8MB | 0.3% |
| `affiliate-scheduler` | **ONLINE** | 1264m | 0 | 126.4MB | 0.2% |
| `affiliate-health-monitor` | **WAITING RESTART** | 0m | 4987 | 0MB | 0% |
| `cpa-keepalive` | **ONLINE** | 1264m | 0 | 122.9MB | 0.3% |
| `blog-syndication` | **ONLINE** | 0m | 23995 | 64.4MB | 0% |
| `cj-promoradar-sync` | **ONLINE** | 1264m | 0 | 71.7MB | 0.2% |
| `admitad-auto-applier` | **STOPPED** | 58m | 0 | 0MB | 0% |
| `awin-auto-applier` | **STOPPED** | 58m | 0 | 0MB | 0% |
| `awin-promoradar-sync` | **STOPPED** | 58m | 1 | 0MB | 0% |
| `promoradar-ssr` | **ONLINE** | 310m | 5 | 224.7MB | 16.7% |
| `promoradar-blog-daily` | **STOPPED** | 2818m | 1 | 0MB | 0% |
| `promoradar-blog-weekly` | **ONLINE** | 1264m | 0 | 73.4MB | 0.2% |
| `promoradar-blog-monthly` | **STOPPED** | 14927m | 11 | 0MB | 0% |
| `promoradar-blog-guide` | **STOPPED** | 1198m | 0 | 0MB | 0% |
| `promoradar-link-audit` | **ONLINE** | 148m | 1 | 66.5MB | 0.2% |

---

## 5. SQLite Content Queue Telemetry (`content_queue_v2`)
- **Queue Metrics:** `TOTAL:4047;DIRTY_MARKDOWN:0;STATUS:{'APPROVED': 30, 'CANCELLED': 43, 'DISPATCHED': 3886, 'POSTED': 43, 'REJECTED': 31, 'pending': 14}`
- **Markdown Bold Sanity Check:** 0 raw `**` in Twitter feeds.

---

## 6. Recent Git Commits on `promoradar-portal`
```text
e1d32116 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
e94bab0f chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
169d50a2 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
5b45b4ff chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
0ba622b1 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
7290bf49 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
b6f3a70b feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
1e20cd54 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
fb0d09b4 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
9d6be66e feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
```

---
*Note: This snapshot is continuously synced with Google Drive (`affiliate` folder: `1XFVlk8CUeiHCJZJsRAc0Shbw3z-fFw7_`) and GitHub.*
