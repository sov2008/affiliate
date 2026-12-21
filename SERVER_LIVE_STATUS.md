# PromoRadar & FlirtCheck — Production Server Live Status Snapshot
*Generated automatically by `sync_ecosystem_state.cjs` at: 2026-12-20T23:19:35.224Z*

---

## 1. High-Level System Architecture & Live Releases
- **Target Host:** DigitalOcean Droplet `77.216.184.165` (Frankfurt / Ubuntu 24.04 LTS)
- **Active Git Commit:** `2cea9d34b849a050ad77ac20bb751d8af5ca2103` (Branch: `promoradar-portal`)
- **PromoRadar Active Release:** `none`
- **FlirtCheck Active Release:** `/var/www/flirtcheck.site/releases/rel_1797786547322`
- **Local Working Tree:** `?? blog/public/images/posts/ghost-banning-and-feed-throttling-forensic-analysis-of-shadowban--3414.webp
?? blog/src/content/posts/ghost-banning-and-feed-throttling-forensic-analysis-of-shadowban--3414.md`

---

## 2. HTTPS Availability & Latency Matrix
| Service | Target URL | HTTP Status | Response Time | Content Size |
|---|---|:---:|:---:|:---:|
| **PromoRadar** | `https://promoradar.store/` | **200** | 2727ms | 882.4 KB |
| **PromoRadar** | `https://promoradar.store/llms.txt` | **200** | 376ms | 7.0 KB |
| **FlirtCheck** | `https://flirtcheck.site/` | **200** | 794ms | 442.3 KB |
| **FlirtCheck** | `https://flirtcheck.site/llms.txt` | **200** | 439ms | 35.2 KB |

---

## 3. Server Resource Telemetry
### RAM Allocation (`free -m`)
```text
total        used        free      shared  buff/cache   available
Mem:           11960        6453        5116          54         783        5506
Swap:           2047           0        2047
```

### Disk Usage (`df -h /`)
```text
Filesystem      Size  Used Avail Use% Mounted on
/dev/sda1        96G   20G   76G  21% /
```

---

## 4. PM2 Daemon Fleet Status
| Daemon Name | Status | Uptime | Restarts | Memory | CPU |
|---|:---:|:---:|:---:|:---:|:---:|
| `pm2-logrotate` | **ONLINE** | 6837m | 0 | 82.5MB | 0% |
| `affiliate-scheduler` | **ONLINE** | 6837m | 0 | 191.7MB | 3.3% |
| `affiliate-health-monitor` | **ONLINE** | 6837m | 0 | 84.0MB | 0% |
| `affiliate-telegram-bot` | **ONLINE** | 6837m | 0 | 99.5MB | 0% |
| `cpa-keepalive` | **ONLINE** | 6836m | 0 | 195.1MB | 0% |
| `blog-syndication` | **ONLINE** | 6836m | 0 | 99.5MB | 1.7% |
| `cj-promoradar-sync` | **ONLINE** | 6836m | 0 | 70.8MB | 0% |
| `admitad-auto-applier` | **STOPPED** | 20m | 0 | 0MB | 0% |
| `awin-auto-applier` | **STOPPED** | 20m | 0 | 0MB | 0% |
| `awin-promoradar-sync` | **STOPPED** | 20m | 0 | 0MB | 0% |
| `promoradar-ssr` | **ONLINE** | 18m | 90 | 176.4MB | 0% |
| `promoradar-blog-daily` | **STOPPED** | 129m | 11 | 0MB | 0% |
| `promoradar-blog-weekly` | **STOPPED** | 129m | 11 | 0MB | 0% |
| `promoradar-blog-monthly` | **STOPPED** | 129m | 11 | 0MB | 0% |
| `promoradar-blog-guide` | **STOPPED** | 129m | 0 | 0MB | 0% |
| `promoradar-link-audit` | **STOPPED** | 129m | 1 | 0MB | 0% |

---

## 5. SQLite Content Queue Telemetry (`content_queue_v2`)
- **Queue Metrics:** `TOTAL:4039;DIRTY_MARKDOWN:0;STATUS:{'APPROVED': 61, 'CANCELLED': 43, 'DISPATCHED': 3886, 'POSTED': 43, 'pending': 6}`
- **Markdown Bold Sanity Check:** 0 raw `**` in Twitter feeds.

---

## 6. Recent Git Commits on `promoradar-portal`
```text
2cea9d34 feat(ops): upgrade /ops layout with Blog, Alerts, Disk telemetry, fix CJ env aliases, and reclaim hung PM2 cron RAM
c94e9271 fix(audit): resolve final Contabo Rule 12 dead links and brand aliases
826728d3 feat: add PromoRadar deployment workflow and affiliate link audit tools
028bd0ad chore(ops): log Rule 12 topFailures in deploy_atomic.sh when failing
0c7839eb chore(tests): fix catalog_safety.test.cjs and remove temporary audit scripts
2f9bd406 Merge remote-tracking branch 'origin/promoradar-portal' into promoradar-portal
1617e65d chore(ops): harden catalog hygiene, clear Awin Rule 12 failures, and eliminate Contabo ops drift
7dca8570 chore(catalog): automated continuous CPA multi-network catalog sync [skip ci]
a98f7310 fix(ops): guard PM2 blog crons on deploy, restore Core Automation status, and clear final Rule 12 links
75496fb5 fix(ops): sync couponsData.ts on Contabo, fix Run Audit contrast, and add Rule 12 Telegram alert
```

---
*Note: This snapshot is continuously synced with Google Drive (`affiliate` folder: `1XFVlk8CUeiHCJZJsRAc0Shbw3z-fFw7_`) and GitHub.*
