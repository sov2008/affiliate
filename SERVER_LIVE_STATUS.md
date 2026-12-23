# PromoRadar & FlirtCheck — Production Server Live Status Snapshot
*Generated automatically by `sync_ecosystem_state.cjs` at: 2026-12-23T22:47:41.103Z*

---

## 1. High-Level System Architecture & Live Releases
- **Target Host:** DigitalOcean Droplet `77.216.184.165` (Frankfurt / Ubuntu 24.04 LTS)
- **Active Git Commit:** `05552c804ec864d69301f517fc0614625574a063` (Branch: `promoradar-portal`)
- **PromoRadar Active Release:** `none`
- **FlirtCheck Active Release:** `/var/www/flirtcheck.site/releases/rel_1798024923255`
- **Local Working Tree:** `M deals-portal/src/data/couponsData.ts`

---

## 2. HTTPS Availability & Latency Matrix
| Service | Target URL | HTTP Status | Response Time | Content Size |
|---|---|:---:|:---:|:---:|
| **PromoRadar** | `https://promoradar.store/` | **200** | 5775ms | 528.2 KB |
| **PromoRadar** | `https://promoradar.store/llms.txt` | **200** | 549ms | 6.9 KB |
| **FlirtCheck** | `https://flirtcheck.site/` | **200** | 1124ms | 467.2 KB |
| **FlirtCheck** | `https://flirtcheck.site/llms.txt` | **200** | 613ms | 38.2 KB |

---

## 3. Server Resource Telemetry
### RAM Allocation (`free -m`)
```text
total        used        free      shared  buff/cache   available
Mem:           11960        9826        1691           8         850        2133
Swap:           2047         772        1275
```

### Disk Usage (`df -h /`)
```text
Filesystem      Size  Used Avail Use% Mounted on
/dev/sda1        96G   23G   73G  24% /
```

---

## 4. PM2 Daemon Fleet Status
| Daemon Name | Status | Uptime | Restarts | Memory | CPU |
|---|:---:|:---:|:---:|:---:|:---:|
| `pm2-logrotate` | **ONLINE** | 11125m | 0 | 74.5MB | 0.5% |
| `affiliate-scheduler` | **ONLINE** | 3253m | 23 | 85.2MB | 0.3% |
| `affiliate-health-monitor` | **ONLINE** | 11125m | 0 | 70.2MB | 0.3% |
| `affiliate-telegram-bot` | **ONLINE** | 11125m | 0 | 88.1MB | 0.4% |
| `cpa-keepalive` | **ONLINE** | 11124m | 0 | 133.6MB | 0.3% |
| `blog-syndication` | **ONLINE** | 0m | 73099 | 64.7MB | 0% |
| `cj-promoradar-sync` | **ONLINE** | 11124m | 0 | 60.9MB | 0.3% |
| `admitad-auto-applier` | **STOPPED** | 48m | 0 | 0MB | 0% |
| `awin-auto-applier` | **STOPPED** | 48m | 0 | 0MB | 0% |
| `awin-promoradar-sync` | **STOPPED** | 108m | 1 | 0MB | 0% |
| `promoradar-ssr` | **ONLINE** | 258m | 140 | 190.3MB | 12.3% |
| `promoradar-blog-daily` | **ONLINE** | 948m | 11 | 57.3MB | 0.2% |
| `promoradar-blog-weekly` | **STOPPED** | 3768m | 11 | 0MB | 0% |
| `promoradar-blog-monthly` | **STOPPED** | 4417m | 11 | 0MB | 0% |
| `promoradar-blog-guide` | **STOPPED** | 768m | 0 | 0MB | 0% |
| `promoradar-link-audit` | **ONLINE** | 1158m | 2 | 56.2MB | 0.3% |

---

## 5. SQLite Content Queue Telemetry (`content_queue_v2`)
- **Queue Metrics:** `TOTAL:4041;DIRTY_MARKDOWN:0;STATUS:{'APPROVED': 30, 'CANCELLED': 43, 'DISPATCHED': 3886, 'POSTED': 43, 'REJECTED': 31, 'pending': 8}`
- **Markdown Bold Sanity Check:** 0 raw `**` in Twitter feeds.

---

## 6. Recent Git Commits on `promoradar-portal`
```text
05552c80 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
7fe2f47b feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
985b4511 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
aee86841 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
6207a3f8 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
a0df8443 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
cae810a9 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
104ad90e feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
88f44e69 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
caa5b3c9 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
```

---
*Note: This snapshot is continuously synced with Google Drive (`affiliate` folder: `1XFVlk8CUeiHCJZJsRAc0Shbw3z-fFw7_`) and GitHub.*
