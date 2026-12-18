# PromoRadar & FlirtCheck — Production Server Live Status Snapshot
*Generated automatically by `sync_ecosystem_state.cjs` at: 2026-12-18T10:28:09.255Z*

---

## 1. High-Level System Architecture & Live Releases
- **Target Host:** DigitalOcean Droplet `77.216.184.165` (Frankfurt / Ubuntu 24.04 LTS)
- **Active Git Commit:** `e855249e8fb5d638e399b00583183239b52570be` (Branch: `promoradar-portal`)
- **PromoRadar Active Release:** `none`
- **FlirtCheck Active Release:** `/var/www/flirtcheck.site/releases/rel_1797550212671`
- **Local Working Tree:** `?? blog/public/images/posts/ghost-banning-and-feed-throttling-forensic-analysis-of-shadowban--0931.webp
?? blog/src/content/posts/ghost-banning-and-feed-throttling-forensic-analysis-of-shadowban--0931.md`

---

## 2. HTTPS Availability & Latency Matrix
| Service | Target URL | HTTP Status | Response Time | Content Size |
|---|---|:---:|:---:|:---:|
| **PromoRadar** | `https://promoradar.store/` | **200** | 2342ms | 740.5 KB |
| **PromoRadar** | `https://promoradar.store/llms.txt` | **200** | 424ms | 7.0 KB |
| **FlirtCheck** | `https://flirtcheck.site/` | **200** | 933ms | 420.4 KB |
| **FlirtCheck** | `https://flirtcheck.site/llms.txt` | **200** | 569ms | 32.9 KB |

---

## 3. Server Resource Telemetry
### RAM Allocation (`free -m`)
```text
total        used        free      shared  buff/cache   available
Mem:           11960        3629        7834          48         883        8331
Swap:           2047           0        2047
```

### Disk Usage (`df -h /`)
```text
Filesystem      Size  Used Avail Use% Mounted on
/dev/sda1        96G   19G   78G  20% /
```

---

## 4. PM2 Daemon Fleet Status
| Daemon Name | Status | Uptime | Restarts | Memory | CPU |
|---|:---:|:---:|:---:|:---:|:---:|
| `pm2-logrotate` | **ONLINE** | 3186m | 0 | 82.2MB | 0.3% |
| `affiliate-scheduler` | **ONLINE** | 3186m | 0 | 191.7MB | 0.2% |
| `affiliate-health-monitor` | **ONLINE** | 3186m | 0 | 84.0MB | 0.2% |
| `affiliate-telegram-bot` | **ONLINE** | 3186m | 0 | 98.8MB | 0.3% |
| `cpa-keepalive` | **ONLINE** | 3184m | 0 | 191.2MB | 0.2% |
| `blog-syndication` | **ONLINE** | 3184m | 0 | 99.0MB | 0.2% |
| `cj-promoradar-sync` | **ONLINE** | 3184m | 0 | 70.8MB | 0.2% |
| `admitad-auto-applier` | **STOPPED** | 28m | 0 | 0MB | 0% |
| `awin-auto-applier` | **STOPPED** | 28m | 0 | 0MB | 0% |
| `awin-promoradar-sync` | **STOPPED** | 88m | 0 | 0MB | 0% |
| `promoradar-ssr` | **ONLINE** | 12m | 35 | 180.6MB | 16% |

---

## 5. SQLite Content Queue Telemetry (`content_queue_v2`)
- **Queue Metrics:** `TOTAL:4033;DIRTY_MARKDOWN:0;STATUS:{'APPROVED': 61, 'CANCELLED': 43, 'DISPATCHED': 3886, 'POSTED': 43}`
- **Markdown Bold Sanity Check:** 0 raw `**` in Twitter feeds.

---

## 6. Recent Git Commits on `promoradar-portal`
```text
e855249 fix(ops): fix cutoffIso scope for True-Zero 0 in ops-dashboard and polish mobile grid
8762fbd feat(ops): add Awin transactions collector (cpa_awin) with 35d split window
eae486d feat(ops): merge affiliate-dashboard core status and recent transactions into /ops
74ecc19 fix(ops): return true-zero 0 instead of null when cpa_admitad status is ok
6482e36 feat(ops): add Admitad OAuth2 collector for transactions and applications
30ad2b9 feat(ops): add stateful Telegram alerting engine with hysteresis and cooldowns
db16a89 fix(ci): execute deploy_atomic.sh directly from release tarball
3b762c9 fix(ci): retry external smoke test up to 15s
fda018b fix(ci): cache production node_modules, add local health-check and auto-rollback
eba7ac0 feat(ops): add anonymous outbound click tracker and 14d retention
```

---
*Note: This snapshot is continuously synced with Google Drive (`affiliate` folder: `1XFVlk8CUeiHCJZJsRAc0Shbw3z-fFw7_`) and GitHub.*
