# PromoRadar & FlirtCheck — Production Server Live Status Snapshot
*Generated automatically by `sync_ecosystem_state.cjs` at: 2026-12-27T17:58:28.705Z*

---

## 1. High-Level System Architecture & Live Releases
- **Target Host:** DigitalOcean Droplet `77.216.184.165` (Frankfurt / Ubuntu 24.04 LTS)
- **Active Git Commit:** `14c2ed3afbc3aaf8a5f33ff03086bf6907601051` (Branch: `promoradar-portal`)
- **PromoRadar Active Release:** `none`
- **FlirtCheck Active Release:** `/var/www/flirtcheck.site/releases/rel_1798369454917`
- **Local Working Tree:** `?? blog/public/images/posts/ghost-banning-and-feed-throttling-forensic-analysis-of-shadowban--9657.webp
?? blog/src/content/posts/ghost-banning-and-feed-throttling-forensic-analysis-of-shadowban--9657.md`

---

## 2. HTTPS Availability & Latency Matrix
| Service | Target URL | HTTP Status | Response Time | Content Size |
|---|---|:---:|:---:|:---:|
| **PromoRadar** | `https://promoradar.store/` | **200** | 3448ms | 528.3 KB |
| **PromoRadar** | `https://promoradar.store/llms.txt` | **200** | 513ms | 6.9 KB |
| **FlirtCheck** | `https://flirtcheck.site/` | **200** | 1172ms | 501.4 KB |
| **FlirtCheck** | `https://flirtcheck.site/llms.txt` | **200** | 710ms | 41.9 KB |

---

## 3. Server Resource Telemetry
### RAM Allocation (`free -m`)
```text
total        used        free      shared  buff/cache   available
Mem:           11960        9071        2526           6         773        2888
Swap:           2047         215        1832
```

### Disk Usage (`df -h /`)
```text
Filesystem      Size  Used Avail Use% Mounted on
/dev/sda1        96G   25G   72G  26% /
```

---

## 4. PM2 Daemon Fleet Status
| Daemon Name | Status | Uptime | Restarts | Memory | CPU |
|---|:---:|:---:|:---:|:---:|:---:|
| `pm2-logrotate` | **ONLINE** | 3631m | 0 | 81.7MB | 0.7% |
| `affiliate-scheduler` | **ONLINE** | 3631m | 0 | 126.5MB | 0.2% |
| `affiliate-health-monitor` | **ONLINE** | 3631m | 0 | 84.7MB | 0.4% |
| `cpa-keepalive` | **ONLINE** | 3631m | 0 | 129.4MB | 1.1% |
| `blog-syndication` | **ONLINE** | 0m | 68215 | 60.7MB | 0% |
| `cj-promoradar-sync` | **ONLINE** | 3631m | 0 | 70.6MB | 0.2% |
| `admitad-auto-applier` | **STOPPED** | 58m | 0 | 0MB | 0% |
| `awin-auto-applier` | **STOPPED** | 58m | 0 | 0MB | 0% |
| `awin-promoradar-sync` | **STOPPED** | 58m | 1 | 0MB | 0% |
| `promoradar-ssr` | **ONLINE** | 297m | 17 | 242.5MB | 58.6% |
| `promoradar-blog-daily` | **STOPPED** | 658m | 1 | 0MB | 0% |
| `promoradar-blog-weekly` | **STOPPED** | 9238m | 11 | 0MB | 0% |
| `promoradar-blog-monthly` | **STOPPED** | 9888m | 11 | 0MB | 0% |
| `promoradar-blog-guide` | **STOPPED** | 1918m | 0 | 0MB | 0% |
| `promoradar-link-audit` | **ONLINE** | 868m | 2 | 71.3MB | 0.2% |

---

## 5. SQLite Content Queue Telemetry (`content_queue_v2`)
- **Queue Metrics:** `TOTAL:4044;DIRTY_MARKDOWN:0;STATUS:{'APPROVED': 30, 'CANCELLED': 43, 'DISPATCHED': 3886, 'POSTED': 43, 'REJECTED': 31, 'pending': 11}`
- **Markdown Bold Sanity Check:** 0 raw `**` in Twitter feeds.

---

## 6. Recent Git Commits on `promoradar-portal`
```text
14c2ed3a chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
f6acdbab feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
cf9c59b2 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
b9d48e3c feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
32f8cdda chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
7beb8b40 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
2c433035 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
c4da6711 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
d7240b9f chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
0bc32065 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
```

---
*Note: This snapshot is continuously synced with Google Drive (`affiliate` folder: `1XFVlk8CUeiHCJZJsRAc0Shbw3z-fFw7_`) and GitHub.*
