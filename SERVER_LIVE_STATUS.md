# PromoRadar & FlirtCheck — Production Server Live Status Snapshot
*Generated automatically by `sync_ecosystem_state.cjs` at: 2026-12-21T06:03:59.959Z*

---

## 1. High-Level System Architecture & Live Releases
- **Target Host:** DigitalOcean Droplet `77.216.184.165` (Frankfurt / Ubuntu 24.04 LTS)
- **Active Git Commit:** `7434b7133187a52c49f05c5870e72d4ef9535bf2` (Branch: `promoradar-portal`)
- **PromoRadar Active Release:** `none`
- **FlirtCheck Active Release:** `/var/www/flirtcheck.site/releases/rel_1797808770166`
- **Local Working Tree:** `?? blog/public/images/posts/ghost-banning-and-feed-throttling-forensic-analysis-of-shadowban--0795.webp
?? blog/src/content/posts/ghost-banning-and-feed-throttling-forensic-analysis-of-shadowban--0795.md`

---

## 2. HTTPS Availability & Latency Matrix
| Service | Target URL | HTTP Status | Response Time | Content Size |
|---|---|:---:|:---:|:---:|
| **PromoRadar** | `https://promoradar.store/` | **200** | 1834ms | 514.4 KB |
| **PromoRadar** | `https://promoradar.store/llms.txt` | **200** | 347ms | 7.0 KB |
| **FlirtCheck** | `https://flirtcheck.site/` | **200** | 787ms | 445.4 KB |
| **FlirtCheck** | `https://flirtcheck.site/llms.txt` | **200** | 426ms | 35.6 KB |

---

## 3. Server Resource Telemetry
### RAM Allocation (`free -m`)
```text
total        used        free      shared  buff/cache   available
Mem:           11960        6166        2915          48        3265        5794
Swap:           2047           0        2047
```

### Disk Usage (`df -h /`)
```text
Filesystem      Size  Used Avail Use% Mounted on
/dev/sda1        96G   21G   76G  22% /
```

---

## 4. PM2 Daemon Fleet Status
| Daemon Name | Status | Uptime | Restarts | Memory | CPU |
|---|:---:|:---:|:---:|:---:|:---:|
| `pm2-logrotate` | **ONLINE** | 7242m | 0 | 82.5MB | 0.2% |
| `affiliate-scheduler` | **ONLINE** | 7242m | 0 | 191.7MB | 0.2% |
| `affiliate-health-monitor` | **ONLINE** | 7242m | 0 | 84.0MB | 0.2% |
| `affiliate-telegram-bot` | **ONLINE** | 7242m | 0 | 99.5MB | 0.2% |
| `cpa-keepalive` | **ONLINE** | 7240m | 0 | 187.2MB | 0.2% |
| `blog-syndication` | **ONLINE** | 7240m | 0 | 99.5MB | 0.2% |
| `cj-promoradar-sync` | **ONLINE** | 7240m | 0 | 70.8MB | 0.2% |
| `admitad-auto-applier` | **STOPPED** | 4m | 0 | 0MB | 0% |
| `awin-auto-applier` | **STOPPED** | 4m | 0 | 0MB | 0% |
| `awin-promoradar-sync` | **STOPPED** | 64m | 0 | 0MB | 0% |
| `promoradar-ssr` | **ONLINE** | 11m | 101 | 222.9MB | 20.4% |
| `promoradar-blog-daily` | **STOPPED** | 533m | 11 | 0MB | 0% |
| `promoradar-blog-weekly` | **STOPPED** | 533m | 11 | 0MB | 0% |
| `promoradar-blog-monthly` | **STOPPED** | 533m | 11 | 0MB | 0% |
| `promoradar-blog-guide` | **STOPPED** | 533m | 0 | 0MB | 0% |
| `promoradar-link-audit` | **STOPPED** | 154m | 1 | 0MB | 0% |

---

## 5. SQLite Content Queue Telemetry (`content_queue_v2`)
- **Queue Metrics:** `TOTAL:4039;DIRTY_MARKDOWN:0;STATUS:{'APPROVED': 61, 'CANCELLED': 43, 'DISPATCHED': 3886, 'POSTED': 43, 'pending': 6}`
- **Markdown Bold Sanity Check:** 0 raw `**` in Twitter feeds.

---

## 6. Recent Git Commits on `promoradar-portal`
```text
7434b713 chore(seo): add BingSiteAuth.xml verification file for flirtcheck.site
2c9f4c64 fix(middleware): allow /stores/directory.json to bypass trailing-slash store lookup
7f47c1d7 perf(dom): remove global 245-img SSR bloat and offload /stores/ directory JSON
c2477add perf(cro): optimize Core Web Vitals, HTML payload, and above-the-fold deal conversion
6fbcd8f6 feat(ops): audit distribution pipeline and surface live content queue telemetry
b9159bd6 fix(seo): align sitemap canonicals with crawl-budget rules and automate IndexNow
3084f11f chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
721dd6cc fix(seo): harden canonicals, sitemap hygiene, JSON-LD, and crawlability
e433c646 Merge branch 'promoradar-portal' of https://github.com/sov2008/affiliate into promoradar-portal
3a8a264d fix(ops): repair /api/track/click pipeline and outbound click telemetry
```

---
*Note: This snapshot is continuously synced with Google Drive (`affiliate` folder: `1XFVlk8CUeiHCJZJsRAc0Shbw3z-fFw7_`) and GitHub.*
