# PromoRadar & FlirtCheck — Production Server Live Status Snapshot
*Generated automatically by `sync_ecosystem_state.cjs` at: 2026-12-21T05:10:26.646Z*

---

## 1. High-Level System Architecture & Live Releases
- **Target Host:** DigitalOcean Droplet `77.216.184.165` (Frankfurt / Ubuntu 24.04 LTS)
- **Active Git Commit:** `e433c646b5ff98ad80788aee05ecf19ab7099df3` (Branch: `promoradar-portal`)
- **PromoRadar Active Release:** `none`
- **FlirtCheck Active Release:** `/var/www/flirtcheck.site/releases/rel_1797808770166`
- **Local Working Tree:** `M deals-portal/src/data/couponsData.ts`

---

## 2. HTTPS Availability & Latency Matrix
| Service | Target URL | HTTP Status | Response Time | Content Size |
|---|---|:---:|:---:|:---:|
| **PromoRadar** | `https://promoradar.store/` | **200** | 7318ms | 882.6 KB |
| **PromoRadar** | `https://promoradar.store/llms.txt` | **200** | 609ms | 7.0 KB |
| **FlirtCheck** | `https://flirtcheck.site/` | **200** | 1409ms | 445.4 KB |
| **FlirtCheck** | `https://flirtcheck.site/llms.txt` | **200** | 802ms | 35.6 KB |

---

## 3. Server Resource Telemetry
### RAM Allocation (`free -m`)
```text
total        used        free      shared  buff/cache   available
Mem:           11960        6348        4274          48        1725        5612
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
| `pm2-logrotate` | **ONLINE** | 7188m | 0 | 82.5MB | 0.3% |
| `affiliate-scheduler` | **ONLINE** | 7188m | 0 | 191.7MB | 0.4% |
| `affiliate-health-monitor` | **ONLINE** | 7188m | 0 | 84.0MB | 0.3% |
| `affiliate-telegram-bot` | **ONLINE** | 7188m | 0 | 99.5MB | 0.4% |
| `cpa-keepalive` | **ONLINE** | 7186m | 0 | 182.1MB | 0.3% |
| `blog-syndication` | **ONLINE** | 7186m | 0 | 99.5MB | 0.3% |
| `cj-promoradar-sync` | **ONLINE** | 7186m | 0 | 70.8MB | 0.3% |
| `admitad-auto-applier` | **STOPPED** | 10m | 0 | 0MB | 0% |
| `awin-auto-applier` | **STOPPED** | 10m | 0 | 0MB | 0% |
| `awin-promoradar-sync` | **STOPPED** | 10m | 0 | 0MB | 0% |
| `promoradar-ssr` | **ONLINE** | 7m | 93 | 244.6MB | 18.4% |
| `promoradar-blog-daily` | **STOPPED** | 480m | 11 | 0MB | 0% |
| `promoradar-blog-weekly` | **STOPPED** | 480m | 11 | 0MB | 0% |
| `promoradar-blog-monthly` | **STOPPED** | 479m | 11 | 0MB | 0% |
| `promoradar-blog-guide` | **STOPPED** | 479m | 0 | 0MB | 0% |
| `promoradar-link-audit` | **STOPPED** | 100m | 1 | 0MB | 0% |

---

## 5. SQLite Content Queue Telemetry (`content_queue_v2`)
- **Queue Metrics:** `TOTAL:4039;DIRTY_MARKDOWN:0;STATUS:{'APPROVED': 61, 'CANCELLED': 43, 'DISPATCHED': 3886, 'POSTED': 43, 'pending': 6}`
- **Markdown Bold Sanity Check:** 0 raw `**` in Twitter feeds.

---

## 6. Recent Git Commits on `promoradar-portal`
```text
e433c646 Merge branch 'promoradar-portal' of https://github.com/sov2008/affiliate into promoradar-portal
3a8a264d fix(ops): repair /api/track/click pipeline and outbound click telemetry
0022a5fd feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
2cea9d34 feat(ops): upgrade /ops layout with Blog, Alerts, Disk telemetry, fix CJ env aliases, and reclaim hung PM2 cron RAM
c94e9271 fix(audit): resolve final Contabo Rule 12 dead links and brand aliases
826728d3 feat: add PromoRadar deployment workflow and affiliate link audit tools
028bd0ad chore(ops): log Rule 12 topFailures in deploy_atomic.sh when failing
0c7839eb chore(tests): fix catalog_safety.test.cjs and remove temporary audit scripts
2f9bd406 Merge remote-tracking branch 'origin/promoradar-portal' into promoradar-portal
1617e65d chore(ops): harden catalog hygiene, clear Awin Rule 12 failures, and eliminate Contabo ops drift
```

---
*Note: This snapshot is continuously synced with Google Drive (`affiliate` folder: `1XFVlk8CUeiHCJZJsRAc0Shbw3z-fFw7_`) and GitHub.*
