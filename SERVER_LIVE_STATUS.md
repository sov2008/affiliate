# PromoRadar & FlirtCheck — Production Server Live Status Snapshot
*Generated automatically by `sync_ecosystem_state.cjs` at: 2026-12-27T11:04:20.756Z*

---

## 1. High-Level System Architecture & Live Releases
- **Target Host:** DigitalOcean Droplet `77.216.184.165` (Frankfurt / Ubuntu 24.04 LTS)
- **Active Git Commit:** `cf9c59b24d5eed0a62634a7c1c70578b8c0e7bb9` (Branch: `promoradar-portal`)
- **PromoRadar Active Release:** `none`
- **FlirtCheck Active Release:** `/var/www/flirtcheck.site/releases/rel_1798327901125`
- **Local Working Tree:** `?? blog/public/images/posts/ghost-banning-and-feed-throttling-forensic-analysis-of-shadowban--1974.webp
?? blog/src/content/posts/ghost-banning-and-feed-throttling-forensic-analysis-of-shadowban--1974.md`

---

## 2. HTTPS Availability & Latency Matrix
| Service | Target URL | HTTP Status | Response Time | Content Size |
|---|---|:---:|:---:|:---:|
| **PromoRadar** | `https://promoradar.store/` | **200** | 3304ms | 528.3 KB |
| **PromoRadar** | `https://promoradar.store/llms.txt` | **200** | 563ms | 6.9 KB |
| **FlirtCheck** | `https://flirtcheck.site/` | **200** | 1244ms | 498.2 KB |
| **FlirtCheck** | `https://flirtcheck.site/llms.txt` | **200** | 792ms | 41.5 KB |

---

## 3. Server Resource Telemetry
### RAM Allocation (`free -m`)
```text
total        used        free      shared  buff/cache   available
Mem:           11960        9148        2209           6        1015        2812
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
| `pm2-logrotate` | **ONLINE** | 3217m | 0 | 81.6MB | 0% |
| `affiliate-scheduler` | **ONLINE** | 3217m | 0 | 126.5MB | 0% |
| `affiliate-health-monitor` | **ONLINE** | 3217m | 0 | 84.7MB | 0% |
| `cpa-keepalive` | **ONLINE** | 3217m | 0 | 129.5MB | 0% |
| `blog-syndication` | **ONLINE** | 0m | 60510 | 51.9MB | 10.5% |
| `cj-promoradar-sync` | **ONLINE** | 3217m | 0 | 70.6MB | 0% |
| `admitad-auto-applier` | **STOPPED** | 4m | 0 | 0MB | 0% |
| `awin-auto-applier` | **STOPPED** | 4m | 0 | 0MB | 0% |
| `awin-promoradar-sync` | **STOPPED** | 4m | 1 | 0MB | 0% |
| `promoradar-ssr` | **ONLINE** | 11m | 16 | 177.7MB | 0% |
| `promoradar-blog-daily` | **STOPPED** | 244m | 1 | 0MB | 0% |
| `promoradar-blog-weekly` | **STOPPED** | 8824m | 11 | 0MB | 0% |
| `promoradar-blog-monthly` | **STOPPED** | 9473m | 11 | 0MB | 0% |
| `promoradar-blog-guide` | **STOPPED** | 1504m | 0 | 0MB | 0% |
| `promoradar-link-audit` | **ONLINE** | 454m | 2 | 69.3MB | 0% |

---

## 5. SQLite Content Queue Telemetry (`content_queue_v2`)
- **Queue Metrics:** `TOTAL:4044;DIRTY_MARKDOWN:0;STATUS:{'APPROVED': 30, 'CANCELLED': 43, 'DISPATCHED': 3886, 'POSTED': 43, 'REJECTED': 31, 'pending': 11}`
- **Markdown Bold Sanity Check:** 0 raw `**` in Twitter feeds.

---

## 6. Recent Git Commits on `promoradar-portal`
```text
cf9c59b2 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
b9d48e3c feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
32f8cdda chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
7beb8b40 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
2c433035 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
c4da6711 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
d7240b9f chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
0bc32065 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
c3729c00 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
0d6ef5bf feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
```

---
*Note: This snapshot is continuously synced with Google Drive (`affiliate` folder: `1XFVlk8CUeiHCJZJsRAc0Shbw3z-fFw7_`) and GitHub.*
