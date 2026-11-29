# PromoRadar & FlirtCheck — Production Server Live Status Snapshot
*Generated automatically by `sync_ecosystem_state.cjs` at: 2026-11-29T16:17:35.728Z*

---

## 1. High-Level System Architecture & Live Releases
- **Target Host:** DigitalOcean Droplet `178.128.199.28` (Frankfurt / Ubuntu 24.04 LTS)
- **Active Git Commit:** `bf4d8098832624d607243685dc88faaa1f76d6e1` (Branch: `promoradar-portal`)
- **PromoRadar Active Release:** `/var/www/promoradar.store/releases/rel_1795611523`
- **FlirtCheck Active Release:** `/var/www/flirtcheck.site/releases/rel_1795968904594`
- **Local Working Tree:** `M CONTEXT.md
 M SERVER_LIVE_STATUS.md
 M TRAFFIC_SEO_REPORT.md`

---

## 2. HTTPS Availability & Latency Matrix
| Service | Target URL | HTTP Status | Response Time | Content Size |
|---|---|:---:|:---:|:---:|
| **PromoRadar** | `https://promoradar.store/` | **200** | 500ms | 553.6 KB |
| **PromoRadar** | `https://promoradar.store/llms.txt` | **200** | 218ms | 6.7 KB |
| **FlirtCheck** | `https://flirtcheck.site/` | **200** | 447ms | 355.5 KB |
| **FlirtCheck** | `https://flirtcheck.site/llms.txt` | **200** | 233ms | 26.6 KB |

---

## 3. Server Resource Telemetry
### RAM Allocation (`free -m`)
```text
total        used        free      shared  buff/cache   available
Mem:            3915        1216         154          11        2846        2699
Swap:           2047         437        1610
```

### Disk Usage (`df -h /`)
```text
Filesystem      Size  Used Avail Use% Mounted on
/dev/vda1        24G   23G  365M  99% /
```

---

## 4. PM2 Daemon Fleet Status
| Daemon Name | Status | Uptime | Restarts | Memory | CPU |
|---|:---:|:---:|:---:|:---:|:---:|
| `pm2-logrotate` | **ONLINE** | 23615m | 0 | 47.8MB | 0.3% |
| `affiliate-dashboard` | **ONLINE** | 14564m | 3 | 123.2MB | 0.4% |
| `affiliate-scheduler` | **ONLINE** | 21376m | 1 | 84.7MB | 0.3% |
| `affiliate-health-monitor` | **ONLINE** | 23615m | 0 | 37.2MB | 0.4% |
| `affiliate-telegram-bot` | **ONLINE** | 23615m | 0 | 61.7MB | 0.1% |
| `affiliate-autopilot` | **ONLINE** | 22230m | 1 | 61.6MB | 0.3% |
| `affiliate-pinterest-publisher` | **ONLINE** | 23615m | 0 | 107.5MB | 0.1% |
| `affiliate-twitter-publisher` | **ONLINE** | 21352m | 2 | 99.7MB | 0.3% |
| `affiliate-support-monitor` | **STOPPED** | 34896m | 0 | 0MB | 0% |
| `affiliate-admitad-daemon` | **STOPPED** | 34896m | 0 | 0MB | 0% |
| `affiliate-autonomous-agent` | **ONLINE** | 22230m | 1 | 163.1MB | 0.3% |
| `affiliate-reddit-scout` | **STOPPED** | 53846m | 20 | 0MB | 0% |
| `affiliate-fleet-commander` | **STOPPED** | 34896m | 0 | 0MB | 0% |
| `cj-promoradar-sync` | **STOPPED** | 34896m | 0 | 0MB | 0% |
| `promoradar-reporter-daemon` | **ONLINE** | 20312m | 0 | 18.4MB | 0% |
| `affiliate-gemini-bridge` | **ONLINE** | 20301m | 0 | 58.8MB | 0.3% |

---

## 5. SQLite Content Queue Telemetry (`content_queue_v2`)
- **Queue Metrics:** `TOTAL:3820;DIRTY_MARKDOWN:0;STATUS:{'APPROVED': 91, 'CANCELLED': 43, 'DISPATCHED': 3643, 'POSTED': 43}`
- **Markdown Bold Sanity Check:** 0 raw `**` in Twitter feeds.

---

## 6. Recent Git Commits on `promoradar-portal`
```text
bf4d809 Co-authored-by: Copilot <223556219+Copilot@users.noreply.github.com>
a3ea697 feat(blog): add verification CTA and refresh telemetry
16561bd feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
7bbd122 chore(catalog): automated daily admitad & cj catalog sync [skip ci]
fad40e9 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
dc146a0 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
140ac0e chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
14d8558 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
4f6f4e2 chore(catalog): automated daily admitad & cj catalog sync [skip ci]
06e717a fix(ci): disable incomplete ssh deployment step in github actions to prevent blank releases
```

---
*Note: This snapshot is continuously synced with Google Drive (`affiliate` folder: `1XFVlk8CUeiHCJZJsRAc0Shbw3z-fFw7_`) and GitHub.*
