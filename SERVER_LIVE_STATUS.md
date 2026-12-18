# PromoRadar & FlirtCheck — Production Server Live Status Snapshot
*Generated automatically by `sync_ecosystem_state.cjs` at: 2026-12-18T05:02:33.946Z*

---

## 1. High-Level System Architecture & Live Releases
- **Target Host:** DigitalOcean Droplet `77.216.184.165` (Frankfurt / Ubuntu 24.04 LTS)
- **Active Git Commit:** `57d2ca377b81fa0a04bd30082c16d3a256654c3b` (Branch: `promoradar-portal`)
- **PromoRadar Active Release:** `none`
- **FlirtCheck Active Release:** `/var/www/flirtcheck.site/releases/rel_1797550212671`
- **Local Working Tree:** `M deals-portal/src/data/couponsData.ts`

---

## 2. HTTPS Availability & Latency Matrix
| Service | Target URL | HTTP Status | Response Time | Content Size |
|---|---|:---:|:---:|:---:|
| **PromoRadar** | `https://promoradar.store/` | **500** | 407ms | N/A |
| **PromoRadar** | `https://promoradar.store/llms.txt` | **404** | 376ms | 4.2 KB |
| **FlirtCheck** | `https://flirtcheck.site/` | **200** | 717ms | 420.4 KB |
| **FlirtCheck** | `https://flirtcheck.site/llms.txt` | **200** | 456ms | 32.9 KB |

---

## 3. Server Resource Telemetry
### RAM Allocation (`free -m`)
```text
total        used        free      shared  buff/cache   available
Mem:           11960        6213        4512          52        1609        5746
Swap:           2047           0        2047
```

### Disk Usage (`df -h /`)
```text
Filesystem      Size  Used Avail Use% Mounted on
/dev/sda1        96G   17G   80G  18% /
```

---

## 4. PM2 Daemon Fleet Status
| Daemon Name | Status | Uptime | Restarts | Memory | CPU |
|---|:---:|:---:|:---:|:---:|:---:|
| `pm2-logrotate` | **ONLINE** | 2860m | 0 | 82.2MB | 0.3% |
| `promoradar-ssr` | **ONLINE** | 2m | 49 | 174.0MB | 0.1% |
| `affiliate-dashboard` | **ONLINE** | 2860m | 0 | 218.3MB | 0.4% |
| `affiliate-scheduler` | **ONLINE** | 2860m | 0 | 191.7MB | 0.4% |
| `affiliate-health-monitor` | **ONLINE** | 2860m | 0 | 84.0MB | 0.3% |
| `affiliate-telegram-bot` | **ONLINE** | 2860m | 0 | 98.8MB | 0.6% |
| `cpa-keepalive` | **ONLINE** | 2859m | 0 | 190.8MB | 0.1% |
| `blog-syndication` | **ONLINE** | 2859m | 0 | 99.0MB | 0.3% |
| `cj-promoradar-sync` | **ONLINE** | 2859m | 0 | 70.8MB | 0.3% |
| `admitad-auto-applier` | **STOPPED** | 3m | 0 | 0MB | 0% |
| `awin-auto-applier` | **STOPPED** | 3m | 0 | 0MB | 0% |
| `awin-promoradar-sync` | **STOPPED** | 3m | 0 | 0MB | 0% |
| `promoradar-auto-publish` | **ONLINE** | 3m | 0 | 3.4MB | 0% |

---

## 5. SQLite Content Queue Telemetry (`content_queue_v2`)
- **Queue Metrics:** `TOTAL:4033;DIRTY_MARKDOWN:0;STATUS:{'APPROVED': 61, 'CANCELLED': 43, 'DISPATCHED': 3886, 'POSTED': 43}`
- **Markdown Bold Sanity Check:** 0 raw `**` in Twitter feeds.

---

## 6. Recent Git Commits on `promoradar-portal`
```text
57d2ca3 feat: add live Ops Dashboard (/ops) and /api/ops-dashboard.json
79ceeaa feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
3b7be3e chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
0a98133 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
0704774 fix: strict Awin Join verification and test batch of 20
94714b4 feat: increase Awin auto-applier batch size from 15 to 100
5464ad2 fix: use /merchant-profile/{id} URL for Awin programme applications
f9ba89d fix: expand Awin Join button selectors and add page title diagnostics
e45cfce feat: track outbound affiliate_click events in GA4
03f34aa feat: soft low-glare light mode, section textures, and elevated cards
```

---
*Note: This snapshot is continuously synced with Google Drive (`affiliate` folder: `1XFVlk8CUeiHCJZJsRAc0Shbw3z-fFw7_`) and GitHub.*
