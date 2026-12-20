# PromoRadar & FlirtCheck — Production Server Live Status Snapshot
*Generated automatically by `sync_ecosystem_state.cjs` at: 2026-12-20T21:25:34.436Z*

---

## 1. High-Level System Architecture & Live Releases
- **Target Host:** DigitalOcean Droplet `77.216.184.165` (Frankfurt / Ubuntu 24.04 LTS)
- **Active Git Commit:** `a98f73101b35c385c092bf9a4216cbb0d89abdc1` (Branch: `promoradar-portal`)
- **PromoRadar Active Release:** `none`
- **FlirtCheck Active Release:** `/var/www/flirtcheck.site/releases/rel_1797786547322`
- **Local Working Tree:** `M deals-portal/src/data/couponsData.ts`

---

## 2. HTTPS Availability & Latency Matrix
| Service | Target URL | HTTP Status | Response Time | Content Size |
|---|---|:---:|:---:|:---:|
| **PromoRadar** | `https://promoradar.store/` | **200** | 7111ms | 882.3 KB |
| **PromoRadar** | `https://promoradar.store/llms.txt` | **200** | 354ms | 7.0 KB |
| **FlirtCheck** | `https://flirtcheck.site/` | **200** | 749ms | 442.3 KB |
| **FlirtCheck** | `https://flirtcheck.site/llms.txt` | **200** | 415ms | 35.2 KB |

---

## 3. Server Resource Telemetry
### RAM Allocation (`free -m`)
```text
total        used        free      shared  buff/cache   available
Mem:           11960        6001        4863          48        1482        5958
Swap:           2047           0        2047
```

### Disk Usage (`df -h /`)
```text
Filesystem      Size  Used Avail Use% Mounted on
/dev/sda1        96G   20G   76G  21% /
```

---

## 4. PM2 Daemon Fleet Status
| Daemon Name | Status | Uptime | Restarts | Memory | CPU |
|---|:---:|:---:|:---:|:---:|:---:|
| `pm2-logrotate` | **ONLINE** | 6723m | 0 | 82.4MB | 0% |
| `affiliate-scheduler` | **ONLINE** | 6723m | 0 | 191.7MB | 0% |
| `affiliate-health-monitor` | **ONLINE** | 6723m | 0 | 84.0MB | 0% |
| `affiliate-telegram-bot` | **ONLINE** | 6723m | 0 | 99.5MB | 4.5% |
| `cpa-keepalive` | **ONLINE** | 6722m | 0 | 195.1MB | 0% |
| `blog-syndication` | **ONLINE** | 6722m | 0 | 99.5MB | 0% |
| `cj-promoradar-sync` | **ONLINE** | 6722m | 0 | 70.8MB | 0% |
| `admitad-auto-applier` | **STOPPED** | 26m | 0 | 0MB | 0% |
| `awin-auto-applier` | **STOPPED** | 26m | 0 | 0MB | 0% |
| `awin-promoradar-sync` | **STOPPED** | 26m | 0 | 0MB | 0% |
| `promoradar-ssr` | **ONLINE** | 2m | 81 | 200.2MB | 0% |
| `promoradar-blog-daily` | **ONLINE** | 15m | 11 | 65.7MB | 0% |
| `promoradar-blog-weekly` | **ONLINE** | 15m | 11 | 65.7MB | 0% |
| `promoradar-blog-monthly` | **ONLINE** | 15m | 11 | 65.9MB | 0% |
| `promoradar-blog-guide` | **STOPPED** | 15m | 0 | 0MB | 0% |
| `promoradar-link-audit` | **ONLINE** | 15m | 1 | 66.2MB | 0% |

---

## 5. SQLite Content Queue Telemetry (`content_queue_v2`)
- **Queue Metrics:** `TOTAL:4039;DIRTY_MARKDOWN:0;STATUS:{'APPROVED': 61, 'CANCELLED': 43, 'DISPATCHED': 3886, 'POSTED': 43, 'pending': 6}`
- **Markdown Bold Sanity Check:** 0 raw `**` in Twitter feeds.

---

## 6. Recent Git Commits on `promoradar-portal`
```text
a98f7310 fix(ops): guard PM2 blog crons on deploy, restore Core Automation status, and clear final Rule 12 links
75496fb5 fix(ops): sync couponsData.ts on Contabo, fix Run Audit contrast, and add Rule 12 Telegram alert
f0b05319 feat(ops): enforce shared catalog hygiene in sync pipelines and surface Rule 12 audit in /ops
bb8accb8 fix(audit): harden affiliate link gate and clean dead/synthetic catalog entries
c65ce607 feat: add user authentication middleware for API routes
28d3a3d0 fix(ops): route /blog/rss.xml to SSR in nginx
f80bf11b fix(nginx): proxy /blog/sitemap.xml to promoradar_ssr
4d1f2c68 fix(ops): make ops/nginx-promoradar.conf single cache-zone source and retire duplicate conf.d
f07b4fe3 fix(ops): remove duplicate nginx proxy_cache_path for clean reload
f819e7dd fix(ops): quote nginx cookie map regex and resolve OG renderer deps from prod SSR node_modules
```

---
*Note: This snapshot is continuously synced with Google Drive (`affiliate` folder: `1XFVlk8CUeiHCJZJsRAc0Shbw3z-fFw7_`) and GitHub.*
