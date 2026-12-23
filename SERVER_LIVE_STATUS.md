# PromoRadar & FlirtCheck — Production Server Live Status Snapshot
*Generated automatically by `sync_ecosystem_state.cjs` at: 2026-12-23T11:22:11.440Z*

---

## 1. High-Level System Architecture & Live Releases
- **Target Host:** DigitalOcean Droplet `77.216.184.165` (Frankfurt / Ubuntu 24.04 LTS)
- **Active Git Commit:** `985b4511d184f1373b8edaecb2ae38fecc65b317` (Branch: `promoradar-portal`)
- **PromoRadar Active Release:** `none`
- **FlirtCheck Active Release:** `/var/www/flirtcheck.site/releases/rel_1797985191713`
- **Local Working Tree:** `?? blog/public/images/posts/ghost-banning-and-feed-throttling-forensic-analysis-of-shadowban--7676.webp
?? blog/src/content/posts/ghost-banning-and-feed-throttling-forensic-analysis-of-shadowban--7676.md`

---

## 2. HTTPS Availability & Latency Matrix
| Service | Target URL | HTTP Status | Response Time | Content Size |
|---|---|:---:|:---:|:---:|
| **PromoRadar** | `https://promoradar.store/` | **200** | 3076ms | 528.2 KB |
| **PromoRadar** | `https://promoradar.store/llms.txt` | **200** | 457ms | 6.9 KB |
| **FlirtCheck** | `https://flirtcheck.site/` | **200** | 891ms | 464.2 KB |
| **FlirtCheck** | `https://flirtcheck.site/llms.txt` | **200** | 479ms | 37.9 KB |

---

## 3. Server Resource Telemetry
### RAM Allocation (`free -m`)
```text
total        used        free      shared  buff/cache   available
Mem:           11960        8624        2911          14         871        3336
Swap:           2047         591        1456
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
| `pm2-logrotate` | **ONLINE** | 10440m | 0 | 75.5MB | 0.7% |
| `affiliate-scheduler` | **ONLINE** | 2568m | 23 | 86.6MB | 1.5% |
| `affiliate-health-monitor` | **ONLINE** | 10440m | 0 | 73.8MB | 0.9% |
| `affiliate-telegram-bot` | **ONLINE** | 10440m | 0 | 89.0MB | 0.9% |
| `cpa-keepalive` | **ONLINE** | 10438m | 0 | 136.0MB | 0.6% |
| `blog-syndication` | **ONLINE** | 0m | 60135 | 64.4MB | 0% |
| `cj-promoradar-sync` | **ONLINE** | 10438m | 0 | 64.7MB | 0.8% |
| `admitad-auto-applier` | **STOPPED** | 22m | 0 | 0MB | 0% |
| `awin-auto-applier` | **STOPPED** | 22m | 0 | 0MB | 0% |
| `awin-promoradar-sync` | **STOPPED** | 22m | 1 | 0MB | 0% |
| `promoradar-ssr` | **ONLINE** | 5m | 138 | 187.0MB | 23% |
| `promoradar-blog-daily` | **ONLINE** | 262m | 11 | 66.1MB | 0.6% |
| `promoradar-blog-weekly` | **STOPPED** | 3082m | 11 | 0MB | 0% |
| `promoradar-blog-monthly` | **STOPPED** | 3731m | 11 | 0MB | 0% |
| `promoradar-blog-guide` | **STOPPED** | 82m | 0 | 0MB | 0% |
| `promoradar-link-audit` | **ONLINE** | 472m | 2 | 55.7MB | 0.7% |

---

## 5. SQLite Content Queue Telemetry (`content_queue_v2`)
- **Queue Metrics:** `TOTAL:4041;DIRTY_MARKDOWN:0;STATUS:{'APPROVED': 30, 'CANCELLED': 43, 'DISPATCHED': 3886, 'POSTED': 43, 'REJECTED': 31, 'pending': 8}`
- **Markdown Bold Sanity Check:** 0 raw `**` in Twitter feeds.

---

## 6. Recent Git Commits on `promoradar-portal`
```text
985b4511 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
aee86841 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
6207a3f8 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
a0df8443 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
cae810a9 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
104ad90e feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
88f44e69 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
caa5b3c9 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
88023338 fix(logos,sync): skip missing local PNG 404s via manifest and narrow RU terms check
b725e2af fix(sync): narrow BY token in legacy RU/BY/KZ purge regex
```

---
*Note: This snapshot is continuously synced with Google Drive (`affiliate` folder: `1XFVlk8CUeiHCJZJsRAc0Shbw3z-fFw7_`) and GitHub.*
