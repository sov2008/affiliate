# PromoRadar & FlirtCheck — Production Server Live Status Snapshot
*Generated automatically by `sync_ecosystem_state.cjs` at: 2026-12-17T23:30:17.304Z*

---

## 1. High-Level System Architecture & Live Releases
- **Target Host:** DigitalOcean Droplet `77.216.184.165` (Frankfurt / Ubuntu 24.04 LTS)
- **Active Git Commit:** `3b7be3e8e3250b3e292f98a99f8a14dda293ba61` (Branch: `promoradar-portal`)
- **PromoRadar Active Release:** `none`
- **FlirtCheck Active Release:** `/var/www/flirtcheck.site/releases/rel_1797529931913`
- **Local Working Tree:** `?? blog/public/images/posts/ghost-banning-and-feed-throttling-forensic-analysis-of-shadowban--5475.webp
?? blog/src/content/posts/ghost-banning-and-feed-throttling-forensic-analysis-of-shadowban--5475.md`

---

## 2. HTTPS Availability & Latency Matrix
| Service | Target URL | HTTP Status | Response Time | Content Size |
|---|---|:---:|:---:|:---:|
| **PromoRadar** | `https://promoradar.store/` | **200** | 2682ms | 740.3 KB |
| **PromoRadar** | `https://promoradar.store/llms.txt` | **200** | 310ms | 7.0 KB |
| **FlirtCheck** | `https://flirtcheck.site/` | **200** | 786ms | 417.2 KB |
| **FlirtCheck** | `https://flirtcheck.site/llms.txt` | **200** | 425ms | 32.5 KB |

---

## 3. Server Resource Telemetry
### RAM Allocation (`free -m`)
```text
total        used        free      shared  buff/cache   available
Mem:           11960        3217        7407          48        1718        8742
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
| `pm2-logrotate` | **ONLINE** | 2528m | 0 | 82.2MB | 0.3% |
| `promoradar-ssr` | **ONLINE** | 8m | 47 | 164.4MB | 15.2% |
| `affiliate-dashboard` | **ONLINE** | 2528m | 0 | 218.3MB | 0.4% |
| `affiliate-scheduler` | **ONLINE** | 2528m | 0 | 191.7MB | 0.3% |
| `affiliate-health-monitor` | **ONLINE** | 2528m | 0 | 84.0MB | 0.3% |
| `affiliate-telegram-bot` | **ONLINE** | 2528m | 0 | 98.8MB | 0.4% |
| `cpa-keepalive` | **ONLINE** | 2526m | 0 | 190.6MB | 0.4% |
| `blog-syndication` | **ONLINE** | 2526m | 0 | 99.0MB | 0.5% |
| `cj-promoradar-sync` | **ONLINE** | 2526m | 0 | 70.8MB | 0.3% |
| `admitad-auto-applier` | **STOPPED** | 30m | 0 | 0MB | 0% |
| `awin-auto-applier` | **STOPPED** | 30m | 0 | 0MB | 0% |
| `awin-promoradar-sync` | **STOPPED** | 30m | 0 | 0MB | 0% |
| `promoradar-auto-publish` | **STOPPED** | 30m | 0 | 0MB | 0% |

---

## 5. SQLite Content Queue Telemetry (`content_queue_v2`)
- **Queue Metrics:** `TOTAL:4033;DIRTY_MARKDOWN:0;STATUS:{'APPROVED': 61, 'CANCELLED': 43, 'DISPATCHED': 3886, 'POSTED': 43}`
- **Markdown Bold Sanity Check:** 0 raw `**` in Twitter feeds.

---

## 6. Recent Git Commits on `promoradar-portal`
```text
3b7be3e chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
0a98133 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
0704774 fix: strict Awin Join verification and test batch of 20
94714b4 feat: increase Awin auto-applier batch size from 15 to 100
5464ad2 fix: use /merchant-profile/{id} URL for Awin programme applications
f9ba89d fix: expand Awin Join button selectors and add page title diagnostics
e45cfce feat: track outbound affiliate_click events in GA4
03f34aa feat: soft low-glare light mode, section textures, and elevated cards
8df94fb feat: seamless partner brands wheel, grid alignment, muted spotlight, and micro-animations
612405a fix: simplify catalog-stats.json.ts imports
```

---
*Note: This snapshot is continuously synced with Google Drive (`affiliate` folder: `1XFVlk8CUeiHCJZJsRAc0Shbw3z-fFw7_`) and GitHub.*
