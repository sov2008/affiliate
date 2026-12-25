# PromoRadar & FlirtCheck — Production Server Live Status Snapshot
*Generated automatically by `sync_ecosystem_state.cjs` at: 2026-12-25T05:39:19.755Z*

---

## 1. High-Level System Architecture & Live Releases
- **Target Host:** DigitalOcean Droplet `77.216.184.165` (Frankfurt / Ubuntu 24.04 LTS)
- **Active Git Commit:** `47300c3035cf16307614ca50dea1f6fb06c566c4` (Branch: `promoradar-portal`)
- **PromoRadar Active Release:** `none`
- **FlirtCheck Active Release:** `/var/www/flirtcheck.site/releases/rel_1798156975107`
- **Local Working Tree:** `M deals-portal/src/data/couponsData.ts`

---

## 2. HTTPS Availability & Latency Matrix
| Service | Target URL | HTTP Status | Response Time | Content Size |
|---|---|:---:|:---:|:---:|
| **PromoRadar** | `https://promoradar.store/` | **200** | 5826ms | 528.3 KB |
| **PromoRadar** | `https://promoradar.store/llms.txt` | **200** | 556ms | 6.9 KB |
| **FlirtCheck** | `https://flirtcheck.site/` | **200** | 1124ms | 479.7 KB |
| **FlirtCheck** | `https://flirtcheck.site/llms.txt` | **200** | 753ms | 39.6 KB |

---

## 3. Server Resource Telemetry
### RAM Allocation (`free -m`)
```text
total        used        free      shared  buff/cache   available
Mem:           11960        6046        5284           3        1023        5913
Swap:           2047         219        1828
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
| `pm2-logrotate` | **ONLINE** | 12m | 0 | 70.5MB | 0.4% |
| `affiliate-scheduler` | **ONLINE** | 12m | 0 | 116.8MB | 0.4% |
| `affiliate-health-monitor` | **ONLINE** | 12m | 0 | 76.0MB | 0.3% |
| `affiliate-telegram-bot` | **ONLINE** | 12m | 0 | 84.2MB | 0.8% |
| `cpa-keepalive` | **ONLINE** | 12m | 0 | 104.7MB | 0.4% |
| `blog-syndication` | **ONLINE** | 0m | 231 | 64.2MB | 0% |
| `cj-promoradar-sync` | **ONLINE** | 12m | 0 | 62.5MB | 0.3% |
| `admitad-auto-applier` | **STOPPED** | 159m | 0 | 0MB | 0% |
| `awin-auto-applier` | **STOPPED** | 159m | 0 | 0MB | 0% |
| `awin-promoradar-sync` | **STOPPED** | 159m | 1 | 0MB | 0% |
| `promoradar-ssr` | **ONLINE** | 12m | 0 | 162.0MB | 16.7% |
| `promoradar-blog-daily` | **STOPPED** | 12m | 0 | 0MB | 0% |
| `promoradar-blog-weekly` | **STOPPED** | 5619m | 11 | 0MB | 0% |
| `promoradar-blog-monthly` | **STOPPED** | 6268m | 11 | 0MB | 0% |
| `promoradar-blog-guide` | **STOPPED** | 2619m | 0 | 0MB | 0% |
| `promoradar-link-audit` | **ONLINE** | 12m | 0 | 62.6MB | 0.3% |

---

## 5. SQLite Content Queue Telemetry (`content_queue_v2`)
- **Queue Metrics:** `TOTAL:4042;DIRTY_MARKDOWN:0;STATUS:{'APPROVED': 30, 'CANCELLED': 43, 'DISPATCHED': 3886, 'POSTED': 43, 'REJECTED': 31, 'pending': 9}`
- **Markdown Bold Sanity Check:** 0 raw `**` in Twitter feeds.

---

## 6. Recent Git Commits on `promoradar-portal`
```text
47300c30 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
9c132ffa chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
0a6ddfaa feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
b88f6f3f chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
227b3a97 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
29a590e2 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
1617a1ac feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
d66deab4 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
05552c80 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
7fe2f47b feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
```

---
*Note: This snapshot is continuously synced with Google Drive (`affiliate` folder: `1XFVlk8CUeiHCJZJsRAc0Shbw3z-fFw7_`) and GitHub.*
