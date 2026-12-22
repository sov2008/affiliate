# PromoRadar & FlirtCheck — Production Server Live Status Snapshot
*Generated automatically by `sync_ecosystem_state.cjs` at: 2026-12-22T19:06:22.917Z*

---

## 1. High-Level System Architecture & Live Releases
- **Target Host:** DigitalOcean Droplet `77.216.184.165` (Frankfurt / Ubuntu 24.04 LTS)
- **Active Git Commit:** `cae810a9ea0dc2aecfad95d54483cdca30517a0b` (Branch: `promoradar-portal`)
- **PromoRadar Active Release:** `none`
- **FlirtCheck Active Release:** `/var/www/flirtcheck.site/releases/rel_1797938298007`
- **Local Working Tree:** `?? blog/public/images/posts/ghost-banning-and-feed-throttling-forensic-analysis-of-shadowban--8843.webp
?? blog/src/content/posts/ghost-banning-and-feed-throttling-forensic-analysis-of-shadowban--8843.md`

---

## 2. HTTPS Availability & Latency Matrix
| Service | Target URL | HTTP Status | Response Time | Content Size |
|---|---|:---:|:---:|:---:|
| **PromoRadar** | `https://promoradar.store/` | **200** | 2188ms | 528.0 KB |
| **PromoRadar** | `https://promoradar.store/llms.txt` | **200** | 562ms | 6.9 KB |
| **FlirtCheck** | `https://flirtcheck.site/` | **200** | 916ms | 457.8 KB |
| **FlirtCheck** | `https://flirtcheck.site/llms.txt` | **200** | 481ms | 37.0 KB |

---

## 3. Server Resource Telemetry
### RAM Allocation (`free -m`)
```text
total        used        free      shared  buff/cache   available
Mem:           11960        8803        2501          12        1157        3157
Swap:           2047         477        1570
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
| `pm2-logrotate` | **ONLINE** | 9464m | 0 | 75.2MB | 0.3% |
| `affiliate-scheduler` | **ONLINE** | 1592m | 23 | 88.0MB | 0.3% |
| `affiliate-health-monitor` | **ONLINE** | 9464m | 0 | 72.0MB | 0.3% |
| `affiliate-telegram-bot` | **ONLINE** | 9464m | 0 | 89.1MB | 0.6% |
| `cpa-keepalive` | **ONLINE** | 9462m | 0 | 137.7MB | 0.3% |
| `blog-syndication` | **ONLINE** | 0m | 41448 | 64.6MB | 0% |
| `cj-promoradar-sync` | **ONLINE** | 9462m | 0 | 63.2MB | 0% |
| `admitad-auto-applier` | **STOPPED** | 6m | 0 | 0MB | 0% |
| `awin-auto-applier` | **STOPPED** | 6m | 0 | 0MB | 0% |
| `awin-promoradar-sync` | **STOPPED** | 6m | 1 | 0MB | 0% |
| `promoradar-ssr` | **ONLINE** | 217m | 133 | 251.6MB | 34.9% |
| `promoradar-blog-daily` | **STOPPED** | 726m | 11 | 0MB | 0% |
| `promoradar-blog-weekly` | **STOPPED** | 2106m | 11 | 0MB | 0% |
| `promoradar-blog-monthly` | **STOPPED** | 2755m | 11 | 0MB | 0% |
| `promoradar-blog-guide` | **STOPPED** | 2755m | 0 | 0MB | 0% |
| `promoradar-link-audit` | **ONLINE** | 936m | 1 | 63.4MB | 0.3% |

---

## 5. SQLite Content Queue Telemetry (`content_queue_v2`)
- **Queue Metrics:** `TOTAL:4041;DIRTY_MARKDOWN:0;STATUS:{'APPROVED': 30, 'CANCELLED': 43, 'DISPATCHED': 3886, 'POSTED': 43, 'REJECTED': 31, 'pending': 8}`
- **Markdown Bold Sanity Check:** 0 raw `**` in Twitter feeds.

---

## 6. Recent Git Commits on `promoradar-portal`
```text
cae810a9 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
104ad90e feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
88f44e69 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
caa5b3c9 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
88023338 fix(logos,sync): skip missing local PNG 404s via manifest and narrow RU terms check
b725e2af fix(sync): narrow BY token in legacy RU/BY/KZ purge regex
dd3c1332 fix(catalog): purge legacy VPS_SSD_RU and filter existing RU offers on sync
99336d34 fix(pagination): always release load lock, fix 403 category retry, sync backfill counter
238c8986 fix(pagination): reset loadMoreDealsBtn state in cancelRevealAll
d9f2d6bc fix(pagination): recover blocked/403 buttons and backfill GEO-hidden slots
```

---
*Note: This snapshot is continuously synced with Google Drive (`affiliate` folder: `1XFVlk8CUeiHCJZJsRAc0Shbw3z-fFw7_`) and GitHub.*
