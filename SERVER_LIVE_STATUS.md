# PromoRadar & FlirtCheck — Production Server Live Status Snapshot
*Generated automatically by `sync_ecosystem_state.cjs` at: 2026-12-31T00:59:09.793Z*

---

## 1. High-Level System Architecture & Live Releases
- **Target Host:** DigitalOcean Droplet `77.216.184.165` (Frankfurt / Ubuntu 24.04 LTS)
- **Active Git Commit:** `e94bab0f0871aeb53ff654a9777d6b0b45a70017` (Branch: `promoradar-portal`)
- **PromoRadar Active Release:** `none`
- **FlirtCheck Active Release:** `/var/www/flirtcheck.site/releases/rel_1798658559247`
- **Local Working Tree:** `?? blog/public/images/posts/ghost-banning-and-feed-throttling-forensic-analysis-of-shadowban--7396.webp
?? blog/src/content/posts/ghost-banning-and-feed-throttling-forensic-analysis-of-shadowban--7396.md`

---

## 2. HTTPS Availability & Latency Matrix
| Service | Target URL | HTTP Status | Response Time | Content Size |
|---|---|:---:|:---:|:---:|
| **PromoRadar** | `https://promoradar.store/` | **200** | 2804ms | 528.7 KB |
| **PromoRadar** | `https://promoradar.store/llms.txt` | **200** | 511ms | 6.9 KB |
| **FlirtCheck** | `https://flirtcheck.site/` | **200** | 1063ms | 526.1 KB |
| **FlirtCheck** | `https://flirtcheck.site/llms.txt` | **200** | 703ms | 44.8 KB |

---

## 3. Server Resource Telemetry
### RAM Allocation (`free -m`)
```text
total        used        free      shared  buff/cache   available
Mem:           11960        1624        9848          39         794       10335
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
| `pm2-logrotate` | **ONLINE** | 965m | 0 | 80.7MB | 0.3% |
| `affiliate-scheduler` | **ONLINE** | 965m | 0 | 125.9MB | 0.3% |
| `affiliate-health-monitor` | **WAITING RESTART** | 0m | 3804 | 0MB | 0% |
| `cpa-keepalive` | **ONLINE** | 965m | 0 | 120.6MB | 0.4% |
| `blog-syndication` | **ONLINE** | 0m | 18238 | 63.1MB | 0% |
| `cj-promoradar-sync` | **ONLINE** | 965m | 0 | 71.6MB | 0.2% |
| `admitad-auto-applier` | **STOPPED** | 59m | 0 | 0MB | 0% |
| `awin-auto-applier` | **STOPPED** | 59m | 0 | 0MB | 0% |
| `awin-promoradar-sync` | **STOPPED** | 119m | 1 | 0MB | 0% |
| `promoradar-ssr` | **ONLINE** | 11m | 5 | 157.8MB | 19.6% |
| `promoradar-blog-daily` | **STOPPED** | 2519m | 1 | 0MB | 0% |
| `promoradar-blog-weekly` | **ONLINE** | 965m | 0 | 73.1MB | 0.2% |
| `promoradar-blog-monthly` | **STOPPED** | 14628m | 11 | 0MB | 0% |
| `promoradar-blog-guide` | **STOPPED** | 899m | 0 | 0MB | 0% |
| `promoradar-link-audit` | **ONLINE** | 965m | 0 | 70.7MB | 0.2% |

---

## 5. SQLite Content Queue Telemetry (`content_queue_v2`)
- **Queue Metrics:** `TOTAL:4047;DIRTY_MARKDOWN:0;STATUS:{'APPROVED': 30, 'CANCELLED': 43, 'DISPATCHED': 3886, 'POSTED': 43, 'REJECTED': 31, 'pending': 14}`
- **Markdown Bold Sanity Check:** 0 raw `**` in Twitter feeds.

---

## 6. Recent Git Commits on `promoradar-portal`
```text
e94bab0f chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
169d50a2 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
5b45b4ff chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
0ba622b1 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
7290bf49 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
b6f3a70b feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
1e20cd54 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
fb0d09b4 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
9d6be66e feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
e8a4b523 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
```

---
*Note: This snapshot is continuously synced with Google Drive (`affiliate` folder: `1XFVlk8CUeiHCJZJsRAc0Shbw3z-fFw7_`) and GitHub.*
