# PromoRadar & FlirtCheck — Production Server Live Status Snapshot
*Generated automatically by `sync_ecosystem_state.cjs` at: 2026-12-25T23:51:45.747Z*

---

## 1. High-Level System Architecture & Live Releases
- **Target Host:** DigitalOcean Droplet `77.216.184.165` (Frankfurt / Ubuntu 24.04 LTS)
- **Active Git Commit:** `c3729c0020fef6925d42af3804b0bd0a2b28755d` (Branch: `promoradar-portal`)
- **PromoRadar Active Release:** `none`
- **FlirtCheck Active Release:** `/var/www/flirtcheck.site/releases/rel_1798223970884`
- **Local Working Tree:** `?? blog/public/images/posts/ghost-banning-and-feed-throttling-forensic-analysis-of-shadowban--3886.webp
?? blog/src/content/posts/ghost-banning-and-feed-throttling-forensic-analysis-of-shadowban--3886.md`

---

## 2. HTTPS Availability & Latency Matrix
| Service | Target URL | HTTP Status | Response Time | Content Size |
|---|---|:---:|:---:|:---:|
| **PromoRadar** | `https://promoradar.store/` | **200** | 5426ms | 528.3 KB |
| **PromoRadar** | `https://promoradar.store/llms.txt` | **200** | 561ms | 6.9 KB |
| **FlirtCheck** | `https://flirtcheck.site/` | **200** | 1280ms | 486.0 KB |
| **FlirtCheck** | `https://flirtcheck.site/llms.txt` | **200** | 839ms | 40.2 KB |

---

## 3. Server Resource Telemetry
### RAM Allocation (`free -m`)
```text
total        used        free      shared  buff/cache   available
Mem:           11960        7664        3825          18         890        4295
Swap:           2047         217        1830
```

### Disk Usage (`df -h /`)
```text
Filesystem      Size  Used Avail Use% Mounted on
/dev/sda1        96G   23G   74G  24% /
```

---

## 4. PM2 Daemon Fleet Status
| Daemon Name | Status | Uptime | Restarts | Memory | CPU |
|---|:---:|:---:|:---:|:---:|:---:|
| `pm2-logrotate` | **ONLINE** | 1105m | 0 | 80.8MB | 0.6% |
| `affiliate-scheduler` | **ONLINE** | 1105m | 0 | 126.1MB | 0.3% |
| `affiliate-health-monitor` | **ONLINE** | 1105m | 0 | 84.4MB | 0.4% |
| `cpa-keepalive` | **ONLINE** | 1105m | 0 | 122.1MB | 0.1% |
| `blog-syndication` | **ONLINE** | 0m | 21141 | 61.2MB | 0% |
| `cj-promoradar-sync` | **ONLINE** | 1105m | 0 | 70.3MB | 0.4% |
| `admitad-auto-applier` | **STOPPED** | 52m | 0 | 0MB | 0% |
| `awin-auto-applier` | **STOPPED** | 52m | 0 | 0MB | 0% |
| `awin-promoradar-sync` | **STOPPED** | 52m | 1 | 0MB | 0% |
| `promoradar-ssr` | **ONLINE** | 10m | 6 | 175.7MB | 64.8% |
| `promoradar-blog-daily` | **ONLINE** | 1012m | 0 | 73.5MB | 0.4% |
| `promoradar-blog-weekly` | **STOPPED** | 6712m | 11 | 0MB | 0% |
| `promoradar-blog-monthly` | **STOPPED** | 7361m | 11 | 0MB | 0% |
| `promoradar-blog-guide` | **STOPPED** | 3712m | 0 | 0MB | 0% |
| `promoradar-link-audit` | **ONLINE** | 1105m | 0 | 70.7MB | 0.3% |

---

## 5. SQLite Content Queue Telemetry (`content_queue_v2`)
- **Queue Metrics:** `TOTAL:4042;DIRTY_MARKDOWN:0;STATUS:{'APPROVED': 30, 'CANCELLED': 43, 'DISPATCHED': 3886, 'POSTED': 43, 'REJECTED': 31, 'pending': 9}`
- **Markdown Bold Sanity Check:** 0 raw `**` in Twitter feeds.

---

## 6. Recent Git Commits on `promoradar-portal`
```text
c3729c00 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
0d6ef5bf feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
d0b867d4 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
c6047b3f feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
c678d7bf chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
47300c30 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
9c132ffa chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
0a6ddfaa feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
b88f6f3f chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
227b3a97 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
```

---
*Note: This snapshot is continuously synced with Google Drive (`affiliate` folder: `1XFVlk8CUeiHCJZJsRAc0Shbw3z-fFw7_`) and GitHub.*
