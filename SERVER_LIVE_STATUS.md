# PromoRadar & FlirtCheck — Production Server Live Status Snapshot
*Generated automatically by `sync_ecosystem_state.cjs` at: 2026-12-25T18:39:36.291Z*

---

## 1. High-Level System Architecture & Live Releases
- **Target Host:** DigitalOcean Droplet `77.216.184.165` (Frankfurt / Ubuntu 24.04 LTS)
- **Active Git Commit:** `d0b867d49015d01973724474966f5458062cf8d4` (Branch: `promoradar-portal`)
- **PromoRadar Active Release:** `none`
- **FlirtCheck Active Release:** `/var/www/flirtcheck.site/releases/rel_1798198060710`
- **Local Working Tree:** `?? blog/public/images/posts/ghost-banning-and-feed-throttling-forensic-analysis-of-shadowban--0856.webp
?? blog/src/content/posts/ghost-banning-and-feed-throttling-forensic-analysis-of-shadowban--0856.md`

---

## 2. HTTPS Availability & Latency Matrix
| Service | Target URL | HTTP Status | Response Time | Content Size |
|---|---|:---:|:---:|:---:|
| **PromoRadar** | `https://promoradar.store/` | **200** | 2480ms | 528.3 KB |
| **PromoRadar** | `https://promoradar.store/llms.txt` | **200** | 506ms | 6.9 KB |
| **FlirtCheck** | `https://flirtcheck.site/` | **200** | 1224ms | 482.9 KB |
| **FlirtCheck** | `https://flirtcheck.site/llms.txt` | **200** | 770ms | 39.9 KB |

---

## 3. Server Resource Telemetry
### RAM Allocation (`free -m`)
```text
total        used        free      shared  buff/cache   available
Mem:           11960        6692        5088           5         582        5267
Swap:           2047         218        1829
```

### Disk Usage (`df -h /`)
```text
Filesystem      Size  Used Avail Use% Mounted on
/dev/sda1        96G   23G   74G  24% /
```

---

## 4. PM2 Daemon Fleet Status
| Daemon Name | Status | Uptime | Restarts | Memory | CPU |
|---|:---:|:---:|:---:|:---:|:---:|
| `pm2-logrotate` | **ONLINE** | 793m | 0 | 80.5MB | 0.3% |
| `affiliate-scheduler` | **ONLINE** | 793m | 0 | 126.1MB | 0.3% |
| `affiliate-health-monitor` | **ONLINE** | 793m | 0 | 84.4MB | 0.3% |
| `cpa-keepalive` | **ONLINE** | 793m | 0 | 121.8MB | 0.4% |
| `blog-syndication` | **ONLINE** | 0m | 15183 | 49.7MB | 0% |
| `cj-promoradar-sync` | **ONLINE** | 793m | 0 | 70.3MB | 0.3% |
| `admitad-auto-applier` | **STOPPED** | 40m | 0 | 0MB | 0% |
| `awin-auto-applier` | **STOPPED** | 40m | 0 | 0MB | 0% |
| `awin-promoradar-sync` | **STOPPED** | 100m | 1 | 0MB | 0% |
| `promoradar-ssr` | **ONLINE** | 32m | 4 | 177.8MB | 7.8% |
| `promoradar-blog-daily` | **ONLINE** | 700m | 0 | 73.5MB | 0.2% |
| `promoradar-blog-weekly` | **STOPPED** | 6400m | 11 | 0MB | 0% |
| `promoradar-blog-monthly` | **STOPPED** | 7049m | 11 | 0MB | 0% |
| `promoradar-blog-guide` | **STOPPED** | 3400m | 0 | 0MB | 0% |
| `promoradar-link-audit` | **ONLINE** | 793m | 0 | 70.3MB | 0.2% |

---

## 5. SQLite Content Queue Telemetry (`content_queue_v2`)
- **Queue Metrics:** `TOTAL:4042;DIRTY_MARKDOWN:0;STATUS:{'APPROVED': 30, 'CANCELLED': 43, 'DISPATCHED': 3886, 'POSTED': 43, 'REJECTED': 31, 'pending': 9}`
- **Markdown Bold Sanity Check:** 0 raw `**` in Twitter feeds.

---

## 6. Recent Git Commits on `promoradar-portal`
```text
d0b867d4 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
c6047b3f feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
c678d7bf chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
47300c30 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
9c132ffa chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
0a6ddfaa feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
b88f6f3f chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
227b3a97 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
29a590e2 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
1617a1ac feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
```

---
*Note: This snapshot is continuously synced with Google Drive (`affiliate` folder: `1XFVlk8CUeiHCJZJsRAc0Shbw3z-fFw7_`) and GitHub.*
