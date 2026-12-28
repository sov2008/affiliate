# PromoRadar & FlirtCheck — Production Server Live Status Snapshot
*Generated automatically by `sync_ecosystem_state.cjs` at: 2026-12-28T12:58:08.336Z*

---

## 1. High-Level System Architecture & Live Releases
- **Target Host:** DigitalOcean Droplet `77.216.184.165` (Frankfurt / Ubuntu 24.04 LTS)
- **Active Git Commit:** `3b950945b92d2a9f64d6023ce94743960b7ac2b4` (Branch: `promoradar-portal`)
- **PromoRadar Active Release:** `none`
- **FlirtCheck Active Release:** `/var/www/flirtcheck.site/releases/rel_1798414822527`
- **Local Working Tree:** `?? blog/public/images/posts/ghost-banning-and-feed-throttling-forensic-analysis-of-shadowban--1518.webp
?? blog/src/content/posts/ghost-banning-and-feed-throttling-forensic-analysis-of-shadowban--1518.md`

---

## 2. HTTPS Availability & Latency Matrix
| Service | Target URL | HTTP Status | Response Time | Content Size |
|---|---|:---:|:---:|:---:|
| **PromoRadar** | `https://promoradar.store/` | **200** | 3779ms | 528.3 KB |
| **PromoRadar** | `https://promoradar.store/llms.txt` | **200** | 606ms | 6.9 KB |
| **FlirtCheck** | `https://flirtcheck.site/` | **200** | 1490ms | 507.6 KB |
| **FlirtCheck** | `https://flirtcheck.site/llms.txt` | **200** | 991ms | 42.6 KB |

---

## 3. Server Resource Telemetry
### RAM Allocation (`free -m`)
```text
total        used        free      shared  buff/cache   available
Mem:           11960       10131        1189          11         948        1828
Swap:           2047         596        1451
```

### Disk Usage (`df -h /`)
```text
Filesystem      Size  Used Avail Use% Mounted on
/dev/sda1        96G   26G   71G  27% /
```

---

## 4. PM2 Daemon Fleet Status
| Daemon Name | Status | Uptime | Restarts | Memory | CPU |
|---|:---:|:---:|:---:|:---:|:---:|
| `pm2-logrotate` | **ONLINE** | 4771m | 0 | 74.8MB | 0.4% |
| `affiliate-scheduler` | **ONLINE** | 4771m | 0 | 85.8MB | 0.2% |
| `affiliate-health-monitor` | **ONLINE** | 4771m | 0 | 72.6MB | 0.2% |
| `cpa-keepalive` | **ONLINE** | 4771m | 0 | 107.5MB | 0.7% |
| `blog-syndication` | **ONLINE** | 0m | 88765 | 50.7MB | 0% |
| `cj-promoradar-sync` | **ONLINE** | 4771m | 0 | 63.1MB | 0.2% |
| `admitad-auto-applier` | **STOPPED** | 58m | 0 | 0MB | 0% |
| `awin-auto-applier` | **STOPPED** | 58m | 0 | 0MB | 0% |
| `awin-promoradar-sync` | **STOPPED** | 118m | 1 | 0MB | 0% |
| `promoradar-ssr` | **ONLINE** | 14m | 22 | 182.3MB | 31% |
| `promoradar-blog-daily` | **STOPPED** | 358m | 1 | 0MB | 0% |
| `promoradar-blog-weekly` | **ONLINE** | 298m | 11 | 68.3MB | 0.3% |
| `promoradar-blog-monthly` | **STOPPED** | 11027m | 11 | 0MB | 0% |
| `promoradar-blog-guide` | **STOPPED** | 3058m | 0 | 0MB | 0% |
| `promoradar-link-audit` | **ONLINE** | 568m | 3 | 59.6MB | 0.2% |

---

## 5. SQLite Content Queue Telemetry (`content_queue_v2`)
- **Queue Metrics:** `TOTAL:4045;DIRTY_MARKDOWN:0;STATUS:{'APPROVED': 30, 'CANCELLED': 43, 'DISPATCHED': 3886, 'POSTED': 43, 'REJECTED': 31, 'pending': 12}`
- **Markdown Bold Sanity Check:** 0 raw `**` in Twitter feeds.

---

## 6. Recent Git Commits on `promoradar-portal`
```text
3b950945 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
78de63f2 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
943fdfab chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
953d5bad feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
14c2ed3a chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
f6acdbab feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
cf9c59b2 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
b9d48e3c feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
32f8cdda chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
7beb8b40 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
```

---
*Note: This snapshot is continuously synced with Google Drive (`affiliate` folder: `1XFVlk8CUeiHCJZJsRAc0Shbw3z-fFw7_`) and GitHub.*
