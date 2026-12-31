# PromoRadar & FlirtCheck — Production Server Live Status Snapshot
*Generated automatically by `sync_ecosystem_state.cjs` at: 2026-12-31T12:07:18.826Z*

---

## 1. High-Level System Architecture & Live Releases
- **Target Host:** DigitalOcean Droplet `77.216.184.165` (Frankfurt / Ubuntu 24.04 LTS)
- **Active Git Commit:** `d6b5d5db95079a587871a4f53e52d44aed30186c` (Branch: `promoradar-portal`)
- **PromoRadar Active Release:** `none`
- **FlirtCheck Active Release:** `/var/www/flirtcheck.site/releases/rel_1798678744669`
- **Local Working Tree:** `?? blog/public/images/posts/ghost-banning-and-feed-throttling-forensic-analysis-of-shadowban--2488.webp
?? blog/src/content/posts/ghost-banning-and-feed-throttling-forensic-analysis-of-shadowban--2488.md`

---

## 2. HTTPS Availability & Latency Matrix
| Service | Target URL | HTTP Status | Response Time | Content Size |
|---|---|:---:|:---:|:---:|
| **PromoRadar** | `https://promoradar.store/` | **200** | 3052ms | 528.7 KB |
| **PromoRadar** | `https://promoradar.store/llms.txt` | **200** | 537ms | 6.9 KB |
| **FlirtCheck** | `https://flirtcheck.site/` | **200** | 1080ms | 529.2 KB |
| **FlirtCheck** | `https://flirtcheck.site/llms.txt` | **200** | 702ms | 45.2 KB |

---

## 3. Server Resource Telemetry
### RAM Allocation (`free -m`)
```text
total        used        free      shared  buff/cache   available
Mem:           11960        2219        9219          40         839        9741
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
| `pm2-logrotate` | **ONLINE** | 1634m | 0 | 80.9MB | 0.5% |
| `affiliate-scheduler` | **ONLINE** | 1633m | 0 | 126.4MB | 0.4% |
| `affiliate-health-monitor` | **WAITING RESTART** | 0m | 6440 | 0MB | 0% |
| `cpa-keepalive` | **ONLINE** | 1633m | 0 | 123.3MB | 0.4% |
| `blog-syndication` | **ONLINE** | 0m | 30976 | 27.8MB | 0% |
| `cj-promoradar-sync` | **ONLINE** | 1633m | 0 | 71.7MB | 0.4% |
| `admitad-auto-applier` | **STOPPED** | 7m | 0 | 0MB | 0% |
| `awin-auto-applier` | **STOPPED** | 7m | 0 | 0MB | 0% |
| `awin-promoradar-sync` | **STOPPED** | 67m | 1 | 0MB | 0% |
| `promoradar-ssr` | **ONLINE** | 18m | 7 | 165.9MB | 13.1% |
| `promoradar-blog-daily` | **ONLINE** | 307m | 1 | 69.8MB | 0.4% |
| `promoradar-blog-weekly` | **ONLINE** | 1633m | 0 | 73.4MB | 0.3% |
| `promoradar-blog-monthly` | **STOPPED** | 15296m | 11 | 0MB | 0% |
| `promoradar-blog-guide` | **STOPPED** | 1567m | 0 | 0MB | 0% |
| `promoradar-link-audit` | **ONLINE** | 517m | 1 | 70.9MB | 0.3% |

---

## 5. SQLite Content Queue Telemetry (`content_queue_v2`)
- **Queue Metrics:** `TOTAL:4047;DIRTY_MARKDOWN:0;STATUS:{'APPROVED': 30, 'CANCELLED': 43, 'DISPATCHED': 3886, 'POSTED': 43, 'REJECTED': 31, 'pending': 14}`
- **Markdown Bold Sanity Check:** 0 raw `**` in Twitter feeds.

---

## 6. Recent Git Commits on `promoradar-portal`
```text
d6b5d5db chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
e1d32116 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
e94bab0f chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
169d50a2 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
5b45b4ff chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
0ba622b1 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
7290bf49 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
b6f3a70b feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
1e20cd54 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
fb0d09b4 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
```

---
*Note: This snapshot is continuously synced with Google Drive (`affiliate` folder: `1XFVlk8CUeiHCJZJsRAc0Shbw3z-fFw7_`) and GitHub.*
