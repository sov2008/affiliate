# PromoRadar & FlirtCheck — Production Server Live Status Snapshot
*Generated automatically by `sync_ecosystem_state.cjs` at: 2027-01-01T19:44:22.812Z*

---

## 1. High-Level System Architecture & Live Releases
- **Target Host:** DigitalOcean Droplet `77.216.184.165` (Frankfurt / Ubuntu 24.04 LTS)
- **Active Git Commit:** `d387c13195acf59bd45a699880e21384ba6fc3e6` (Branch: `promoradar-portal`)
- **PromoRadar Active Release:** `none`
- **FlirtCheck Active Release:** `/var/www/flirtcheck.site/releases/rel_1798806682899`
- **Local Working Tree:** `M deals-portal/src/data/couponsData.ts`

---

## 2. HTTPS Availability & Latency Matrix
| Service | Target URL | HTTP Status | Response Time | Content Size |
|---|---|:---:|:---:|:---:|
| **PromoRadar** | `https://promoradar.store/` | **200** | 1500ms | 470.3 KB |
| **PromoRadar** | `https://promoradar.store/llms.txt` | **200** | 561ms | 6.3 KB |
| **FlirtCheck** | `https://flirtcheck.site/` | **200** | 1061ms | 538.4 KB |
| **FlirtCheck** | `https://flirtcheck.site/llms.txt` | **200** | 774ms | 46.1 KB |

---

## 3. Server Resource Telemetry
### RAM Allocation (`free -m`)
```text
total        used        free      shared  buff/cache   available
Mem:           11960        3655        7888          41         760        8305
Swap:           2047           0        2047
```

### Disk Usage (`df -h /`)
```text
Filesystem      Size  Used Avail Use% Mounted on
/dev/sda1        96G   22G   74G  23% /
```

---

## 4. PM2 Daemon Fleet Status
| Daemon Name | Status | Uptime | Restarts | Memory | CPU |
|---|:---:|:---:|:---:|:---:|:---:|
| `pm2-logrotate` | **ONLINE** | 3531m | 0 | 81.2MB | 9.8% |
| `affiliate-scheduler` | **ONLINE** | 3531m | 0 | 126.4MB | 0.6% |
| `affiliate-health-monitor` | **WAITING RESTART** | 0m | 13866 | 0MB | 0% |
| `cpa-keepalive` | **ONLINE** | 3531m | 0 | 122.8MB | 0.7% |
| `blog-syndication` | **ONLINE** | 0m | 66248 | 61.5MB | 0% |
| `cj-promoradar-sync` | **ONLINE** | 3531m | 0 | 71.7MB | 1.1% |
| `admitad-auto-applier` | **STOPPED** | 44m | 0 | 0MB | 0% |
| `awin-auto-applier` | **STOPPED** | 44m | 0 | 0MB | 0% |
| `awin-promoradar-sync` | **STOPPED** | 44m | 1 | 0MB | 0% |
| `promoradar-ssr` | **ONLINE** | 460m | 13 | 199.6MB | 9.6% |
| `promoradar-blog-daily` | **STOPPED** | 764m | 2 | 0MB | 0% |
| `promoradar-blog-weekly` | **ONLINE** | 3531m | 0 | 73.4MB | 0.8% |
| `promoradar-blog-monthly` | **STOPPED** | 644m | 11 | 0MB | 0% |
| `promoradar-blog-guide` | **STOPPED** | 3464m | 0 | 0MB | 0% |
| `promoradar-link-audit` | **ONLINE** | 974m | 2 | 72.4MB | 0.6% |

---

## 5. SQLite Content Queue Telemetry (`content_queue_v2`)
- **Queue Metrics:** `TOTAL:4049;DIRTY_MARKDOWN:0;STATUS:{'APPROVED': 30, 'CANCELLED': 43, 'DISPATCHED': 3886, 'POSTED': 43, 'REJECTED': 31, 'pending': 16}`
- **Markdown Bold Sanity Check:** 0 raw `**` in Twitter feeds.

---

## 6. Recent Git Commits on `promoradar-portal`
```text
d387c131 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
94cf476f chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
49612713 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
721dc512 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
58a19397 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
5679ecd3 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
d6b5d5db chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
e1d32116 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
e94bab0f chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
169d50a2 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
```

---
*Note: This snapshot is continuously synced with Google Drive (`affiliate` folder: `1XFVlk8CUeiHCJZJsRAc0Shbw3z-fFw7_`) and GitHub.*
