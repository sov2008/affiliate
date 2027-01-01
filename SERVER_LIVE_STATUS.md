# PromoRadar & FlirtCheck — Production Server Live Status Snapshot
*Generated automatically by `sync_ecosystem_state.cjs` at: 2027-01-01T01:21:32.365Z*

---

## 1. High-Level System Architecture & Live Releases
- **Target Host:** DigitalOcean Droplet `77.216.184.165` (Frankfurt / Ubuntu 24.04 LTS)
- **Active Git Commit:** `721dc51209cccca26235ffa1165d0567a97880a6` (Branch: `promoradar-portal`)
- **PromoRadar Active Release:** `none`
- **FlirtCheck Active Release:** `/var/www/flirtcheck.site/releases/rel_1798718833031`
- **Local Working Tree:** `?? blog/public/images/posts/ghost-banning-and-feed-throttling-forensic-analysis-of-shadowban--3184.webp
?? blog/src/content/posts/ghost-banning-and-feed-throttling-forensic-analysis-of-shadowban--3184.md`

---

## 2. HTTPS Availability & Latency Matrix
| Service | Target URL | HTTP Status | Response Time | Content Size |
|---|---|:---:|:---:|:---:|
| **PromoRadar** | `https://promoradar.store/` | **200** | 1442ms | 470.3 KB |
| **PromoRadar** | `https://promoradar.store/llms.txt` | **200** | 593ms | 6.3 KB |
| **FlirtCheck** | `https://flirtcheck.site/` | **200** | 2371ms | 532.3 KB |
| **FlirtCheck** | `https://flirtcheck.site/llms.txt` | **200** | 916ms | 45.5 KB |

---

## 3. Server Resource Telemetry
### RAM Allocation (`free -m`)
```text
total        used        free      shared  buff/cache   available
Mem:           11960        2731        9210          41         332        9228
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
| `pm2-logrotate` | **ONLINE** | 2428m | 0 | 80.9MB | 1.7% |
| `affiliate-scheduler` | **ONLINE** | 2428m | 0 | 126.4MB | 0.9% |
| `affiliate-health-monitor` | **WAITING RESTART** | 0m | 9564 | 0MB | 0% |
| `cpa-keepalive` | **ONLINE** | 2428m | 0 | 124.0MB | 0% |
| `blog-syndication` | **ONLINE** | 0m | 45980 | 58.5MB | 0% |
| `cj-promoradar-sync` | **ONLINE** | 2428m | 0 | 71.7MB | 0% |
| `admitad-auto-applier` | **STOPPED** | 22m | 0 | 0MB | 0% |
| `awin-auto-applier` | **STOPPED** | 22m | 0 | 0MB | 0% |
| `awin-promoradar-sync` | **STOPPED** | 22m | 1 | 0MB | 0% |
| `promoradar-ssr` | **ONLINE** | 15m | 11 | 152.7MB | 0.9% |
| `promoradar-blog-daily` | **ONLINE** | 1102m | 1 | 74.1MB | 0% |
| `promoradar-blog-weekly` | **ONLINE** | 2428m | 0 | 73.4MB | 0.9% |
| `promoradar-blog-monthly` | **STOPPED** | 16091m | 11 | 0MB | 0% |
| `promoradar-blog-guide` | **STOPPED** | 2362m | 0 | 0MB | 0% |
| `promoradar-link-audit` | **ONLINE** | 1312m | 1 | 72.7MB | 0.9% |

---

## 5. SQLite Content Queue Telemetry (`content_queue_v2`)
- **Queue Metrics:** `TOTAL:4047;DIRTY_MARKDOWN:0;STATUS:{'APPROVED': 30, 'CANCELLED': 43, 'DISPATCHED': 3886, 'POSTED': 43, 'REJECTED': 31, 'pending': 14}`
- **Markdown Bold Sanity Check:** 0 raw `**` in Twitter feeds.

---

## 6. Recent Git Commits on `promoradar-portal`
```text
721dc512 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
58a19397 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
5679ecd3 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
d6b5d5db chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
e1d32116 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
e94bab0f chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
169d50a2 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
5b45b4ff chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
0ba622b1 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
7290bf49 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
```

---
*Note: This snapshot is continuously synced with Google Drive (`affiliate` folder: `1XFVlk8CUeiHCJZJsRAc0Shbw3z-fFw7_`) and GitHub.*
