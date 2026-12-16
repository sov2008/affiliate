# PromoRadar & FlirtCheck — Production Server Live Status Snapshot
*Generated automatically by `sync_ecosystem_state.cjs` at: 2026-12-16T08:31:19.513Z*

---

## 1. High-Level System Architecture & Live Releases
- **Target Host:** DigitalOcean Droplet `178.128.199.28` (Frankfurt / Ubuntu 24.04 LTS)
- **Active Git Commit:** `d29b0966ecffc29b5587c8274100172e277dd7b9` (Branch: `promoradar-portal`)
- **PromoRadar Active Release:** `none`
- **FlirtCheck Active Release:** `/var/www/flirtcheck.site/releases/rel_1797379950401`
- **Local Working Tree:** `M artifacts_admitad/promoradar_sync_state.json
 M deals-portal/src/data/couponsData.ts`

---

## 2. HTTPS Availability & Latency Matrix
| Service | Target URL | HTTP Status | Response Time | Content Size |
|---|---|:---:|:---:|:---:|
| **PromoRadar** | `https://promoradar.store/` | **200** | 6746ms | 2181.1 KB |
| **PromoRadar** | `https://promoradar.store/llms.txt` | **200** | 427ms | 6.1 KB |
| **FlirtCheck** | `https://flirtcheck.site/` | **200** | 887ms | 407.8 KB |
| **FlirtCheck** | `https://flirtcheck.site/llms.txt` | **200** | 535ms | 31.6 KB |

---

## 3. Server Resource Telemetry
### RAM Allocation (`free -m`)
```text
total        used        free      shared  buff/cache   available
Mem:           11960        2348        9153          63         807        9612
Swap:           2047           0        2047
```

### Disk Usage (`df -h /`)
```text
Filesystem      Size  Used Avail Use% Mounted on
/dev/sda1        96G   16G   80G  17% /
```

---

## 4. PM2 Daemon Fleet Status
| Daemon Name | Status | Uptime | Restarts | Memory | CPU |
|---|:---:|:---:|:---:|:---:|:---:|
| `pm2-logrotate` | **ONLINE** | 189m | 0 | 78.7MB | 0.7% |
| `promoradar-ssr` | **ONLINE** | 87m | 2 | 170.5MB | 6.8% |
| `affiliate-dashboard` | **ONLINE** | 189m | 0 | 199.6MB | 1% |
| `affiliate-scheduler` | **ONLINE** | 189m | 0 | 185.7MB | 0.7% |
| `affiliate-health-monitor` | **ONLINE** | 189m | 0 | 78.2MB | 0.5% |
| `affiliate-telegram-bot` | **ONLINE** | 189m | 0 | 95.1MB | 1% |
| `cpa-keepalive` | **ONLINE** | 187m | 0 | 189.8MB | 0.9% |
| `blog-syndication` | **ONLINE** | 187m | 0 | 92.3MB | 0.7% |
| `cj-promoradar-sync` | **ONLINE** | 187m | 0 | 65.0MB | 0.4% |
| `admitad-auto-applier` | **STOPPED** | 31m | 0 | 0MB | 0% |
| `awin-auto-applier` | **STOPPED** | 31m | 0 | 0MB | 0% |
| `awin-promoradar-sync` | **STOPPED** | 91m | 0 | 0MB | 0% |
| `promoradar-auto-publish` | **STOPPED** | 91m | 0 | 0MB | 0% |

---

## 5. SQLite Content Queue Telemetry (`content_queue_v2`)
- **Queue Metrics:** `TOTAL:4033;DIRTY_MARKDOWN:0;STATUS:{'APPROVED': 61, 'CANCELLED': 43, 'DISPATCHED': 3886, 'POSTED': 43}`
- **Markdown Bold Sanity Check:** 0 raw `**` in Twitter feeds.

---

## 6. Recent Git Commits on `promoradar-portal`
```text
d29b096 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
2bbbb4e chore(catalog): automated daily admitad & cj catalog sync [skip ci]
50d7ff1 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
0b74d70 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
c7c74e4 chore(catalog): automated daily admitad & cj catalog sync [skip ci]
f675a07 chore: set CJ applier batch size to 25 and auto headless on Linux server
3c94db9 feat: GA4 telemetry fix, CPA appliers (CJ API + Admitad), keepalive and SEO syndication workers
170bb42 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
40d3a97 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
45c262f chore(catalog): automated daily admitad & cj catalog sync [skip ci]
```

---
*Note: This snapshot is continuously synced with Google Drive (`affiliate` folder: `1XFVlk8CUeiHCJZJsRAc0Shbw3z-fFw7_`) and GitHub.*
