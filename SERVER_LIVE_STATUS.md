# PromoRadar & FlirtCheck — Production Server Live Status Snapshot
*Generated automatically by `sync_ecosystem_state.cjs` at: 2026-12-17T05:39:09.161Z*

---

## 1. High-Level System Architecture & Live Releases
- **Target Host:** DigitalOcean Droplet `178.128.199.28` (Frankfurt / Ubuntu 24.04 LTS)
- **Active Git Commit:** `d8b26cea8311a501b056f1f219ae8faf8456f0e7` (Branch: `promoradar-portal`)
- **PromoRadar Active Release:** `none`
- **FlirtCheck Active Release:** `/var/www/flirtcheck.site/releases/rel_1797470591948`
- **Local Working Tree:** `M artifacts_admitad/promoradar_sync_state.json
 M deals-portal/src/data/couponsData.ts`

---

## 2. HTTPS Availability & Latency Matrix
| Service | Target URL | HTTP Status | Response Time | Content Size |
|---|---|:---:|:---:|:---:|
| **PromoRadar** | `https://promoradar.store/` | **200** | 9898ms | 2183.0 KB |
| **PromoRadar** | `https://promoradar.store/llms.txt` | **200** | 417ms | 6.2 KB |
| **FlirtCheck** | `https://flirtcheck.site/` | **200** | 916ms | 410.7 KB |
| **FlirtCheck** | `https://flirtcheck.site/llms.txt` | **200** | 562ms | 31.9 KB |

---

## 3. Server Resource Telemetry
### RAM Allocation (`free -m`)
```text
total        used        free      shared  buff/cache   available
Mem:           11960        2414        8521          44        1374        9545
Swap:           2047           0        2047
```

### Disk Usage (`df -h /`)
```text
Filesystem      Size  Used Avail Use% Mounted on
/dev/sda1        96G   17G   80G  17% /
```

---

## 4. PM2 Daemon Fleet Status
| Daemon Name | Status | Uptime | Restarts | Memory | CPU |
|---|:---:|:---:|:---:|:---:|:---:|
| `pm2-logrotate` | **ONLINE** | 1457m | 0 | 81.7MB | 0.8% |
| `promoradar-ssr` | **ONLINE** | 37m | 20 | 176.2MB | 8.7% |
| `affiliate-dashboard` | **ONLINE** | 1457m | 0 | 218.2MB | 0.7% |
| `affiliate-scheduler` | **ONLINE** | 1457m | 0 | 191.4MB | 0.4% |
| `affiliate-health-monitor` | **ONLINE** | 1457m | 0 | 84.0MB | 0.4% |
| `affiliate-telegram-bot` | **ONLINE** | 1457m | 0 | 98.6MB | 1.2% |
| `cpa-keepalive` | **ONLINE** | 1455m | 0 | 189.9MB | 0.5% |
| `blog-syndication` | **ONLINE** | 1455m | 0 | 98.7MB | 0.7% |
| `cj-promoradar-sync` | **ONLINE** | 1455m | 0 | 70.8MB | 0.6% |
| `admitad-auto-applier` | **STOPPED** | 39m | 0 | 0MB | 0% |
| `awin-auto-applier` | **STOPPED** | 39m | 0 | 0MB | 0% |
| `awin-promoradar-sync` | **STOPPED** | 39m | 0 | 0MB | 0% |
| `promoradar-auto-publish` | **STOPPED** | 39m | 0 | 0MB | 0% |

---

## 5. SQLite Content Queue Telemetry (`content_queue_v2`)
- **Queue Metrics:** `TOTAL:4033;DIRTY_MARKDOWN:0;STATUS:{'APPROVED': 61, 'CANCELLED': 43, 'DISPATCHED': 3886, 'POSTED': 43}`
- **Markdown Bold Sanity Check:** 0 raw `**` in Twitter feeds.

---

## 6. Recent Git Commits on `promoradar-portal`
```text
d8b26ce chore(catalog): automated daily admitad & cj catalog sync [skip ci]
f6af926 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
a1d5973 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
67769ef chore(catalog): automated daily admitad & cj catalog sync [skip ci]
ae418f7 feat(cj): add session updater, keep-alive worker and tests
7ee02fc chore(catalog): automated daily admitad & cj catalog sync [skip ci]
5d11774 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
d29b096 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
2bbbb4e chore(catalog): automated daily admitad & cj catalog sync [skip ci]
50d7ff1 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
```

---
*Note: This snapshot is continuously synced with Google Drive (`affiliate` folder: `1XFVlk8CUeiHCJZJsRAc0Shbw3z-fFw7_`) and GitHub.*
