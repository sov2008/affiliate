# PromoRadar & FlirtCheck — Production Server Live Status Snapshot
*Generated automatically by `sync_ecosystem_state.cjs` at: 2026-12-29T12:19:31.584Z*

---

## 1. High-Level System Architecture & Live Releases
- **Target Host:** DigitalOcean Droplet `77.216.184.165` (Frankfurt / Ubuntu 24.04 LTS)
- **Active Git Commit:** `e8a4b52369720e9650d070ea3788732147ebc803` (Branch: `promoradar-portal`)
- **PromoRadar Active Release:** `none`
- **FlirtCheck Active Release:** `/var/www/flirtcheck.site/releases/rel_1798546672565`
- **Local Working Tree:** `?? blog/public/images/posts/ghost-banning-and-feed-throttling-forensic-analysis-of-shadowban--1071.webp
?? blog/src/content/posts/ghost-banning-and-feed-throttling-forensic-analysis-of-shadowban--1071.md`

---

## 2. HTTPS Availability & Latency Matrix
| Service | Target URL | HTTP Status | Response Time | Content Size |
|---|---|:---:|:---:|:---:|
| **PromoRadar** | `https://promoradar.store/` | **504** | 64192ms | 0.0 KB |
| **PromoRadar** | `https://promoradar.store/llms.txt` | **200** | 3947ms | 6.9 KB |
| **FlirtCheck** | `https://flirtcheck.site/` | **200** | 3696ms | 513.8 KB |
| **FlirtCheck** | `https://flirtcheck.site/llms.txt` | **200** | 3832ms | 43.3 KB |

---

## 3. Server Resource Telemetry
### RAM Allocation (`free -m`)
```text
total        used        free      shared  buff/cache   available
Mem:           11960        9210        2555          17         521        2749
Swap:           2047         972        1075
```

### Disk Usage (`df -h /`)
```text
Filesystem      Size  Used Avail Use% Mounted on
/dev/sda1        96G   25G   72G  26% /
```

---

## 4. PM2 Daemon Fleet Status
| Daemon Name | Status | Uptime | Restarts | Memory | CPU |
|---|:---:|:---:|:---:|:---:|:---:|
| `pm2-logrotate` | **ONLINE** | 1193m | 0 | 55.1MB | 1.7% |
| `affiliate-scheduler` | **ONLINE** | 1192m | 0 | 79.5MB | 1.1% |
| `affiliate-health-monitor` | **ONLINE** | 0m | 4582 | 0MB | 6.1% |
| `cpa-keepalive` | **ONLINE** | 1192m | 0 | 86.8MB | 0.6% |
| `blog-syndication` | **ONLINE** | 0m | 21115 | 33.6MB | 4.9% |
| `cj-promoradar-sync` | **ONLINE** | 1192m | 0 | 41.9MB | 1.5% |
| `admitad-auto-applier` | **STOPPED** | 20m | 0 | 0MB | 0% |
| `awin-auto-applier` | **STOPPED** | 20m | 0 | 0MB | 0% |
| `awin-promoradar-sync` | **STOPPED** | 80m | 1 | 0MB | 0% |
| `promoradar-ssr` | **ONLINE** | 23m | 4 | 176.4MB | 7.6% |
| `promoradar-blog-daily` | **STOPPED** | 320m | 1 | 0MB | 0% |
| `promoradar-blog-weekly` | **ONLINE** | 1192m | 0 | 40.3MB | 0.4% |
| `promoradar-blog-monthly` | **STOPPED** | 12429m | 11 | 0MB | 0% |
| `promoradar-blog-guide` | **STOPPED** | 4460m | 0 | 0MB | 0% |
| `promoradar-link-audit` | **ONLINE** | 530m | 1 | 68.8MB | 4.9% |

---

## 5. SQLite Content Queue Telemetry (`content_queue_v2`)
- **Queue Metrics:** `TOTAL:4046;DIRTY_MARKDOWN:0;STATUS:{'APPROVED': 30, 'CANCELLED': 43, 'DISPATCHED': 3886, 'POSTED': 43, 'REJECTED': 31, 'pending': 13}`
- **Markdown Bold Sanity Check:** 0 raw `**` in Twitter feeds.

---

## 6. Recent Git Commits on `promoradar-portal`
```text
e8a4b523 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
ef9fb557 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
0fbf378c feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
3b950945 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
78de63f2 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
943fdfab chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
953d5bad feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
14c2ed3a chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
f6acdbab feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
cf9c59b2 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
```

---
*Note: This snapshot is continuously synced with Google Drive (`affiliate` folder: `1XFVlk8CUeiHCJZJsRAc0Shbw3z-fFw7_`) and GitHub.*
