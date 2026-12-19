# PromoRadar & FlirtCheck — Production Server Live Status Snapshot
*Generated automatically by `sync_ecosystem_state.cjs` at: 2026-12-19T22:55:50.477Z*

---

## 1. High-Level System Architecture & Live Releases
- **Target Host:** DigitalOcean Droplet `77.216.184.165` (Frankfurt / Ubuntu 24.04 LTS)
- **Active Git Commit:** `19b01dd9d650c9decbd8f02eec2410df9220bec8` (Branch: `promoradar-portal`)
- **PromoRadar Active Release:** `none`
- **FlirtCheck Active Release:** `/var/www/flirtcheck.site/releases/rel_1797699255715`
- **Local Working Tree:** `?? blog/public/images/posts/ghost-banning-and-feed-throttling-forensic-analysis-of-shadowban--2262.webp
?? blog/src/content/posts/ghost-banning-and-feed-throttling-forensic-analysis-of-shadowban--2262.md`

---

## 2. HTTPS Availability & Latency Matrix
| Service | Target URL | HTTP Status | Response Time | Content Size |
|---|---|:---:|:---:|:---:|
| **PromoRadar** | `https://promoradar.store/` | **200** | 2687ms | 881.9 KB |
| **PromoRadar** | `https://promoradar.store/llms.txt` | **200** | 522ms | 7.0 KB |
| **FlirtCheck** | `https://flirtcheck.site/` | **200** | 1063ms | 433.2 KB |
| **FlirtCheck** | `https://flirtcheck.site/llms.txt` | **200** | 580ms | 34.3 KB |

---

## 3. Server Resource Telemetry
### RAM Allocation (`free -m`)
```text
total        used        free      shared  buff/cache   available
Mem:           11960        5425        5402          48        1519        6534
Swap:           2047           0        2047
```

### Disk Usage (`df -h /`)
```text
Filesystem      Size  Used Avail Use% Mounted on
/dev/sda1        96G   20G   77G  21% /
```

---

## 4. PM2 Daemon Fleet Status
| Daemon Name | Status | Uptime | Restarts | Memory | CPU |
|---|:---:|:---:|:---:|:---:|:---:|
| `pm2-logrotate` | **ONLINE** | 5374m | 0 | 82.3MB | 0.3% |
| `affiliate-scheduler` | **ONLINE** | 5374m | 0 | 191.7MB | 0.2% |
| `affiliate-health-monitor` | **ONLINE** | 5374m | 0 | 84.0MB | 0.2% |
| `affiliate-telegram-bot` | **ONLINE** | 5374m | 0 | 99.0MB | 0.3% |
| `cpa-keepalive` | **ONLINE** | 5372m | 0 | 194.1MB | 0.2% |
| `blog-syndication` | **ONLINE** | 5372m | 0 | 99.2MB | 0.2% |
| `cj-promoradar-sync` | **ONLINE** | 5372m | 0 | 70.8MB | 0.3% |
| `admitad-auto-applier` | **STOPPED** | 56m | 0 | 0MB | 0% |
| `awin-auto-applier` | **STOPPED** | 56m | 0 | 0MB | 0% |
| `awin-promoradar-sync` | **STOPPED** | 116m | 0 | 0MB | 0% |
| `promoradar-ssr` | **ONLINE** | 12m | 59 | 177.3MB | 18.6% |

---

## 5. SQLite Content Queue Telemetry (`content_queue_v2`)
- **Queue Metrics:** `TOTAL:4033;DIRTY_MARKDOWN:0;STATUS:{'APPROVED': 61, 'CANCELLED': 43, 'DISPATCHED': 3886, 'POSTED': 43}`
- **Markdown Bold Sanity Check:** 0 raw `**` in Twitter feeds.

---

## 6. Recent Git Commits on `promoradar-portal`
```text
19b01dd chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
6ae061b Merge branch 'promoradar-portal' of https://github.com/sov2008/affiliate into promoradar-portal
5ca66f6 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
d0c2de1 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
fe59124 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
2a4caf8 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
2d04b78 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
aa0629a chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
75d58f0 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
9b9dcc4 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
```

---
*Note: This snapshot is continuously synced with Google Drive (`affiliate` folder: `1XFVlk8CUeiHCJZJsRAc0Shbw3z-fFw7_`) and GitHub.*
