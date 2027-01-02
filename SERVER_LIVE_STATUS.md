# PromoRadar & FlirtCheck — Production Server Live Status Snapshot
*Generated automatically by `sync_ecosystem_state.cjs` at: 2027-01-02T01:10:06.258Z*

---

## 1. High-Level System Architecture & Live Releases
- **Target Host:** DigitalOcean Droplet `77.216.184.165` (Frankfurt / Ubuntu 24.04 LTS)
- **Active Git Commit:** `1922e1c101f21685b6a4f2ad7c0e38750b8043be` (Branch: `promoradar-portal`)
- **PromoRadar Active Release:** `none`
- **FlirtCheck Active Release:** `/var/www/flirtcheck.site/releases/rel_1798806682899`
- **Local Working Tree:** `?? blog/public/images/posts/ghost-banning-and-feed-throttling-forensic-analysis-of-shadowban--4564.webp
?? blog/src/content/posts/ghost-banning-and-feed-throttling-forensic-analysis-of-shadowban--4564.md`

---

## 2. HTTPS Availability & Latency Matrix
| Service | Target URL | HTTP Status | Response Time | Content Size |
|---|---|:---:|:---:|:---:|
| **PromoRadar** | `https://promoradar.store/` | **200** | 2123ms | 465.2 KB |
| **PromoRadar** | `https://promoradar.store/llms.txt` | **200** | 545ms | 6.2 KB |
| **FlirtCheck** | `https://flirtcheck.site/` | **200** | 1103ms | 538.4 KB |
| **FlirtCheck** | `https://flirtcheck.site/llms.txt` | **200** | 757ms | 46.1 KB |

---

## 3. Server Resource Telemetry
### RAM Allocation (`free -m`)
```text
total        used        free      shared  buff/cache   available
Mem:           11960        3903        7490          41         913        8056
Swap:           2047           0        2047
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
| `pm2-logrotate` | **ONLINE** | 3856m | 0 | 81.3MB | 2% |
| `affiliate-scheduler` | **ONLINE** | 3856m | 0 | 126.4MB | 5.4% |
| `affiliate-health-monitor` | **WAITING RESTART** | 0m | 15135 | 0MB | 0% |
| `cpa-keepalive` | **ONLINE** | 3856m | 0 | 125.9MB | 0.5% |
| `blog-syndication` | **ONLINE** | 0m | 72195 | 63.3MB | 15.7% |
| `cj-promoradar-sync` | **ONLINE** | 3856m | 0 | 71.7MB | 3.9% |
| `admitad-auto-applier` | **STOPPED** | 10m | 0 | 0MB | 0% |
| `awin-auto-applier` | **STOPPED** | 10m | 0 | 0MB | 0% |
| `awin-promoradar-sync` | **STOPPED** | 10m | 1 | 0MB | 0% |
| `promoradar-ssr` | **ONLINE** | 6m | 15 | 133.8MB | 0.5% |
| `promoradar-blog-daily` | **STOPPED** | 1090m | 2 | 0MB | 0% |
| `promoradar-blog-weekly` | **ONLINE** | 3856m | 0 | 73.4MB | 2.5% |
| `promoradar-blog-monthly` | **STOPPED** | 970m | 11 | 0MB | 0% |
| `promoradar-blog-guide` | **STOPPED** | 3790m | 0 | 0MB | 0% |
| `promoradar-link-audit` | **ONLINE** | 1300m | 2 | 72.6MB | 1% |

---

## 5. SQLite Content Queue Telemetry (`content_queue_v2`)
- **Queue Metrics:** `TOTAL:4049;DIRTY_MARKDOWN:0;STATUS:{'APPROVED': 30, 'CANCELLED': 43, 'DISPATCHED': 3886, 'POSTED': 43, 'REJECTED': 31, 'pending': 16}`
- **Markdown Bold Sanity Check:** 0 raw `**` in Twitter feeds.

---

## 6. Recent Git Commits on `promoradar-portal`
```text
1922e1c1 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
d387c131 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
94cf476f chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
49612713 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
721dc512 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
58a19397 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
5679ecd3 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
d6b5d5db chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
e1d32116 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
e94bab0f chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
```

---
*Note: This snapshot is continuously synced with Google Drive (`affiliate` folder: `1XFVlk8CUeiHCJZJsRAc0Shbw3z-fFw7_`) and GitHub.*
