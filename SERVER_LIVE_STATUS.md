# PromoRadar & FlirtCheck — Production Server Live Status Snapshot
*Generated automatically by `sync_ecosystem_state.cjs` at: 2027-01-01T06:25:39.415Z*

---

## 1. High-Level System Architecture & Live Releases
- **Target Host:** DigitalOcean Droplet `77.216.184.165` (Frankfurt / Ubuntu 24.04 LTS)
- **Active Git Commit:** `4961271371213d06939e399e27aaf7e4e8c0688c` (Branch: `promoradar-portal`)
- **PromoRadar Active Release:** `none`
- **FlirtCheck Active Release:** `/var/www/flirtcheck.site/releases/rel_1798766484859`
- **Local Working Tree:** `M deals-portal/src/data/couponsData.ts`

---

## 2. HTTPS Availability & Latency Matrix
| Service | Target URL | HTTP Status | Response Time | Content Size |
|---|---|:---:|:---:|:---:|
| **PromoRadar** | `https://promoradar.store/` | **200** | 6228ms | 470.3 KB |
| **PromoRadar** | `https://promoradar.store/llms.txt` | **200** | 370ms | 6.3 KB |
| **FlirtCheck** | `https://flirtcheck.site/` | **200** | 963ms | 535.3 KB |
| **FlirtCheck** | `https://flirtcheck.site/llms.txt` | **200** | 588ms | 45.8 KB |

---

## 3. Server Resource Telemetry
### RAM Allocation (`free -m`)
```text
total        used        free      shared  buff/cache   available
Mem:           11960        2739        9056          41         507        9220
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
| `pm2-logrotate` | **ONLINE** | 2732m | 0 | 80.9MB | 1.7% |
| `affiliate-scheduler` | **ONLINE** | 2732m | 0 | 126.4MB | 0.6% |
| `affiliate-health-monitor` | **WAITING RESTART** | 0m | 10755 | 0MB | 0% |
| `cpa-keepalive` | **ONLINE** | 2732m | 0 | 124.0MB | 3.3% |
| `blog-syndication` | **ONLINE** | 0m | 51640 | 61.7MB | 0% |
| `cj-promoradar-sync` | **ONLINE** | 2732m | 0 | 71.7MB | 0.9% |
| `admitad-auto-applier` | **STOPPED** | 26m | 0 | 0MB | 0% |
| `awin-auto-applier` | **STOPPED** | 26m | 0 | 0MB | 0% |
| `awin-promoradar-sync` | **STOPPED** | 86m | 1 | 0MB | 0% |
| `promoradar-ssr` | **ONLINE** | 320m | 11 | 196.4MB | 1.3% |
| `promoradar-blog-daily` | **ONLINE** | 1406m | 1 | 74.1MB | 0.1% |
| `promoradar-blog-weekly` | **ONLINE** | 2732m | 0 | 73.4MB | 1.3% |
| `promoradar-blog-monthly` | **STOPPED** | 16395m | 11 | 0MB | 0% |
| `promoradar-blog-guide` | **STOPPED** | 2666m | 0 | 0MB | 0% |
| `promoradar-link-audit` | **ONLINE** | 176m | 2 | 66.5MB | 1.2% |

---

## 5. SQLite Content Queue Telemetry (`content_queue_v2`)
- **Queue Metrics:** `TOTAL:4047;DIRTY_MARKDOWN:0;STATUS:{'APPROVED': 30, 'CANCELLED': 43, 'DISPATCHED': 3886, 'POSTED': 43, 'REJECTED': 31, 'pending': 14}`
- **Markdown Bold Sanity Check:** 0 raw `**` in Twitter feeds.

---

## 6. Recent Git Commits on `promoradar-portal`
```text
49612713 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
721dc512 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
58a19397 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
5679ecd3 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
d6b5d5db chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
e1d32116 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
e94bab0f chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
169d50a2 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
5b45b4ff chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
0ba622b1 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
```

---
*Note: This snapshot is continuously synced with Google Drive (`affiliate` folder: `1XFVlk8CUeiHCJZJsRAc0Shbw3z-fFw7_`) and GitHub.*
