# PromoRadar & FlirtCheck — Production Server Live Status Snapshot
*Generated automatically by `sync_ecosystem_state.cjs` at: 2026-12-29T02:53:56.019Z*

---

## 1. High-Level System Architecture & Live Releases
- **Target Host:** DigitalOcean Droplet `77.216.184.165` (Frankfurt / Ubuntu 24.04 LTS)
- **Active Git Commit:** `ef9fb5577e4b216d36f972b9edc8bd3b500fff4b` (Branch: `promoradar-portal`)
- **PromoRadar Active Release:** `none`
- **FlirtCheck Active Release:** `/var/www/flirtcheck.site/releases/rel_1798462681752`
- **Local Working Tree:** `?? blog/public/images/posts/ghost-banning-and-feed-throttling-forensic-analysis-of-shadowban--2278.webp
?? blog/src/content/posts/ghost-banning-and-feed-throttling-forensic-analysis-of-shadowban--2278.md`

---

## 2. HTTPS Availability & Latency Matrix
| Service | Target URL | HTTP Status | Response Time | Content Size |
|---|---|:---:|:---:|:---:|
| **PromoRadar** | `https://promoradar.store/` | **200** | 2638ms | 528.5 KB |
| **PromoRadar** | `https://promoradar.store/llms.txt` | **200** | 559ms | 6.9 KB |
| **FlirtCheck** | `https://flirtcheck.site/` | **200** | 1281ms | 510.7 KB |
| **FlirtCheck** | `https://flirtcheck.site/llms.txt` | **200** | 837ms | 43.0 KB |

---

## 3. Server Resource Telemetry
### RAM Allocation (`free -m`)
```text
total        used        free      shared  buff/cache   available
Mem:           11960        6740        4998           6         527        5219
Swap:           2047         977        1070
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
| `pm2-logrotate` | **ONLINE** | 628m | 0 | 55.0MB | 0.8% |
| `affiliate-scheduler` | **ONLINE** | 627m | 0 | 75.6MB | 0% |
| `affiliate-health-monitor` | **WAITING RESTART** | 0m | 2411 | 0MB | 0% |
| `cpa-keepalive` | **ONLINE** | 626m | 0 | 90.9MB | 0.4% |
| `blog-syndication` | **ONLINE** | 0m | 11146 | 64.1MB | 0% |
| `cj-promoradar-sync` | **ONLINE** | 626m | 0 | 40.5MB | 0.4% |
| `admitad-auto-applier` | **STOPPED** | 54m | 0 | 0MB | 0% |
| `awin-auto-applier` | **STOPPED** | 54m | 0 | 0MB | 0% |
| `awin-promoradar-sync` | **STOPPED** | 114m | 1 | 0MB | 0% |
| `promoradar-ssr` | **ONLINE** | 69m | 3 | 183.8MB | 105.2% |
| `promoradar-blog-daily` | **STOPPED** | 1194m | 1 | 0MB | 0% |
| `promoradar-blog-weekly` | **ONLINE** | 626m | 0 | 40.1MB | 0.4% |
| `promoradar-blog-monthly` | **STOPPED** | 11863m | 11 | 0MB | 0% |
| `promoradar-blog-guide` | **STOPPED** | 3894m | 0 | 0MB | 0% |
| `promoradar-link-audit` | **ONLINE** | 626m | 0 | 38.4MB | 0.4% |

---

## 5. SQLite Content Queue Telemetry (`content_queue_v2`)
- **Queue Metrics:** `TOTAL:4045;DIRTY_MARKDOWN:0;STATUS:{'APPROVED': 30, 'CANCELLED': 43, 'DISPATCHED': 3886, 'POSTED': 43, 'REJECTED': 31, 'pending': 12}`
- **Markdown Bold Sanity Check:** 0 raw `**` in Twitter feeds.

---

## 6. Recent Git Commits on `promoradar-portal`
```text
ef9fb557 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
0fbf378c feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
3b950945 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
78de63f2 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
943fdfab chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
953d5bad feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
14c2ed3a chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
f6acdbab feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
cf9c59b2 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
b9d48e3c feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
```

---
*Note: This snapshot is continuously synced with Google Drive (`affiliate` folder: `1XFVlk8CUeiHCJZJsRAc0Shbw3z-fFw7_`) and GitHub.*
