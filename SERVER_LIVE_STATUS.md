# PromoRadar & FlirtCheck — Production Server Live Status Snapshot
*Generated automatically by `sync_ecosystem_state.cjs` at: 2026-11-29T16:09:44.726Z*

---

## 1. High-Level System Architecture & Live Releases
- **Target Host:** DigitalOcean Droplet `178.128.199.28` (Frankfurt / Ubuntu 24.04 LTS)
- **Active Git Commit:** `06e717a13af8151d762df8ac6d09a440983814f2` (Branch: `promoradar-portal`)
- **PromoRadar Active Release:** `/var/www/promoradar.store/releases/rel_1795611523`
- **FlirtCheck Active Release:** `/var/www/flirtcheck.site/releases/rel_1795615657928`
- **Local Working Tree:** `M CONTEXT.md
 M SERVER_LIVE_STATUS.md
 M TRAFFIC_SEO_REPORT.md
 M blog/src/components/DossierContextBox.astro
 M blog/src/layouts/BlogPostLayout.astro
 M scripts/direct_deploy_flirtcheck.cjs
 M scripts/generate_traffic_seo_report.cjs
 M scripts/remote_log_worker.py
 M scripts/sync_ecosystem_state.cjs`

---

## 2. HTTPS Availability & Latency Matrix
| Service | Target URL | HTTP Status | Response Time | Content Size |
|---|---|:---:|:---:|:---:|
| **PromoRadar** | `https://promoradar.store/` | **200** | 456ms | 553.6 KB |
| **PromoRadar** | `https://promoradar.store/llms.txt` | **200** | 195ms | 6.7 KB |
| **FlirtCheck** | `https://flirtcheck.site/` | **200** | 404ms | 355.5 KB |
| **FlirtCheck** | `https://flirtcheck.site/llms.txt` | **200** | 221ms | 26.6 KB |

---

## 3. Server Resource Telemetry
### RAM Allocation (`free -m`)
```text
total        used        free      shared  buff/cache   available
Mem:            3915        1226         124          45        2901        2689
Swap:           2047         437        1610
```

### Disk Usage (`df -h /`)
```text
Filesystem      Size  Used Avail Use% Mounted on
/dev/vda1        24G   24G     0 100% /
```

---

## 4. PM2 Daemon Fleet Status
| Daemon Name | Status | Uptime | Restarts | Memory | CPU |
|---|:---:|:---:|:---:|:---:|:---:|
| `pm2-logrotate` | **ONLINE** | 23607m | 0 | 47.8MB | 0.3% |
| `affiliate-dashboard` | **ONLINE** | 14557m | 3 | 123.2MB | 0.3% |
| `affiliate-scheduler` | **ONLINE** | 21368m | 1 | 84.7MB | 0.2% |
| `affiliate-health-monitor` | **ONLINE** | 23607m | 0 | 37.2MB | 0.2% |
| `affiliate-telegram-bot` | **ONLINE** | 23607m | 0 | 61.7MB | 0.2% |
| `affiliate-autopilot` | **ONLINE** | 22222m | 1 | 61.6MB | 0.3% |
| `affiliate-pinterest-publisher` | **ONLINE** | 23607m | 0 | 107.5MB | 0.2% |
| `affiliate-twitter-publisher` | **ONLINE** | 21344m | 2 | 99.7MB | 0.2% |
| `affiliate-support-monitor` | **STOPPED** | 34889m | 0 | 0MB | 0% |
| `affiliate-admitad-daemon` | **STOPPED** | 34889m | 0 | 0MB | 0% |
| `affiliate-autonomous-agent` | **ONLINE** | 22222m | 1 | 163.0MB | 0.2% |
| `affiliate-reddit-scout` | **STOPPED** | 53838m | 20 | 0MB | 0% |
| `affiliate-fleet-commander` | **STOPPED** | 34889m | 0 | 0MB | 0% |
| `cj-promoradar-sync` | **STOPPED** | 34888m | 0 | 0MB | 0% |
| `promoradar-reporter-daemon` | **ONLINE** | 20304m | 0 | 18.4MB | 0% |
| `affiliate-gemini-bridge` | **ONLINE** | 20293m | 0 | 58.8MB | 0.2% |

---

## 5. SQLite Content Queue Telemetry (`content_queue_v2`)
- **Queue Metrics:** `TOTAL:3820;DIRTY_MARKDOWN:0;STATUS:{'APPROVED': 91, 'CANCELLED': 43, 'DISPATCHED': 3643, 'POSTED': 43}`
- **Markdown Bold Sanity Check:** 0 raw `**` in Twitter feeds.

---

## 6. Recent Git Commits on `promoradar-portal`
```text
06e717a fix(ci): disable incomplete ssh deployment step in github actions to prevent blank releases
e9b98f6 merge origin/promoradar-portal keeping local sanitized catalog and hardened validators
95f919f fix(catalog): prune raw tariff store slugs, harden brand validator and enqueue black friday 2026 posts
72a29dc chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
4f60894 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
585912a feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
dedd6f3 fix(ui): resolve hero region dropdown overlap and enhance partner banner rotator themes
d7562ef chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
2dd5a23 feat(catalog): onboard 350 fresh unique stores (1472 total stores, 1290 deduped, 1850 deals)
c3d149a Merge branch 'promoradar-portal' of https://github.com/sov2008/affiliate into promoradar-portal
```

---
*Note: This snapshot is continuously synced with Google Drive (`affiliate` folder: `1XFVlk8CUeiHCJZJsRAc0Shbw3z-fFw7_`) and GitHub.*
