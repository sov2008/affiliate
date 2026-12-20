# Project Architecture & Operations Context (CONTEXT.md)

*Generated: 2026-12-18 | Branch: `promoradar-portal` | Commit: `e855249`*

---

## 1. Projects Overview

Two interconnected web properties sharing **Astro SSG**, **Nginx**, and **PM2** infrastructure on DigitalOcean (`77.216.184.165`):

1. **PromoRadar.store (`deals-portal/`):**

   * **Type:** International multi-locale coupon & cashback hub.
   * **Stack:** Astro 4 (SSG), Tailwind CSS, TypeScript, Lucide Icons.
   * **Domain:** `https://promoradar.store/` (Let's Encrypt SSL, HTTP/2, Brotli/Gzip, microcaching <30ms TTFB).
   * **Locales:** `en` (default), `ua`, `ar`, `es`, `pt`, `de`, `pl`, `cs`.
   * **Target GEOs:** Tier 1 (US, EU, GCC, UK, CA, AU), Tier 2 (UA, BR, MX), Tier 3 (IN, TR, ID).
   * **Hard rules:** Strict RU/BY ban (`AGENTS.md` Rule 8); zero demo data (Rule 2).

2. **FlirtCheck.site (`blog/`):**

   * **Type:** Investigative longform blog (Cheltenham Forensic Desk) on dating algorithms, bots, and romance fraud.
   * **Stack:** Astro SSG, Forensic Evidence Gazette Design System, Schema.org `NewsMediaOrganization`.
   * **Domain:** `https://flirtcheck.site/`
   * **Monetization:** Organic `/go` smartlinks (LosPollos / MyLead) with `rel="nofollow sponsored" target="_blank"` and end-to-end CID attribution.

---

## 2. Repository Structure

```text
/
├── deals-portal/                 # PromoRadar source
│   ├── src/
│   │   ├── pages/
│   │   │   ├── index.astro       # Homepage, Deal of the Day, Brand Ticker, FAQ, comparisons
│   │   │   ├── stores/[slug].astro # SEO store pages
│   │   │   ├── categories/       # Offer categories
│   │   │   ├── compare/          # Head-to-head merchant comparisons
│   │   │   └── go/[slug].astro   # Safe local redirects
│   │   ├── components/
│   │   │   ├── GoogleAnalytics.astro # GA4 Advanced Consent Mode v2 + Beacon tracking
│   │   │   ├── BrandLogo.astro   # Merchant logos
│   │   │   ├── Header.astro      # Nav + Region/Language switcher
│   │   │   └── PartnerBannerRotator.astro # Promo banner rotator
│   │   ├── data/
│   │   │   ├── couponsData.ts    # COUPONS_DATA, STORES_DATA
│   │   │   ├── heroDealsMultiGeo.ts # Localized Deal of the Day pool
│   │   │   └── storeDomains.ts   # Official merchant domains registry
│   │   └── layouts/BaseLayout.astro
│   ├── public/                   # Static assets, /logos/, /banners/
│   └── dist/                     # Production bundle (893 pages)
├── blog/                         # FlirtCheck source (src/{pages,components,layouts/BaseLayout.astro})
├── scripts/                      # Sync, deploy & automation
│   ├── catalog_validator.cjs     # Unified validator (Rule 8: RU/BY/KZ/currency ban; Rule 2: zero demo/placeholders/expiry; domains & dedupe)
│   ├── direct_deploy_promoradar.cjs # Atomic SSH symlink deploy (PromoRadar)
│   ├── direct_deploy_flirtcheck.cjs # Atomic SSH symlink deploy (FlirtCheck)
│   ├── postbuild_inject_css.cjs  # Critical CSS injection (anti-FOUC)
│   ├── promoradar_catalog_sync.cjs # Admitad/CJ auto-sync
│   └── cj_promoradar_sync.cjs
├── core/                         # Background services & queues core
├── .agents/                      # rules/ (zero_demo_data, language, architecture_protocol), skills/ (analytics, cro_funnel_gatekeeper, remote_ssh_deployer)
├── AGENTS.md                     # Master dev/ops rules
└── CONTEXT.md                    # Operational context (this file)
```

---

## 3. Production Server Architecture (DigitalOcean)

* **Host:** `77.216.184.165` (Ubuntu 24.04 LTS, `root`)
* **Nginx 1.24+** (global `/etc/nginx/snippets/security-headers.conf`):
  * `/etc/nginx/sites-enabled/promoradar.store` -> root `/var/www/promoradar.store/current`
    * `location ^~ /go/`: security headers, `X-Robots-Tag: noindex, nofollow, noarchive`, fallback proxy to `@tds_proxy`.
    * `location ^~ /dashboard/`: HTTPS reverse proxy to Vikunja (`http://127.0.0.1:3456/`) behind Basic Auth (`/etc/nginx/.htpasswd`); no direct IP/port exposure.
  * `/etc/nginx/sites-enabled/flirtcheck.site.conf` -> root `/var/www/flirtcheck.site/current`
    * `/dashboard` -> `301` redirect to `https://promoradar.store/dashboard/`.
  * `/etc/nginx/sites-enabled/evangelion`: bound to `listen 127.0.0.1:3456;` only; external access blocked via UFW.
* **UFW & Network Hardening:**
  * Open external ports: `22/tcp`, `80/tcp`, `443/tcp`.
  * `3456/tcp` closed (`ufw delete allow 3456/tcp`); Vikunja local-only (`127.0.0.1:3455` backend, `127.0.0.1:3456` Nginx proxy).
  * Affiliate Core API on `127.0.0.1:5000` only, protected by Nginx & app Basic Auth.
* **PM2 Services:**
  * **Online:** `pm2-logrotate` (0), `affiliate-dashboard` (1 — API `:5000`, TDS `/go` `:3000`), `affiliate-scheduler` (2), `affiliate-health-monitor` (3 — services/proxy), `affiliate-telegram-bot` (4 — admin/alerts), `affiliate-autopilot` (5 — content chains), `affiliate-telegram-userbot` (6), `affiliate-social-syndicator` (7 — TG channels every 30m from `content_queue_v2`), `affiliate-pinterest-publisher` (8 — Playwright FlirtCheck, `.antigravity/pinterest_queue.json`), `affiliate-twitter-publisher` (9 — X posts + covers, `content_queue_v2` `platform='TWITTER'`), `affiliate-autonomous-agent` (12 — AI investigation generator).
  * **Stopped / On-demand:** `affiliate-support-monitor` (10), `affiliate-admitad-daemon` (11), `affiliate-reddit-scout` (13), `affiliate-fleet-commander` (14), `affiliate-promoradar-worker` (15), `cj-promoradar-sync` (16), `promoradar-reporter-daemon` (17).
* **Atomic Releases:** Deployed to `/var/www/{promoradar.store,flirtcheck.site}/releases/rel_<timestamp>`, atomic `/current` symlink switch + `nginx -t && systemctl reload nginx`.

---

## 4. Telemetry & Analytics (GA4)

* **PromoRadar (`G-ZKTJYVZEPT`):**
  * **Advanced Consent Mode v2:** `url_passthrough: true`, `ads_data_redaction: true` (anonymous cookieless pings for Behavioral Modeling).
  * **Beacon Transport:** `coupon_reveal`, `coupon_copied`, `affiliate_click` sent via `navigator.sendBeacon`.
  * **Scroll Tracking:** Auto-tracked at 25%, 50%, 75%, 90%.
* **FlirtCheck (`G-9F1SLFNHS0`):**
  * Tracks smartlink `affiliate_click` (`offer_id`, `trigger_context`, `traffic_source`), PDF dossier exports, and social shares.

---

## 5. Recent Key Updates (Nov 2026)

* **Rip-Off Voucher UI:** Deal of the Day uses perforated tear-off voucher styling with punch cutout and localized `EST. SAVINGS` currency display.
* **Geo-Rotation & Localization:** Auto-filters Deal of the Day by region (`UA`, `GCC`, `EU`, `US`, `PL`, `CZ`) and translates all voucher copy across `en`, `ua`, `ar`, `es`, `pt`, `de`, `pl`, `cs`.
* **Expanded Copy:** Coupon description expanded to 4 lines (`line-clamp-4`).
* **UI Cleanup:** Removed `Official Merchant Partner` label; displays clean store category under logo only.

---

## 6. Build & Deploy Commands

```bash
# PromoRadar
npm --prefix deals-portal run build
node scripts/direct_deploy_promoradar.cjs

# FlirtCheck
npm --prefix blog run build
node scripts/direct_deploy_flirtcheck.cjs

# Health checks
curl -sI https://promoradar.store/
curl -sI https://flirtcheck.site/
```