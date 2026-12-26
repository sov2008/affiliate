# PromoRadar & FlirtCheck — Production Server Live Status Snapshot
*Generated automatically by `sync_ecosystem_state.cjs` at: 2026-12-26T10:54:57.513Z*

---

## 1. High-Level System Architecture & Live Releases
- **Target Host:** DigitalOcean Droplet `77.216.184.165` (Frankfurt / Ubuntu 24.04 LTS)
- **Active Git Commit:** `d7240b9f2573332a63b6ffd56d67fadafd5bde89` (Branch: `promoradar-portal`)
- **PromoRadar Active Release:** `none`
- **FlirtCheck Active Release:** `/var/www/flirtcheck.site/releases/rel_1798242697359`
- **Local Working Tree:** `?? blog/public/images/posts/ghost-banning-and-feed-throttling-forensic-analysis-of-shadowban--3715.webp
?? blog/src/content/posts/ghost-banning-and-feed-throttling-forensic-analysis-of-shadowban--3715.md`

---

## 2. HTTPS Availability & Latency Matrix
| Service | Target URL | HTTP Status | Response Time | Content Size |
|---|---|:---:|:---:|:---:|
| **PromoRadar** | `https://promoradar.store/` | **200** | 2426ms | 528.3 KB |
| **PromoRadar** | `https://promoradar.store/llms.txt` | **200** | 388ms | 6.9 KB |
| **FlirtCheck** | `https://flirtcheck.site/` | **200** | 817ms | 489.0 KB |
| **FlirtCheck** | `https://flirtcheck.site/llms.txt` | **200** | 535ms | 40.6 KB |

---

## 3. Server Resource Telemetry
### RAM Allocation (`free -m`)
```text
total        used        free      shared  buff/cache   available
Mem:           11960        7857        3536          12         983        4102
Swap:           2047         217        1830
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
| `pm2-logrotate` | **ONLINE** | 1768m | 0 | 81.2MB | 0.3% |
| `affiliate-scheduler` | **ONLINE** | 1768m | 0 | 126.5MB | 0.2% |
| `affiliate-health-monitor` | **ONLINE** | 1768m | 0 | 84.7MB | 0.2% |
| `cpa-keepalive` | **ONLINE** | 1768m | 0 | 124.6MB | 0.2% |
| `blog-syndication` | **ONLINE** | 0m | 33728 | 64.7MB | 0% |
| `cj-promoradar-sync` | **ONLINE** | 1768m | 0 | 70.6MB | 0.2% |
| `admitad-auto-applier` | **STOPPED** | 55m | 0 | 0MB | 0% |
| `awin-auto-applier` | **STOPPED** | 55m | 0 | 0MB | 0% |
| `awin-promoradar-sync` | **STOPPED** | 115m | 1 | 0MB | 0% |
| `promoradar-ssr` | **ONLINE** | 6m | 9 | 153.5MB | 12.5% |
| `promoradar-blog-daily` | **STOPPED** | 235m | 1 | 0MB | 0% |
| `promoradar-blog-weekly` | **STOPPED** | 7375m | 11 | 0MB | 0% |
| `promoradar-blog-monthly` | **STOPPED** | 8024m | 11 | 0MB | 0% |
| `promoradar-blog-guide` | **STOPPED** | 55m | 0 | 0MB | 0% |
| `promoradar-link-audit` | **ONLINE** | 445m | 1 | 70.3MB | 0.3% |

---

## 5. SQLite Content Queue Telemetry (`content_queue_v2`)
- **Queue Metrics:** `TOTAL:4043;DIRTY_MARKDOWN:0;STATUS:{'APPROVED': 30, 'CANCELLED': 43, 'DISPATCHED': 3886, 'POSTED': 43, 'REJECTED': 31, 'pending': 10}`
- **Markdown Bold Sanity Check:** 0 raw `**` in Twitter feeds.

---

## 6. Recent Git Commits on `promoradar-portal`
```text
d7240b9f chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
0bc32065 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
c3729c00 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
0d6ef5bf feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
d0b867d4 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
c6047b3f feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
c678d7bf chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
47300c30 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
9c132ffa chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
0a6ddfaa feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
```

---
*Note: This snapshot is continuously synced with Google Drive (`affiliate` folder: `1XFVlk8CUeiHCJZJsRAc0Shbw3z-fFw7_`) and GitHub.*
