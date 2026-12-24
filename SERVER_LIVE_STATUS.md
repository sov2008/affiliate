# PromoRadar & FlirtCheck — Production Server Live Status Snapshot
*Generated automatically by `sync_ecosystem_state.cjs` at: 2026-12-24T00:10:07.900Z*

---

## 1. High-Level System Architecture & Live Releases
- **Target Host:** DigitalOcean Droplet `77.216.184.165` (Frankfurt / Ubuntu 24.04 LTS)
- **Active Git Commit:** `d66deab42cf39b5159dc9590d965cdc5dc416ef0` (Branch: `promoradar-portal`)
- **PromoRadar Active Release:** `none`
- **FlirtCheck Active Release:** `/var/www/flirtcheck.site/releases/rel_1798024923255`
- **Local Working Tree:** `?? blog/public/images/posts/ghost-banning-and-feed-throttling-forensic-analysis-of-shadowban--5677.webp
?? blog/src/content/posts/ghost-banning-and-feed-throttling-forensic-analysis-of-shadowban--5677.md`

---

## 2. HTTPS Availability & Latency Matrix
| Service | Target URL | HTTP Status | Response Time | Content Size |
|---|---|:---:|:---:|:---:|
| **PromoRadar** | `https://promoradar.store/` | **200** | 3281ms | 528.3 KB |
| **PromoRadar** | `https://promoradar.store/llms.txt` | **200** | 520ms | 6.9 KB |
| **FlirtCheck** | `https://flirtcheck.site/` | **200** | 1271ms | 467.2 KB |
| **FlirtCheck** | `https://flirtcheck.site/llms.txt` | **200** | 671ms | 38.2 KB |

---

## 3. Server Resource Telemetry
### RAM Allocation (`free -m`)
```text
total        used        free      shared  buff/cache   available
Mem:           11960        9438        1923           7         968        2521
Swap:           2047         942        1105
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
| `pm2-logrotate` | **ONLINE** | 11208m | 0 | 75.4MB | 0.4% |
| `affiliate-scheduler` | **ONLINE** | 3336m | 23 | 64.1MB | 1.7% |
| `affiliate-health-monitor` | **ONLINE** | 11208m | 0 | 57.3MB | 0.4% |
| `affiliate-telegram-bot` | **ONLINE** | 11208m | 0 | 87.0MB | 0.4% |
| `cpa-keepalive` | **ONLINE** | 11206m | 0 | 125.8MB | 0.8% |
| `blog-syndication` | **ONLINE** | 0m | 74634 | 64.4MB | 0% |
| `cj-promoradar-sync` | **ONLINE** | 11206m | 0 | 53.0MB | 0.3% |
| `admitad-auto-applier` | **STOPPED** | 10m | 0 | 0MB | 0% |
| `awin-auto-applier` | **STOPPED** | 10m | 0 | 0MB | 0% |
| `awin-promoradar-sync` | **STOPPED** | 70m | 1 | 0MB | 0% |
| `promoradar-ssr` | **ONLINE** | 11m | 142 | 189.7MB | 23.3% |
| `promoradar-blog-daily` | **ONLINE** | 1030m | 11 | 55.3MB | 0.6% |
| `promoradar-blog-weekly` | **STOPPED** | 3850m | 11 | 0MB | 0% |
| `promoradar-blog-monthly` | **STOPPED** | 4499m | 11 | 0MB | 0% |
| `promoradar-blog-guide` | **STOPPED** | 850m | 0 | 0MB | 0% |
| `promoradar-link-audit` | **ONLINE** | 1240m | 2 | 53.5MB | 0.3% |

---

## 5. SQLite Content Queue Telemetry (`content_queue_v2`)
- **Queue Metrics:** `TOTAL:4041;DIRTY_MARKDOWN:0;STATUS:{'APPROVED': 30, 'CANCELLED': 43, 'DISPATCHED': 3886, 'POSTED': 43, 'REJECTED': 31, 'pending': 8}`
- **Markdown Bold Sanity Check:** 0 raw `**` in Twitter feeds.

---

## 6. Recent Git Commits on `promoradar-portal`
```text
d66deab4 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
05552c80 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
7fe2f47b feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
985b4511 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
aee86841 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
6207a3f8 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
a0df8443 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
cae810a9 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
104ad90e feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
88f44e69 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
```

---
*Note: This snapshot is continuously synced with Google Drive (`affiliate` folder: `1XFVlk8CUeiHCJZJsRAc0Shbw3z-fFw7_`) and GitHub.*
