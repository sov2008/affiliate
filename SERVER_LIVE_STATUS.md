# PromoRadar & FlirtCheck — Production Server Live Status Snapshot
*Generated automatically by `sync_ecosystem_state.cjs` at: 2026-12-26T23:31:50.557Z*

---

## 1. High-Level System Architecture & Live Releases
- **Target Host:** DigitalOcean Droplet `77.216.184.165` (Frankfurt / Ubuntu 24.04 LTS)
- **Active Git Commit:** `32f8cdda79987767ae6c5d548d47471fb438e88f` (Branch: `promoradar-portal`)
- **PromoRadar Active Release:** `none`
- **FlirtCheck Active Release:** `/var/www/flirtcheck.site/releases/rel_1798306679065`
- **Local Working Tree:** `?? blog/public/images/posts/ghost-banning-and-feed-throttling-forensic-analysis-of-shadowban--6807.webp
?? blog/src/content/posts/ghost-banning-and-feed-throttling-forensic-analysis-of-shadowban--6807.md`

---

## 2. HTTPS Availability & Latency Matrix
| Service | Target URL | HTTP Status | Response Time | Content Size |
|---|---|:---:|:---:|:---:|
| **PromoRadar** | `https://promoradar.store/` | **200** | 3998ms | 528.3 KB |
| **PromoRadar** | `https://promoradar.store/llms.txt` | **200** | 387ms | 6.9 KB |
| **FlirtCheck** | `https://flirtcheck.site/` | **200** | 912ms | 495.2 KB |
| **FlirtCheck** | `https://flirtcheck.site/llms.txt` | **200** | 569ms | 41.2 KB |

---

## 3. Server Resource Telemetry
### RAM Allocation (`free -m`)
```text
total        used        free      shared  buff/cache   available
Mem:           11960        9097        2426          27         870        2862
Swap:           2047         215        1832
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
| `pm2-logrotate` | **ONLINE** | 2525m | 0 | 83.5MB | 2.1% |
| `affiliate-scheduler` | **ONLINE** | 2525m | 0 | 126.5MB | 0.7% |
| `affiliate-health-monitor` | **ONLINE** | 2525m | 0 | 84.7MB | 1.6% |
| `cpa-keepalive` | **ONLINE** | 2525m | 0 | 126.5MB | 0.7% |
| `blog-syndication` | **ONLINE** | 0m | 47783 | 62.8MB | 0% |
| `cj-promoradar-sync` | **ONLINE** | 2525m | 0 | 70.6MB | 0.9% |
| `admitad-auto-applier` | **STOPPED** | 32m | 0 | 0MB | 0% |
| `awin-auto-applier` | **STOPPED** | 32m | 0 | 0MB | 0% |
| `awin-promoradar-sync` | **STOPPED** | 32m | 1 | 0MB | 0% |
| `promoradar-ssr` | **ONLINE** | 12m | 13 | 187.2MB | 0.7% |
| `promoradar-blog-daily` | **STOPPED** | 992m | 1 | 0MB | 0% |
| `promoradar-blog-weekly` | **STOPPED** | 8132m | 11 | 0MB | 0% |
| `promoradar-blog-monthly` | **STOPPED** | 8781m | 11 | 0MB | 0% |
| `promoradar-blog-guide` | **STOPPED** | 812m | 0 | 0MB | 0% |
| `promoradar-link-audit` | **ONLINE** | 1202m | 1 | 72.3MB | 0.7% |

---

## 5. SQLite Content Queue Telemetry (`content_queue_v2`)
- **Queue Metrics:** `TOTAL:4043;DIRTY_MARKDOWN:0;STATUS:{'APPROVED': 30, 'CANCELLED': 43, 'DISPATCHED': 3886, 'POSTED': 43, 'REJECTED': 31, 'pending': 10}`
- **Markdown Bold Sanity Check:** 0 raw `**` in Twitter feeds.

---

## 6. Recent Git Commits on `promoradar-portal`
```text
32f8cdda chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
7beb8b40 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
2c433035 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
c4da6711 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
d7240b9f chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
0bc32065 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
c3729c00 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
0d6ef5bf feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
d0b867d4 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
c6047b3f feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
```

---
*Note: This snapshot is continuously synced with Google Drive (`affiliate` folder: `1XFVlk8CUeiHCJZJsRAc0Shbw3z-fFw7_`) and GitHub.*
