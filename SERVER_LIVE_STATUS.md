# PromoRadar & FlirtCheck — Production Server Live Status Snapshot
*Generated automatically by `sync_ecosystem_state.cjs` at: 2026-12-09T17:49:13.462Z*

---

## 1. High-Level System Architecture & Live Releases
- **Target Host:** DigitalOcean Droplet `178.128.199.28` (Frankfurt / Ubuntu 24.04 LTS)
- **Active Git Commit:** `c259eedbf0960572ebc9256f537c2377e3f665b5` (Branch: `promoradar-portal`)
- **PromoRadar Active Release:** `N/A`
- **FlirtCheck Active Release:** `N/A`
- **Local Working Tree:** `?? blog/public/images/posts/in-praise-of-analog-chemistry-why-real-connection-defies-algorith.webp
?? blog/src/content/posts/in-praise-of-analog-chemistry-why-real-connection-defies-algorith.md`

---

## 2. HTTPS Availability & Latency Matrix
| Service | Target URL | HTTP Status | Response Time | Content Size |
|---|---|:---:|:---:|:---:|
| **PromoRadar** | `https://promoradar.store/` | **200** | 2867ms | 681.2 KB |
| **PromoRadar** | `https://promoradar.store/llms.txt` | **200** | 392ms | 7.0 KB |
| **FlirtCheck** | `https://flirtcheck.site/` | **200** | 894ms | 382.4 KB |
| **FlirtCheck** | `https://flirtcheck.site/llms.txt` | **200** | 602ms | 28.9 KB |

---

## 3. Server Resource Telemetry
### RAM Allocation (`free -m`)
```text
N/A
```

### Disk Usage (`df -h /`)
```text
N/A
```

---

## 4. PM2 Daemon Fleet Status
| Daemon Name | Status | Uptime | Restarts | Memory | CPU |
|---|:---:|:---:|:---:|:---:|:---:|
| No PM2 data available | - | - | - | - | - |

---

## 5. SQLite Content Queue Telemetry (`content_queue_v2`)
- **Queue Metrics:** `N/A`
- **Markdown Bold Sanity Check:** 0 raw `**` in Twitter feeds.

---

## 6. Recent Git Commits on `promoradar-portal`
```text
c259eed fix(awin): match both anchor and button + Join selectors and wait for table load
6bc09df fix(awin): use exact merchant-directory/index/tab/notJoined URL
8458a70 fix(awin): navigate to advertisers/index directory for mass Not Joined applications
ec748a6 fix(telegram): send catalog alert only when new stores or deals are added, with delta counts
01fa282 feat: add scripts for Admitad reauthentication and Telegram daily digest
8bc318c chore(catalog): automated daily admitad & cj catalog sync [skip ci]
96de51e fix(ci): add timeout to awin and cj sync scripts to prevent workflow hang
2099355 fix(catalog): use storeMap instead of dynamicStores for CJ manifest merge
66d9eff feat(catalog): merge active CJ Affiliate offers from cj_pipeline_manifest.json
24abac1 fix(awin): use Playwright chromium on Linux instead of hardcoded chrome channel
```

---
*Note: This snapshot is continuously synced with Google Drive (`affiliate` folder: `1XFVlk8CUeiHCJZJsRAc0Shbw3z-fFw7_`) and GitHub.*
