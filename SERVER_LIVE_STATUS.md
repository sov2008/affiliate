# PromoRadar & FlirtCheck — Production Server Live Status Snapshot
*Generated automatically by `sync_ecosystem_state.cjs` at: 2026-12-30T11:44:27.284Z*

---

## 1. High-Level System Architecture & Live Releases
- **Target Host:** DigitalOcean Droplet `77.216.184.165` (Frankfurt / Ubuntu 24.04 LTS)
- **Active Git Commit:** `7290bf49f5e51c837e26c953a3caff54369ae30b` (Branch: `promoradar-portal`)
- **PromoRadar Active Release:** `none`
- **FlirtCheck Active Release:** `/var/www/flirtcheck.site/releases/rel_1798593507221`
- **Local Working Tree:** `?? blog/public/images/posts/ghost-banning-and-feed-throttling-forensic-analysis-of-shadowban--3797.webp
?? blog/src/content/posts/ghost-banning-and-feed-throttling-forensic-analysis-of-shadowban--3797.md`

---

## 2. HTTPS Availability & Latency Matrix
| Service | Target URL | HTTP Status | Response Time | Content Size |
|---|---|:---:|:---:|:---:|
| **PromoRadar** | `https://promoradar.store/` | **200** | 2563ms | 528.5 KB |
| **PromoRadar** | `https://promoradar.store/llms.txt` | **200** | 544ms | 6.9 KB |
| **FlirtCheck** | `https://flirtcheck.site/` | **200** | 1246ms | 520.0 KB |
| **FlirtCheck** | `https://flirtcheck.site/llms.txt` | **200** | 810ms | 44.1 KB |

---

## 3. Server Resource Telemetry
### RAM Allocation (`free -m`)
```text
total        used        free      shared  buff/cache   available
Mem:           11960        1165       10318          38         778       10794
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
| `pm2-logrotate` | **ONLINE** | 171m | 0 | 79.1MB | 0% |
| `affiliate-scheduler` | **ONLINE** | 171m | 0 | 120.5MB | 0% |
| `affiliate-health-monitor` | **WAITING RESTART** | 0m | 680 | 0MB | 0% |
| `cpa-keepalive` | **ONLINE** | 171m | 0 | 119.2MB | 0% |
| `blog-syndication` | **ONLINE** | 0m | 3275 | 64.9MB | 0.8% |
| `cj-promoradar-sync` | **ONLINE** | 171m | 0 | 65.7MB | 0.8% |
| `admitad-auto-applier` | **STOPPED** | 44m | 0 | 0MB | 0% |
| `awin-auto-applier` | **STOPPED** | 44m | 0 | 0MB | 0% |
| `awin-promoradar-sync` | **STOPPED** | 44m | 1 | 0MB | 0% |
| `promoradar-ssr` | **ONLINE** | 14m | 1 | 160.1MB | 0% |
| `promoradar-blog-daily` | **STOPPED** | 1724m | 1 | 0MB | 0% |
| `promoradar-blog-weekly` | **ONLINE** | 171m | 0 | 67.1MB | 0% |
| `promoradar-blog-monthly` | **STOPPED** | 13833m | 11 | 0MB | 0% |
| `promoradar-blog-guide` | **STOPPED** | 104m | 0 | 0MB | 0% |
| `promoradar-link-audit` | **ONLINE** | 171m | 0 | 65.0MB | 0% |

---

## 5. SQLite Content Queue Telemetry (`content_queue_v2`)
- **Queue Metrics:** `TOTAL:4047;DIRTY_MARKDOWN:0;STATUS:{'APPROVED': 30, 'CANCELLED': 43, 'DISPATCHED': 3886, 'POSTED': 43, 'REJECTED': 31, 'pending': 14}`
- **Markdown Bold Sanity Check:** 0 raw `**` in Twitter feeds.

---

## 6. Recent Git Commits on `promoradar-portal`
```text
7290bf49 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
b6f3a70b feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
1e20cd54 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
fb0d09b4 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
9d6be66e feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
e8a4b523 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
ef9fb557 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
0fbf378c feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
3b950945 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
78de63f2 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
```

---
*Note: This snapshot is continuously synced with Google Drive (`affiliate` folder: `1XFVlk8CUeiHCJZJsRAc0Shbw3z-fFw7_`) and GitHub.*
