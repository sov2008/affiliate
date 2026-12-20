# PromoRadar & FlirtCheck — Production Server Live Status Snapshot
*Generated automatically by `sync_ecosystem_state.cjs` at: 2026-12-20T17:09:13.532Z*

---

## 1. High-Level System Architecture & Live Releases
- **Target Host:** DigitalOcean Droplet `77.216.184.165` (Frankfurt / Ubuntu 24.04 LTS)
- **Active Git Commit:** `53736e1d31d7cb51569efe5920e979d0923f9f5c` (Branch: `promoradar-portal`)
- **PromoRadar Active Release:** `none`
- **FlirtCheck Active Release:** `/var/www/flirtcheck.site/releases/rel_1797760878125`
- **Local Working Tree:** `?? blog/public/images/posts/ghost-banning-and-feed-throttling-forensic-analysis-of-shadowban--5418.webp
?? blog/src/content/posts/ghost-banning-and-feed-throttling-forensic-analysis-of-shadowban--5418.md`

---

## 2. HTTPS Availability & Latency Matrix
| Service | Target URL | HTTP Status | Response Time | Content Size |
|---|---|:---:|:---:|:---:|
| **PromoRadar** | `https://promoradar.store/` | **200** | 3567ms | 881.9 KB |
| **PromoRadar** | `https://promoradar.store/llms.txt` | **200** | 566ms | 7.0 KB |
| **FlirtCheck** | `https://flirtcheck.site/` | **200** | 1232ms | 439.2 KB |
| **FlirtCheck** | `https://flirtcheck.site/llms.txt` | **200** | 618ms | 34.9 KB |

---

## 3. Server Resource Telemetry
### RAM Allocation (`free -m`)
```text
total        used        free      shared  buff/cache   available
Mem:           11960        6822        4061          60        1475        5137
Swap:           2047           0        2047
```

### Disk Usage (`df -h /`)
```text
Filesystem      Size  Used Avail Use% Mounted on
/dev/sda1        96G   21G   76G  21% /
```

---

## 4. PM2 Daemon Fleet Status
| Daemon Name | Status | Uptime | Restarts | Memory | CPU |
|---|:---:|:---:|:---:|:---:|:---:|
| `pm2-logrotate` | **ONLINE** | 6467m | 0 | 82.4MB | 0.3% |
| `affiliate-scheduler` | **ONLINE** | 6467m | 0 | 191.7MB | 0.3% |
| `affiliate-health-monitor` | **ONLINE** | 6467m | 0 | 84.0MB | 0.2% |
| `affiliate-telegram-bot` | **ONLINE** | 6467m | 0 | 99.4MB | 0.6% |
| `cpa-keepalive` | **ONLINE** | 6465m | 0 | 195.0MB | 0.3% |
| `blog-syndication` | **ONLINE** | 6465m | 0 | 99.3MB | 0.3% |
| `cj-promoradar-sync` | **ONLINE** | 6465m | 0 | 70.8MB | 0.2% |
| `admitad-auto-applier` | **STOPPED** | 9m | 0 | 0MB | 0% |
| `awin-auto-applier` | **STOPPED** | 9m | 0 | 0MB | 0% |
| `awin-promoradar-sync` | **STOPPED** | 9m | 0 | 0MB | 0% |
| `promoradar-ssr` | **ONLINE** | 34m | 64 | 180.9MB | 31.2% |

---

## 5. SQLite Content Queue Telemetry (`content_queue_v2`)
- **Queue Metrics:** `TOTAL:4033;DIRTY_MARKDOWN:0;STATUS:{'APPROVED': 61, 'CANCELLED': 43, 'DISPATCHED': 3886, 'POSTED': 43}`
- **Markdown Bold Sanity Check:** 0 raw `**` in Twitter feeds.

---

## 6. Recent Git Commits on `promoradar-portal`
```text
53736e1 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
5325d02 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
e336a3d chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
d22056f feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
19b01dd chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
6ae061b Merge branch 'promoradar-portal' of https://github.com/sov2008/affiliate into promoradar-portal
5ca66f6 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
d0c2de1 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
fe59124 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
2a4caf8 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
```

---
*Note: This snapshot is continuously synced with Google Drive (`affiliate` folder: `1XFVlk8CUeiHCJZJsRAc0Shbw3z-fFw7_`) and GitHub.*
