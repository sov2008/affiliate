# PromoRadar & FlirtCheck — Production Server Live Status Snapshot
*Generated automatically by `sync_ecosystem_state.cjs` at: 2026-12-21T11:41:23.439Z*

---

## 1. High-Level System Architecture & Live Releases
- **Target Host:** DigitalOcean Droplet `77.216.184.165` (Frankfurt / Ubuntu 24.04 LTS)
- **Active Git Commit:** `2bf6fb17de75666f09febd6de83188c498684112` (Branch: `promoradar-portal`)
- **PromoRadar Active Release:** `none`
- **FlirtCheck Active Release:** `/var/www/flirtcheck.site/releases/rel_1797833036455`
- **Local Working Tree:** `?? blog/public/images/posts/ghost-banning-and-feed-throttling-forensic-analysis-of-shadowban--7699.webp
?? blog/src/content/posts/ghost-banning-and-feed-throttling-forensic-analysis-of-shadowban--7699.md`

---

## 2. HTTPS Availability & Latency Matrix
| Service | Target URL | HTTP Status | Response Time | Content Size |
|---|---|:---:|:---:|:---:|
| **PromoRadar** | `https://promoradar.store/` | **200** | 2859ms | 526.1 KB |
| **PromoRadar** | `https://promoradar.store/llms.txt` | **200** | 598ms | 7.0 KB |
| **FlirtCheck** | `https://flirtcheck.site/` | **200** | 1205ms | 448.4 KB |
| **FlirtCheck** | `https://flirtcheck.site/llms.txt` | **200** | 663ms | 35.9 KB |

---

## 3. Server Resource Telemetry
### RAM Allocation (`free -m`)
```text
total        used        free      shared  buff/cache   available
Mem:           11960        6615        3983          48        1749        5344
Swap:           2047           0        2047
```

### Disk Usage (`df -h /`)
```text
Filesystem      Size  Used Avail Use% Mounted on
/dev/sda1        96G   21G   76G  21% /
```

---

## 4. PM2 Daemon Fleet Status
| Daemon Name | Status | Uptime | Restarts | Memory | CPU |
|---|:---:|:---:|:---:|:---:|:---:|
| `pm2-logrotate` | **ONLINE** | 7579m | 0 | 82.5MB | 0.5% |
| `affiliate-scheduler` | **ONLINE** | 9m | 7 | 116.8MB | 0.4% |
| `affiliate-health-monitor` | **ONLINE** | 7579m | 0 | 84.0MB | 0.3% |
| `affiliate-telegram-bot` | **ONLINE** | 7579m | 0 | 99.5MB | 0.5% |
| `cpa-keepalive` | **ONLINE** | 7577m | 0 | 192.2MB | 0.4% |
| `blog-syndication` | **ONLINE** | 0m | 6193 | 64.6MB | 0% |
| `cj-promoradar-sync` | **ONLINE** | 7577m | 0 | 70.8MB | 0.3% |
| `admitad-auto-applier` | **STOPPED** | 41m | 0 | 0MB | 0% |
| `awin-auto-applier` | **STOPPED** | 41m | 0 | 0MB | 0% |
| `awin-promoradar-sync` | **STOPPED** | 41m | 0 | 0MB | 0% |
| `promoradar-ssr` | **ONLINE** | 10m | 111 | 207.1MB | 13.4% |
| `promoradar-blog-daily` | **STOPPED** | 281m | 11 | 0MB | 0% |
| `promoradar-blog-weekly` | **STOPPED** | 221m | 11 | 0MB | 0% |
| `promoradar-blog-monthly` | **STOPPED** | 870m | 11 | 0MB | 0% |
| `promoradar-blog-guide` | **STOPPED** | 870m | 0 | 0MB | 0% |
| `promoradar-link-audit` | **STOPPED** | 491m | 1 | 0MB | 0% |

---

## 5. SQLite Content Queue Telemetry (`content_queue_v2`)
- **Queue Metrics:** `TOTAL:4040;DIRTY_MARKDOWN:0;STATUS:{'APPROVED': 30, 'CANCELLED': 43, 'DISPATCHED': 3886, 'POSTED': 43, 'REJECTED': 31, 'pending': 7}`
- **Markdown Bold Sanity Check:** 0 raw `**` in Twitter feeds.

---

## 6. Recent Git Commits on `promoradar-portal`
```text
2bf6fb17 perf(css): optimize global animations for mobile and low-end devices
09364f9c refactor(ui): consolidate animations into global animations.css and remove clutter
4a2b5b2f fix(ui): add desktop scroll controls, wheel nav and theme-safe fade to category bar
627ea25f feat: add initial affiliate pipeline artifacts, search verification, and site configurations
301a3c00 fix(ui): redesign category filter bar, sync live categories, fix pagination
1e157019 ci: keep promoradar-ci-cd CI-only and single-source Contabo deploys in deploy-promoradar
80a8b2d2 fix(ci): resolve PromoRadar Deals Portal CI/CD failure on SSR hub routes
931ac20d feat(seo): upgrade regional hubs with canonical registry, ItemList/FAQPage schema, and SSR 404
3eeaadcb feat(seo): strengthen category hubs with ItemList/FAQPage schema, blog linking, and singularized store meta
3f34f5e4 feat(seo): add indexable related stores, bidirectional blog-store linking, and factual FAQPage schema
```

---
*Note: This snapshot is continuously synced with Google Drive (`affiliate` folder: `1XFVlk8CUeiHCJZJsRAc0Shbw3z-fFw7_`) and GitHub.*
