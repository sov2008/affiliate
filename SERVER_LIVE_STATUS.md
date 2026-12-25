# PromoRadar & FlirtCheck — Production Server Live Status Snapshot
*Generated automatically by `sync_ecosystem_state.cjs` at: 2026-12-25T11:27:45.624Z*

---

## 1. High-Level System Architecture & Live Releases
- **Target Host:** DigitalOcean Droplet `77.216.184.165` (Frankfurt / Ubuntu 24.04 LTS)
- **Active Git Commit:** `c678d7bf366f334cc50def2c567d7723bb6c35bd` (Branch: `promoradar-portal`)
- **PromoRadar Active Release:** `none`
- **FlirtCheck Active Release:** `/var/www/flirtcheck.site/releases/rel_1798156975107`
- **Local Working Tree:** `?? blog/public/images/posts/ghost-banning-and-feed-throttling-forensic-analysis-of-shadowban--3910.webp
?? blog/src/content/posts/ghost-banning-and-feed-throttling-forensic-analysis-of-shadowban--3910.md`

---

## 2. HTTPS Availability & Latency Matrix
| Service | Target URL | HTTP Status | Response Time | Content Size |
|---|---|:---:|:---:|:---:|
| **PromoRadar** | `https://promoradar.store/` | **200** | 2373ms | 528.3 KB |
| **PromoRadar** | `https://promoradar.store/llms.txt` | **200** | 535ms | 6.9 KB |
| **FlirtCheck** | `https://flirtcheck.site/` | **200** | 1276ms | 479.7 KB |
| **FlirtCheck** | `https://flirtcheck.site/llms.txt` | **200** | 852ms | 39.6 KB |

---

## 3. Server Resource Telemetry
### RAM Allocation (`free -m`)
```text
total        used        free      shared  buff/cache   available
Mem:           11960        6423        5117           4         825        5537
Swap:           2047         219        1828
```

### Disk Usage (`df -h /`)
```text
Filesystem      Size  Used Avail Use% Mounted on
/dev/sda1        96G   22G   74G  23% /
```

---

## 4. PM2 Daemon Fleet Status
| Daemon Name | Status | Uptime | Restarts | Memory | CPU |
|---|:---:|:---:|:---:|:---:|:---:|
| `pm2-logrotate` | **ONLINE** | 361m | 0 | 79.9MB | 0.4% |
| `affiliate-scheduler` | **ONLINE** | 361m | 0 | 122.9MB | 0.2% |
| `affiliate-health-monitor` | **ONLINE** | 361m | 0 | 81.3MB | 0.2% |
| `cpa-keepalive` | **ONLINE** | 361m | 0 | 121.0MB | 0.5% |
| `blog-syndication` | **ONLINE** | 0m | 6927 | 62.8MB | 0% |
| `cj-promoradar-sync` | **ONLINE** | 361m | 0 | 67.2MB | 0.1% |
| `admitad-auto-applier` | **STOPPED** | 28m | 0 | 0MB | 0% |
| `awin-auto-applier` | **STOPPED** | 28m | 0 | 0MB | 0% |
| `awin-promoradar-sync` | **STOPPED** | 28m | 1 | 0MB | 0% |
| `promoradar-ssr` | **ONLINE** | 9m | 2 | 157.3MB | 18.7% |
| `promoradar-blog-daily` | **ONLINE** | 268m | 0 | 69.3MB | 0.1% |
| `promoradar-blog-weekly` | **STOPPED** | 5968m | 11 | 0MB | 0% |
| `promoradar-blog-monthly` | **STOPPED** | 6617m | 11 | 0MB | 0% |
| `promoradar-blog-guide` | **STOPPED** | 2968m | 0 | 0MB | 0% |
| `promoradar-link-audit` | **ONLINE** | 361m | 0 | 67.2MB | 0.1% |

---

## 5. SQLite Content Queue Telemetry (`content_queue_v2`)
- **Queue Metrics:** `TOTAL:4042;DIRTY_MARKDOWN:0;STATUS:{'APPROVED': 30, 'CANCELLED': 43, 'DISPATCHED': 3886, 'POSTED': 43, 'REJECTED': 31, 'pending': 9}`
- **Markdown Bold Sanity Check:** 0 raw `**` in Twitter feeds.

---

## 6. Recent Git Commits on `promoradar-portal`
```text
c678d7bf chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
47300c30 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
9c132ffa chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
0a6ddfaa feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
b88f6f3f chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
227b3a97 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
29a590e2 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
1617a1ac feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
d66deab4 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
05552c80 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
```

---
*Note: This snapshot is continuously synced with Google Drive (`affiliate` folder: `1XFVlk8CUeiHCJZJsRAc0Shbw3z-fFw7_`) and GitHub.*
