# PromoRadar & FlirtCheck — Production Server Live Status Snapshot
*Generated automatically by `sync_ecosystem_state.cjs` at: 2026-12-09T08:41:26.749Z*

---

## 1. High-Level System Architecture & Live Releases
- **Target Host:** DigitalOcean Droplet `178.128.199.28` (Frankfurt / Ubuntu 24.04 LTS)
- **Active Git Commit:** `768969246b4318fea47ad4248de6a4783764b748` (Branch: `promoradar-portal`)
- **PromoRadar Active Release:** `N/A`
- **FlirtCheck Active Release:** `N/A`
- **Local Working Tree:** `?? blog/public/images/posts/the-low-pressure-first-date-formula-why-midday-walks-beat-expensi.webp
?? blog/src/content/posts/the-low-pressure-first-date-formula-why-midday-walks-beat-expensi.md`

---

## 2. HTTPS Availability & Latency Matrix
| Service | Target URL | HTTP Status | Response Time | Content Size |
|---|---|:---:|:---:|:---:|
| **PromoRadar** | `https://promoradar.store/` | **200** | 2937ms | 546.7 KB |
| **PromoRadar** | `https://promoradar.store/llms.txt` | **200** | 428ms | 7.0 KB |
| **FlirtCheck** | `https://flirtcheck.site/` | **200** | 993ms | 355.5 KB |
| **FlirtCheck** | `https://flirtcheck.site/llms.txt` | **200** | 606ms | 26.6 KB |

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
7689692 fix(ci): pass DO_SSH_KEY_PATH to direct_deploy_flirtcheck.cjs
3c58a0b feat: add daily affiliate catalog sync and automated deployment GitHub Actions workflow
c961fdc seo: tighten store page title to ~51 chars
acb2cbb feat: add affiliate pipeline artifacts, blog posts, and NVIDIA NIM store enrichment script
255786a feat(ai): integrate NVIDIA NIM into humanized_copywriter and add store SEO enricher
b78789b feat(ai): integrate NVIDIA NIM client and switch FlirtCheck publisher to nemotron-3.5-lightning
12656e9 feat(categories): add Beauty & Fragrances, Web Hosting, and Insurance & Finance categories
f671661 docs(rules): add Rule 11 for real dynamic catalog counters
889d090 chore(catalog): deploy updated CJ & Admitad catalog (3347 deals) and applier chrome fixes
17ce214 fix(sync): allow non-net_ valid offer IDs in assertCatalogOffersVerified
```

---
*Note: This snapshot is continuously synced with Google Drive (`affiliate` folder: `1XFVlk8CUeiHCJZJsRAc0Shbw3z-fFw7_`) and GitHub.*
