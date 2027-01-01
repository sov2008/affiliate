# PromoRadar & FlirtCheck — Production Server Live Status Snapshot
*Generated automatically by `sync_ecosystem_state.cjs` at: 2027-01-01T12:31:32.544Z*

---

## 1. High-Level System Architecture & Live Releases
- **Target Host:** DigitalOcean Droplet `77.216.184.165` (Frankfurt / Ubuntu 24.04 LTS)
- **Active Git Commit:** `94cf476f7097262463d45d54838655a9cc7d87db` (Branch: `promoradar-portal`)
- **PromoRadar Active Release:** `none`
- **FlirtCheck Active Release:** `/var/www/flirtcheck.site/releases/rel_1798766484859`
- **Local Working Tree:** `?? blog/public/images/posts/ghost-banning-and-feed-throttling-forensic-analysis-of-shadowban--1769.webp
?? blog/src/content/posts/ghost-banning-and-feed-throttling-forensic-analysis-of-shadowban--1769.md`

---

## 2. HTTPS Availability & Latency Matrix
| Service | Target URL | HTTP Status | Response Time | Content Size |
|---|---|:---:|:---:|:---:|
| **PromoRadar** | `https://promoradar.store/` | **200** | 1302ms | 470.3 KB |
| **PromoRadar** | `https://promoradar.store/llms.txt` | **200** | 193ms | 6.3 KB |
| **FlirtCheck** | `https://flirtcheck.site/` | **200** | 1147ms | 535.3 KB |
| **FlirtCheck** | `https://flirtcheck.site/llms.txt` | **200** | 708ms | 45.8 KB |

---

## 3. Server Resource Telemetry
### RAM Allocation (`free -m`)
```text
total        used        free      shared  buff/cache   available
Mem:           11960        3553        8141          49         615        8406
Swap:           2047           0        2047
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
| `pm2-logrotate` | **ONLINE** | 3098m | 0 | 80.9MB | 0.3% |
| `affiliate-scheduler` | **ONLINE** | 3098m | 0 | 126.4MB | 0.3% |
| `affiliate-health-monitor` | **WAITING RESTART** | 0m | 12188 | 0MB | 0% |
| `cpa-keepalive` | **ONLINE** | 3098m | 0 | 124.1MB | 0.7% |
| `blog-syndication` | **ONLINE** | 0m | 58445 | 62.9MB | 0% |
| `cj-promoradar-sync` | **ONLINE** | 3098m | 0 | 71.7MB | 0.3% |
| `admitad-auto-applier` | **STOPPED** | 32m | 0 | 0MB | 0% |
| `awin-auto-applier` | **STOPPED** | 32m | 0 | 0MB | 0% |
| `awin-promoradar-sync` | **STOPPED** | 92m | 1 | 0MB | 0% |
| `promoradar-ssr` | **ONLINE** | 28m | 13 | 189.2MB | 1% |
| `promoradar-blog-daily` | **STOPPED** | 332m | 2 | 0MB | 0% |
| `promoradar-blog-weekly` | **ONLINE** | 3098m | 0 | 73.4MB | 0.3% |
| `promoradar-blog-monthly` | **STOPPED** | 212m | 11 | 0MB | 0% |
| `promoradar-blog-guide` | **STOPPED** | 3032m | 0 | 0MB | 0% |
| `promoradar-link-audit` | **ONLINE** | 542m | 2 | 71.4MB | 0.7% |

---

## 5. SQLite Content Queue Telemetry (`content_queue_v2`)
- **Queue Metrics:** `TOTAL:4049;DIRTY_MARKDOWN:0;STATUS:{'APPROVED': 30, 'CANCELLED': 43, 'DISPATCHED': 3886, 'POSTED': 43, 'REJECTED': 31, 'pending': 16}`
- **Markdown Bold Sanity Check:** 0 raw `**` in Twitter feeds.

---

## 6. Recent Git Commits on `promoradar-portal`
```text
94cf476f chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
49612713 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
721dc512 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
58a19397 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
5679ecd3 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
d6b5d5db chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
e1d32116 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
e94bab0f chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
169d50a2 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
5b45b4ff chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
```

---
*Note: This snapshot is continuously synced with Google Drive (`affiliate` folder: `1XFVlk8CUeiHCJZJsRAc0Shbw3z-fFw7_`) and GitHub.*
