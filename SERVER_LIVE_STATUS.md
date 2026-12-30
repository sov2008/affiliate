# PromoRadar & FlirtCheck — Production Server Live Status Snapshot
*Generated automatically by `sync_ecosystem_state.cjs` at: 2026-12-30T19:22:50.003Z*

---

## 1. High-Level System Architecture & Live Releases
- **Target Host:** DigitalOcean Droplet `77.216.184.165` (Frankfurt / Ubuntu 24.04 LTS)
- **Active Git Commit:** `5b45b4ff193d19aa407556aa5646dd4ecc2d6d1a` (Branch: `promoradar-portal`)
- **PromoRadar Active Release:** `none`
- **FlirtCheck Active Release:** `/var/www/flirtcheck.site/releases/rel_1798631062079`
- **Local Working Tree:** `?? blog/public/images/posts/ghost-banning-and-feed-throttling-forensic-analysis-of-shadowban--3388.webp
?? blog/src/content/posts/ghost-banning-and-feed-throttling-forensic-analysis-of-shadowban--3388.md`

---

## 2. HTTPS Availability & Latency Matrix
| Service | Target URL | HTTP Status | Response Time | Content Size |
|---|---|:---:|:---:|:---:|
| **PromoRadar** | `https://promoradar.store/` | **200** | 4250ms | 528.5 KB |
| **PromoRadar** | `https://promoradar.store/llms.txt` | **200** | 621ms | 6.9 KB |
| **FlirtCheck** | `https://flirtcheck.site/` | **200** | 1605ms | 523.1 KB |
| **FlirtCheck** | `https://flirtcheck.site/llms.txt` | **200** | 1039ms | 44.5 KB |

---

## 3. Server Resource Telemetry
### RAM Allocation (`free -m`)
```text
total        used        free      shared  buff/cache   available
Mem:           11960        1481       10307          39         471       10478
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
| `pm2-logrotate` | **ONLINE** | 629m | 0 | 79.7MB | 1.1% |
| `affiliate-scheduler` | **ONLINE** | 629m | 0 | 125.9MB | 0.7% |
| `affiliate-health-monitor` | **WAITING RESTART** | 0m | 2483 | 0MB | 0% |
| `cpa-keepalive` | **ONLINE** | 629m | 0 | 120.4MB | 1.5% |
| `blog-syndication` | **ONLINE** | 0m | 11927 | 64.6MB | 0% |
| `cj-promoradar-sync` | **ONLINE** | 629m | 0 | 71.3MB | 0.8% |
| `admitad-auto-applier` | **STOPPED** | 23m | 0 | 0MB | 0% |
| `awin-auto-applier` | **STOPPED** | 23m | 0 | 0MB | 0% |
| `awin-promoradar-sync` | **STOPPED** | 23m | 1 | 0MB | 0% |
| `promoradar-ssr` | **ONLINE** | 25m | 3 | 161.1MB | 18.9% |
| `promoradar-blog-daily` | **STOPPED** | 2183m | 1 | 0MB | 0% |
| `promoradar-blog-weekly` | **ONLINE** | 629m | 0 | 73.0MB | 0.8% |
| `promoradar-blog-monthly` | **STOPPED** | 14292m | 11 | 0MB | 0% |
| `promoradar-blog-guide` | **STOPPED** | 563m | 0 | 0MB | 0% |
| `promoradar-link-audit` | **ONLINE** | 629m | 0 | 70.7MB | 1.1% |

---

## 5. SQLite Content Queue Telemetry (`content_queue_v2`)
- **Queue Metrics:** `TOTAL:4047;DIRTY_MARKDOWN:0;STATUS:{'APPROVED': 30, 'CANCELLED': 43, 'DISPATCHED': 3886, 'POSTED': 43, 'REJECTED': 31, 'pending': 14}`
- **Markdown Bold Sanity Check:** 0 raw `**` in Twitter feeds.

---

## 6. Recent Git Commits on `promoradar-portal`
```text
5b45b4ff chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
0ba622b1 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
7290bf49 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
b6f3a70b feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
1e20cd54 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
fb0d09b4 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
9d6be66e feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
e8a4b523 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
ef9fb557 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
0fbf378c feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
```

---
*Note: This snapshot is continuously synced with Google Drive (`affiliate` folder: `1XFVlk8CUeiHCJZJsRAc0Shbw3z-fFw7_`) and GitHub.*
