# PromoRadar & FlirtCheck — Production Server Live Status Snapshot
*Generated automatically by `sync_ecosystem_state.cjs` at: 2026-12-09T09:35:46.341Z*

---

## 1. High-Level System Architecture & Live Releases
- **Target Host:** DigitalOcean Droplet `178.128.199.28` (Frankfurt / Ubuntu 24.04 LTS)
- **Active Git Commit:** `573d8af275d51dfcc458a1c62e97e9755f521700` (Branch: `promoradar-portal`)
- **PromoRadar Active Release:** `N/A`
- **FlirtCheck Active Release:** `N/A`
- **Local Working Tree:** `?? blog/public/images/posts/reverse-image-search-evasion-how-fraudsters-mirror-and-diffuse-st.webp
?? blog/src/content/posts/reverse-image-search-evasion-how-fraudsters-mirror-and-diffuse-st.md`

---

## 2. HTTPS Availability & Latency Matrix
| Service | Target URL | HTTP Status | Response Time | Content Size |
|---|---|:---:|:---:|:---:|
| **PromoRadar** | `https://promoradar.store/` | **200** | 2840ms | 546.7 KB |
| **PromoRadar** | `https://promoradar.store/llms.txt` | **200** | 464ms | 7.0 KB |
| **FlirtCheck** | `https://flirtcheck.site/` | **200** | 987ms | 379.4 KB |
| **FlirtCheck** | `https://flirtcheck.site/llms.txt` | **200** | 592ms | 28.5 KB |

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
573d8af feat(ci): add CJ Affiliate sync (cj_promoradar_sync.cjs) to daily-catalog-sync
d106dbc feat(ci): enable Awin catalog sync alongside Admitad in daily-catalog-sync
1fa8cf8 chore(catalog): automated daily admitad & cj catalog sync [skip ci]
3067656 feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
032d03a chore(catalog): automated daily admitad & cj catalog sync [skip ci]
4a0dfc4 fix(ci): pass PROMORADAR_SSH_KEY_PATH to direct_deploy_promoradar.cjs
b1562f8 fix(ci): pass PROMORADAR_SSH_HOST and PROMORADAR_SSH_USER to deploy script
b2ea9ca fix(ci): pass PROMORADAR_SSH_PRIVATE_KEY from DO_SSH_KEY secret
597c61b feat(blog): publish autonomous investigative articles & forensic assets [skip ci]
7689692 fix(ci): pass DO_SSH_KEY_PATH to direct_deploy_flirtcheck.cjs
```

---
*Note: This snapshot is continuously synced with Google Drive (`affiliate` folder: `1XFVlk8CUeiHCJZJsRAc0Shbw3z-fFw7_`) and GitHub.*
