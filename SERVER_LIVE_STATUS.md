# PromoRadar & FlirtCheck — Production Server Live Status Snapshot
*Generated automatically by `sync_ecosystem_state.cjs` at: 2026-12-26T17:38:05.674Z*

---

## 1. High-Level System Architecture & Live Releases
- **Target Host:** DigitalOcean Droplet `77.216.184.165` (Frankfurt / Ubuntu 24.04 LTS)
- **Active Git Commit:** `2c433035e2734dafe22ac3f044dc8b9c4975f14f` (Branch: `promoradar-portal`)
- **PromoRadar Active Release:** `none`
- **FlirtCheck Active Release:** `/var/www/flirtcheck.site/releases/rel_1798282493214`
- **Local Working Tree:** `?? blog/public/images/posts/ghost-banning-and-feed-throttling-forensic-analysis-of-shadowban--5383.webp
?? blog/src/content/posts/ghost-banning-and-feed-throttling-forensic-analysis-of-shadowban--5383.md`

---

## 2. HTTPS Availability & Latency Matrix
| Service | Target URL | HTTP Status | Response Time | Content Size |
|---|---|:---:|:---:|:---:|
| **PromoRadar** | `https://promoradar.store/` | **200** | 3011ms | 528.3 KB |
| **PromoRadar** | `https://promoradar.store/llms.txt` | **200** | 556ms | 6.9 KB |
| **FlirtCheck** | `https://flirtcheck.site/` | **200** | 1201ms | 492.1 KB |
| **FlirtCheck** | `https://flirtcheck.site/llms.txt` | **200** | 753ms | 40.9 KB |

---

## 3. Server Resource Telemetry
### RAM Allocation (`free -m`)
```text
total        used        free      shared  buff/cache   available
Mem:           11960        8211        3566           6         589        3748
Swap:           2047         216        1831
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
| `pm2-logrotate` | **ONLINE** | 2171m | 0 | 81.2MB | 0.5% |
| `affiliate-scheduler` | **ONLINE** | 2171m | 0 | 126.5MB | 0.6% |
| `affiliate-health-monitor` | **ONLINE** | 2171m | 0 | 84.7MB | 0.4% |
| `cpa-keepalive` | **ONLINE** | 2171m | 0 | 124.9MB | 0.5% |
| `blog-syndication` | **ONLINE** | 0m | 41316 | 63.1MB | 0% |
| `cj-promoradar-sync` | **ONLINE** | 2171m | 0 | 70.6MB | 0.4% |
| `admitad-auto-applier` | **STOPPED** | 38m | 0 | 0MB | 0% |
| `awin-auto-applier` | **STOPPED** | 38m | 0 | 0MB | 0% |
| `awin-promoradar-sync` | **STOPPED** | 38m | 1 | 0MB | 0% |
| `promoradar-ssr` | **ONLINE** | 26m | 11 | 181.0MB | 11.1% |
| `promoradar-blog-daily` | **STOPPED** | 638m | 1 | 0MB | 0% |
| `promoradar-blog-weekly` | **STOPPED** | 7778m | 11 | 0MB | 0% |
| `promoradar-blog-monthly` | **STOPPED** | 8427m | 11 | 0MB | 0% |
| `promoradar-blog-guide` | **STOPPED** | 458m | 0 | 0MB | 0% |
| `promoradar-link-audit` | **ONLINE** | 848m | 1 | 72.3MB | 0.3% |

---

## 5. SQLite Content Queue Telemetry (`content_queue_v2`)
- **Queue Metrics:** `TOTAL:4043;DIRTY_MARKDOWN:0;STATUS:{'APPROVED': 30, 'CANCELLED': 43, 'DISPATCHED': 3886, 'POSTED': 43, 'REJECTED': 31, 'pending': 10}`
- **Markdown Bold Sanity Check:** 0 raw `**` in Twitter feeds.

---

## 6. Recent Git Commits on `promoradar-portal`
```text
2c433035 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
c4da6711 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
d7240b9f chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
0bc32065 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
c3729c00 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
0d6ef5bf feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
d0b867d4 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
c6047b3f feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
c678d7bf chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
47300c30 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
```

---
*Note: This snapshot is continuously synced with Google Drive (`affiliate` folder: `1XFVlk8CUeiHCJZJsRAc0Shbw3z-fFw7_`) and GitHub.*
