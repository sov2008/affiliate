# PromoRadar & FlirtCheck — Production Server Live Status Snapshot
*Generated automatically by `sync_ecosystem_state.cjs` at: 2026-12-17T12:51:05.963Z*

---

## 1. High-Level System Architecture & Live Releases
- **Target Host:** DigitalOcean Droplet `178.128.199.28` (Frankfurt / Ubuntu 24.04 LTS)
- **Active Git Commit:** `942cfba63084beef6697e961649061e10eec9d6a` (Branch: `promoradar-portal`)
- **PromoRadar Active Release:** `none`
- **FlirtCheck Active Release:** `/var/www/flirtcheck.site/releases/rel_1797504831728`
- **Local Working Tree:** `M artifacts_admitad/promoradar_sync_state.json
 M deals-portal/src/data/couponsData.ts`

---

## 2. HTTPS Availability & Latency Matrix
| Service | Target URL | HTTP Status | Response Time | Content Size |
|---|---|:---:|:---:|:---:|
| **PromoRadar** | `https://promoradar.store/` | **200** | 7538ms | 2184.7 KB |
| **PromoRadar** | `https://promoradar.store/llms.txt` | **200** | 325ms | 6.1 KB |
| **FlirtCheck** | `https://flirtcheck.site/` | **200** | 763ms | 414.0 KB |
| **FlirtCheck** | `https://flirtcheck.site/llms.txt` | **200** | 450ms | 32.2 KB |

---

## 3. Server Resource Telemetry
### RAM Allocation (`free -m`)
```text
total        used        free      shared  buff/cache   available
Mem:           11960        2745        8468          48        1105        9215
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
| `pm2-logrotate` | **ONLINE** | 1889m | 0 | 82.2MB | 0.4% |
| `promoradar-ssr` | **ONLINE** | 109m | 25 | 176.9MB | 13.7% |
| `affiliate-dashboard` | **ONLINE** | 1889m | 0 | 218.4MB | 0.4% |
| `affiliate-scheduler` | **ONLINE** | 1889m | 0 | 191.7MB | 0.3% |
| `affiliate-health-monitor` | **ONLINE** | 1889m | 0 | 84.0MB | 0.3% |
| `affiliate-telegram-bot` | **ONLINE** | 1889m | 0 | 98.6MB | 0.3% |
| `cpa-keepalive` | **ONLINE** | 1887m | 0 | 189.5MB | 0.2% |
| `blog-syndication` | **ONLINE** | 1887m | 0 | 98.8MB | 0.5% |
| `cj-promoradar-sync` | **ONLINE** | 1887m | 0 | 70.8MB | 0.3% |
| `admitad-auto-applier` | **STOPPED** | 51m | 0 | 0MB | 0% |
| `awin-auto-applier` | **STOPPED** | 51m | 0 | 0MB | 0% |
| `awin-promoradar-sync` | **STOPPED** | 111m | 0 | 0MB | 0% |
| `promoradar-auto-publish` | **STOPPED** | 111m | 0 | 0MB | 0% |

---

## 5. SQLite Content Queue Telemetry (`content_queue_v2`)
- **Queue Metrics:** `TOTAL:4033;DIRTY_MARKDOWN:0;STATUS:{'APPROVED': 61, 'CANCELLED': 43, 'DISPATCHED': 3886, 'POSTED': 43}`
- **Markdown Bold Sanity Check:** 0 raw `**` in Twitter feeds.

---

## 6. Recent Git Commits on `promoradar-portal`
```text
942cfba feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
d797b17 chore(catalog): automated daily admitad & cj catalog sync [skip ci]
cc8f242 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
d8b26ce chore(catalog): automated daily admitad & cj catalog sync [skip ci]
f6af926 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
a1d5973 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
67769ef chore(catalog): automated daily admitad & cj catalog sync [skip ci]
ae418f7 feat(cj): add session updater, keep-alive worker and tests
7ee02fc chore(catalog): automated daily admitad & cj catalog sync [skip ci]
5d11774 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
```

---
*Note: This snapshot is continuously synced with Google Drive (`affiliate` folder: `1XFVlk8CUeiHCJZJsRAc0Shbw3z-fFw7_`) and GitHub.*
