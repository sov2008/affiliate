# PromoRadar & FlirtCheck — Production Server Live Status Snapshot
*Generated automatically by `sync_ecosystem_state.cjs` at: 2026-12-30T14:00:28.876Z*

---

## 1. High-Level System Architecture & Live Releases
- **Target Host:** DigitalOcean Droplet `77.216.184.165` (Frankfurt / Ubuntu 24.04 LTS)
- **Active Git Commit:** `0ba622b113fe0ab86e3c0d031655de10ef6bdb63` (Branch: `promoradar-portal`)
- **PromoRadar Active Release:** `none`
- **FlirtCheck Active Release:** `/var/www/flirtcheck.site/releases/rel_1798631062079`
- **Local Working Tree:** `M deals-portal/src/data/couponsData.ts`

---

## 2. HTTPS Availability & Latency Matrix
| Service | Target URL | HTTP Status | Response Time | Content Size |
|---|---|:---:|:---:|:---:|
| **PromoRadar** | `https://promoradar.store/` | **200** | 5821ms | 528.5 KB |
| **PromoRadar** | `https://promoradar.store/llms.txt` | **200** | 365ms | 6.9 KB |
| **FlirtCheck** | `https://flirtcheck.site/` | **200** | 836ms | 523.1 KB |
| **FlirtCheck** | `https://flirtcheck.site/llms.txt` | **200** | 574ms | 44.5 KB |

---

## 3. Server Resource Telemetry
### RAM Allocation (`free -m`)
```text
total        used        free      shared  buff/cache   available
Mem:           11960        1578       10169          52         524       10382
Swap:           2047           0        2047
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
| `pm2-logrotate` | **ONLINE** | 307m | 0 | 79.2MB | 0.4% |
| `affiliate-scheduler` | **ONLINE** | 307m | 0 | 122.3MB | 0% |
| `affiliate-health-monitor` | **WAITING RESTART** | 0m | 1218 | 0MB | 0% |
| `cpa-keepalive` | **ONLINE** | 307m | 0 | 119.9MB | 0.4% |
| `blog-syndication` | **ONLINE** | 0m | 5884 | 64.7MB | 0% |
| `cj-promoradar-sync` | **ONLINE** | 307m | 0 | 67.3MB | 0% |
| `admitad-auto-applier` | **STOPPED** | 0m | 0 | 0MB | 0% |
| `awin-auto-applier` | **ONLINE** | 0m | 0 | 105.8MB | 8.5% |
| `awin-promoradar-sync` | **STOPPED** | 60m | 1 | 0MB | 0% |
| `promoradar-ssr` | **ONLINE** | 150m | 1 | 214.8MB | 0.4% |
| `promoradar-blog-daily` | **STOPPED** | 1860m | 1 | 0MB | 0% |
| `promoradar-blog-weekly` | **ONLINE** | 307m | 0 | 69.0MB | 0% |
| `promoradar-blog-monthly` | **STOPPED** | 13970m | 11 | 0MB | 0% |
| `promoradar-blog-guide` | **STOPPED** | 240m | 0 | 0MB | 0% |
| `promoradar-link-audit` | **ONLINE** | 307m | 0 | 67.0MB | 0% |

---

## 5. SQLite Content Queue Telemetry (`content_queue_v2`)
- **Queue Metrics:** `TOTAL:4047;DIRTY_MARKDOWN:0;STATUS:{'APPROVED': 30, 'CANCELLED': 43, 'DISPATCHED': 3886, 'POSTED': 43, 'REJECTED': 31, 'pending': 14}`
- **Markdown Bold Sanity Check:** 0 raw `**` in Twitter feeds.

---

## 6. Recent Git Commits on `promoradar-portal`
```text
0ba622b1 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
7290bf49 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
b6f3a70b feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
1e20cd54 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
fb0d09b4 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
9d6be66e feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
e8a4b523 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
ef9fb557 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
0fbf378c feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
3b950945 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
```

---
*Note: This snapshot is continuously synced with Google Drive (`affiliate` folder: `1XFVlk8CUeiHCJZJsRAc0Shbw3z-fFw7_`) and GitHub.*
