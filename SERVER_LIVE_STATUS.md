# PromoRadar & FlirtCheck — Production Server Live Status Snapshot
*Generated automatically by `sync_ecosystem_state.cjs` at: 2026-12-15T13:54:58.165Z*

---

## 1. High-Level System Architecture & Live Releases
- **Target Host:** DigitalOcean Droplet `178.128.199.28` (Frankfurt / Ubuntu 24.04 LTS)
- **Active Git Commit:** `0b74d703d394a0a38f395f8a61cdcdae99258e9f` (Branch: `promoradar-portal`)
- **PromoRadar Active Release:** `none`
- **FlirtCheck Active Release:** `/var/www/flirtcheck.site/releases/rel_1797280846765`
- **Local Working Tree:** `M artifacts_admitad/promoradar_sync_state.json
 M deals-portal/src/data/couponsData.ts`

---

## 2. HTTPS Availability & Latency Matrix
| Service | Target URL | HTTP Status | Response Time | Content Size |
|---|---|:---:|:---:|:---:|
| **PromoRadar** | `https://promoradar.store/` | **200** | 8349ms | 705.3 KB |
| **PromoRadar** | `https://promoradar.store/llms.txt` | **200** | 574ms | 6.3 KB |
| **FlirtCheck** | `https://flirtcheck.site/` | **200** | 1400ms | 404.3 KB |
| **FlirtCheck** | `https://flirtcheck.site/llms.txt` | **200** | 737ms | 31.1 KB |

---

## 3. Server Resource Telemetry
### RAM Allocation (`free -m`)
```text
total        used        free      shared  buff/cache   available
Mem:           11960        2357        9308          41         638        9602
Swap:           2047           0        2047
```

### Disk Usage (`df -h /`)
```text
Filesystem      Size  Used Avail Use% Mounted on
/dev/sda1        96G   12G   85G  13% /
```

---

## 4. PM2 Daemon Fleet Status
| Daemon Name | Status | Uptime | Restarts | Memory | CPU |
|---|:---:|:---:|:---:|:---:|:---:|
| `pm2-logrotate` | **ONLINE** | 1218m | 0 | 81.5MB | 3% |
| `promoradar-ssr` | **ONLINE** | 52m | 10 | 180.9MB | 0.5% |
| `affiliate-dashboard` | **ONLINE** | 1218m | 0 | 150.9MB | 1% |
| `affiliate-scheduler` | **ONLINE** | 1218m | 0 | 121.3MB | 0.5% |
| `affiliate-health-monitor` | **ONLINE** | 1218m | 0 | 83.3MB | 0.5% |
| `affiliate-telegram-bot` | **ONLINE** | 1218m | 0 | 99.3MB | 1.5% |
| `affiliate-pinterest-publisher` | **ONLINE** | 1218m | 0 | 199.2MB | 0.5% |
| `affiliate-twitter-publisher` | **ONLINE** | 1218m | 0 | 149.7MB | 2% |
| `cj-promoradar-sync` | **ONLINE** | 55m | 21 | 134.5MB | 1% |
| `promoradar-catalog-sync` | **STOPPED** | 25m | 0 | 0MB | 0% |
| `promoradar-blog-autopublisher` | **STOPPED** | 155m | 0 | 0MB | 0% |
| `cpa-keepalive` | **ONLINE** | 100m | 4 | 125.4MB | 1.5% |
| `blog-syndication` | **ONLINE** | 61m | 16 | 92.3MB | 1% |
| `admitad-auto-applier` | **STOPPED** | 55m | 0 | 0MB | 0% |
| `awin-auto-applier` | **STOPPED** | 55m | 0 | 0MB | 0% |
| `awin-promoradar-sync` | **STOPPED** | 55m | 0 | 0MB | 0% |
| `promoradar-auto-publish` | **STOPPED** | 55m | 0 | 0MB | 0% |
| `cj-autonomous-applier` | **STOPPED** | 33m | 0 | 0MB | 0% |

---

## 5. SQLite Content Queue Telemetry (`content_queue_v2`)
- **Queue Metrics:** `TOTAL:4026;DIRTY_MARKDOWN:0;STATUS:{'APPROVED': 72, 'CANCELLED': 43, 'DISPATCHED': 3868, 'POSTED': 43}`
- **Markdown Bold Sanity Check:** 0 raw `**` in Twitter feeds.

---

## 6. Recent Git Commits on `promoradar-portal`
```text
0b74d70 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
c7c74e4 chore(catalog): automated daily admitad & cj catalog sync [skip ci]
f675a07 chore: set CJ applier batch size to 25 and auto headless on Linux server
3c94db9 feat: GA4 telemetry fix, CPA appliers (CJ API + Admitad), keepalive and SEO syndication workers
170bb42 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
40d3a97 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
45c262f chore(catalog): automated daily admitad & cj catalog sync [skip ci]
6ba7a01 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
10dfbab chore(catalog): automated daily admitad & cj catalog sync [skip ci]
a7e1015 Merge branch 'promoradar-portal' of https://github.com/sov2008/affiliate into promoradar-portal
```

---
*Note: This snapshot is continuously synced with Google Drive (`affiliate` folder: `1XFVlk8CUeiHCJZJsRAc0Shbw3z-fFw7_`) and GitHub.*
