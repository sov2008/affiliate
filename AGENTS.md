# Project Development & Operations Rules (PromoRadar)

## 1. Token, Context & API Quota Efficiency (STRICT)
- **Concise output:** Keep chat responses brief and direct; skip filler, intros, and restating known code/context.
- **No full reads of heavy files:** Never load entire `couponsData.ts`, `*Banners.json`, `package-lock.json`, `dist/`, `node_modules/`, logs, or media into context. Use `grep`/`ripgrep` and read targeted slices (max 100–150 lines per call).
- **Diff-only edits & scripted bulk ops:** Never rewrite or output whole files for local edits. Execute bulk catalog/JSON updates via compact Node.js scripts instead of LLM text generation.
- **Truncated CLI output:** Pass only errors and final summary (last 25–30 lines) from builds/scripts (`npm run build`, `promoradar_catalog_sync.cjs`, `audit_affiliate_links.cjs`); avoid full logs and large `git diff`.
- **Batch & deduplicate:** Group reads/checks/CLI calls into minimal steps; never re-read unchanged files in the same session or echo already applied code.

## 2. Zero Demo Data & Synthetic Metrics (STRICT)
- **Zero synthetic data:** Strictly ban mock clicks, fake leads, synthetic postbacks, fabricated revenue, or hardcoded stats across code, dashboards, workers, and agents.
- **100% live telemetry:** All counters (clicks, leads, revenue, EPC, CR, transactions, charts) must reflect real affiliate network data (Admitad, CJ, Awin, MyLead, LosPollos) and live traffic only.
- **Honest zeroes:** Display `0 / $0.00 / 0.00%` when no real data exists.
- **No simulators:** Ban randomizers (`Math.random() * payout`), fake postback calls, or mock clickstreams. DBs, state stores, and caches must persist real user/network events only.

## 3. Site Language & Geo-Targeted Localization (STRICT)
- **English baseline:** All default public content (homepage, headings, UI controls, widgets, placeholders, tooltips, forms, schema, meta) must be in international English (`en`).
- **Geo-targeted localization:** For regional programs (GCC/UAE, MX/LATAM, BR, DE, UA, PL, CZ), store pages and cards must render native localization (`ar`, `es`, `pt`, `de`, `ua`, `pl`, `cs`) upon language/region selection; selecting `en` displays international English across all offers.
- **No stray Russian UI:** Never leave Russian text in public pages or components (unless an explicit RU locale is intentionally selected, if supported).

## 4. Bespoke Humanized Conversion Copy (STRICT)
- **Ban raw network text:** Never use raw, legal, clerical, or boilerplate affiliate descriptions (Admitad, CJ, MyLead, LosPollos, etc.).
- **Banned patterns in `description`:** `The promo code is valid...`, `Exclusive CJ Affiliate discount...`, `The discount applies to...`, `Orders over...`, `Buy X, Get Y...`, `Valid on full-priced items...`, `Valid until...`, plus legal fine print or return disclaimers.
- **Copy standards:** Every card needs unique, direct-response humanized copy per `.agents/skills/copywriting/SKILL.md`—focusing on buyer benefit, problem solved, verified discount, and clear activation.
- **Banned AI clichés:** `unlock`, `unleash`, `elevate`, `game-changer`, `in today's fast-paced world`, `it's not X, it's Y`.
- **Quality Gate:** `promoradar_catalog_sync.cjs` must run `enforceConversionQualityGate()` on 100% of cards before build/save, blocking and rewriting raw network copy. Never commit, push, or deploy `couponsData.ts` with raw copy.

## 5. Merchant-Relevant Affiliate Links (STRICT)
- **Exact merchant routing:** `Visit [Store] Store ↗`, Saving Hacks, and `Claim Deal` / `Use Coupon` buttons must link strictly to that exact brand's official site or its verified network tracking/deeplink (Admitad, CJ, Awin, MyLead).
- **No offer swapping / unrelated smartlinks:** Never route general retail, hosting, SaaS, electronics, or travel stores (e.g., Hostinger, Parallels, Lenovo, Wondershare, ExpressVPN) to dating smartlinks or unrelated TDS routes. Dating smartlinks (`lospollos_dating`, `mylead-dating`, `verified-match`, `discreet-local`) are strictly limited to Dating & Lifestyle offers.
- **Clean UTM fallback:** If no active tracking link exists, redirect to the official `websiteUrl` with clean PromoRadar UTMs (e.g., `?utm_source=promoradar&utm_medium=affiliate`).
- **Code binding:** All store links in `[store].astro` must bind strictly to `storeAffiliateUrl = rawStoreEntry?.primaryAffiliateUrl || store.primaryAffiliateUrl || store.websiteUrl`.

## 6. Partner Onboarding & Promo Assets Pipeline (STRICT)
- **Mandatory store page:** Every connected program must have a generated `/stores/[slug]/` page with valid slug, meta, description, FAQ, and active offers. Zero `404` links in tickers, sliders, or catalogs.
- **End-to-end internal links:** All clickable brand logos/names in `Browse Verified Brands Ticker`, comparison blocks, and widgets must link to `/stores/[slug]/` (never bare `[slug]` or dead clicks).
- **Banner extraction & rotation:** Download all available partner banners locally to `deals-portal/public/banners/[slug]/`, record them in `deals-portal/src/data/[slug]Banners.json`, and wire them into both `PartnerBanners.astro` (store page) and `PartnerBannerRotator.astro` (homepage) preserving real affiliate links and `subid`.

## 7. Instant End-to-End Partner Onboarding (STRICT)
Launch newly approved/active affiliate programs immediately through the full pipeline:
1. **Bespoke copy:** Generate store/offer copy via `.agents/skills/copywriting/SKILL.md` and `.agents/skills/conversion-copywriter-pro/SKILL.md` (no raw network text).
2. **Multi-locale:** Localize store page and cards for target GEO languages while keeping `en` default (Rule 3).
3. **Promo assets:** Extract banners/logos to `deals-portal/public/banners/[slug]/` + JSON manifest.
4. **Page & live rotation:** Publish SEO `/stores/[slug]/` (Schema.org, meta, FAQ) and integrate immediately into `Browse Verified Brands Ticker`, `PartnerBannerRotator.astro`, and `PartnerBanners.astro`.
5. **Tracking integrity:** Use verified tracking links with `subid=promoradar_hub` pointing strictly to the brand (Rules 2 & 5).

## 8. Ban on RU, BY & KZ Affiliate Programs (STRICT)
- **Absolute ban:** Never add, publish, or promote programs, stores, brands, or links originating from or targeting Russia, Belarus, or Kazakhstan.
- **Block criteria:**
  - TLDs: `.ru`, `.by`, `.kz`, `.su`, `.рф`, `.бел`.
  - GEO/text markers: `RU`, `BY`, `KZ`, `RUS`, `BLR`, `KAZ`, `Russia`, `Belarus`, `Kazakhstan` (and Cyrillic equivalents) in titles, descriptions, or targeting (e.g., `OZ BY`, `Luch BY`, `Mark Formelle BY`, `Xistore BY`, `Офистон Маркет BY`, `НА СВЯЗИ BY`, `Yves Rocher BY`, `AMD BY`).
  - Russian-language retail brands tied to RU/BY/KZ markets.
- **Mandatory pre-filter:** All sync scripts (`promoradar_catalog_sync.cjs`, `cj_promoradar_sync.cjs`, etc.) must enforce `isBannedRuByProgram(campaign)` (covering RU, BY, and KZ) during ingestion before writing to `couponsData.ts`, `STORES_DATA`, or rotators. Purge any legacy matches immediately.

## 9. Geo-Weighted EPC & Affiliate Program Scoring (STRICT)
- **Target GEO Tiers:**
  - **Tier 1 (x1.5):** `US`, `CA`, `GB`, EU (`DE`, `FR`, `ES`, `IT`, `NL`, `PL`, `CZ`), `AU`, GCC (`AE`, `SA`, `KW`, `QA`), Global (`WW`, `Global`, `Many GEOs`).
  - **Tier 2 (x1.2):** `UA`, `BR`, `MX`.
  - **Tier 3 (x1.0):** Other allowed Asia/Europe (`IN`, `RO`, `TR`, `ID`).
  - **Banned (x0 / block):** `RU`, `BY`, `KZ` (Rule 8).
- **Scoring formula:** `Score = (EPC_30d * 0.50 + CR * 20 + Rating * 10) * GeoMultiplier`. Prioritize high EPC, `CR > 2.0%`, and instant-connect (`moderation: false`) programs.
- **Priority queue:** Output sorted `priority_programs_to_connect.json` each scan; auto-connector applies top-down and routes approved programs straight to Rule 7.

## 10. Continuous Autonomous Catalog Expansion (STRICT)
- **Non-stop growth:** Discovery, scoring, applying, and onboarding across Tiers 1–3 must run continuously without manual freezes while eligible programs exist.
- **Daemon cycle:** Automation scripts (`admitad_auto_applier.cjs`, `cj_promoradar_sync.cjs`, `promoradar_catalog_sync.cjs`) must run continuously/on schedule to: (1) monitor new campaigns, (2) auto-apply to programs passing Rules 8 & 9, (3) detect `PENDING -> ACTIVE` transitions and trigger Rule 7.
- **Fault tolerance:** Handle API errors/timeouts with graceful fallback and timed retries without halting the pipeline.

## 11. Contextual Ad & Deal Personalization (STRICT)
- **Relevance-first calibration:** Dynamically adapt Brands Ticker, `PartnerBannerRotator`, coupon grids, recommendations, Sticky Bar, and Recovery Modal by:
  1. **GEO/Region:** Exclude offers unavailable in the visitor's region (`US`, `EU`, `GCC`, `UA`, `LATAM`, `GLOBAL`).
  2. **Device & OS:** Prioritize apps, mobile subscriptions, and eSIM on iOS/Android; hosting, SaaS, and desktop tools on Windows/macOS/Linux.
  3. **Category affinity:** Update `pr_user_profile_v1` weights on browse/click/scroll to rank matching categories higher.
  4. **Marketing intent:** Initialize profile from `utm_campaign` / `utm_content` and referrer on landing.
- **No blind rotation:** Select the initial above-the-fold banner via `scoreBanner(banner, userProfile)`—never show out-of-GEO banners first.
- **Real links only:** Keep verified tracking links with `subid=promoradar_hub` (Rules 2 & 5).

## 12. Pre-Release Link Validation & 200 OK Audit (STRICT)
- **Zero dead links:** No link (`Claim Deal`, `Use Coupon`, `Visit Store`, banners, Deal of the Day, ticker) may resolve to a blank page, 4xx/5xx error, `Content-Length: 0`, or blocked offer.
- **Deploy gate:** Run `node scripts/audit_affiliate_links.cjs` before every production deploy. Block release on any broken/empty link until replaced with the brand's official URL + PromoRadar UTMs.

## 13. Geo-Filtered, Localized & Ergonomic Deal of the Day (STRICT)
- **Zero out-of-GEO leakage:** Rotate only offers valid for `localStorage.promoradar_selected_region` / `promoradar_region_changed` (e.g., no VogaCloset/Qasr Alawani outside GCC; no Touch UA/Polis UA outside UA). Immediately filter and restart rotation on region change.
- **Full multi-locale:** Instantly translate all card copy, discount text (`49% OFF` / `ЗНИЖКА 49%` / `خصم 49%`), subtitles, CTA (`Claim 49% Voucher`), and stamps (`OFFICIAL` / `VERIFIED`) per `localStorage.promoradar_lang` / `promoradar_lang_changed` across `en`, `ua`, `ar`, `es`, `pt`, `de`, `pl`, `cs`.
- **Visual ergonomics:** Use compact transparent merchant logo (`w-10 h-10` / `sm:w-11 sm:h-11`) vertically aligned with store name/category. Ban hover scaling (`transform: scale(1.05)` forbidden; enforce `transform: none !important`). Ban fake `Verified Today` badges and `Success Rate` rings—use authentic perforated coupon-ticket styling.

## 14. Real & Synchronized Counters (STRICT)
- **No hardcoded counts:** Compute all store and offer counters (`Header.astro`, Hero `index.astro`, `/stores/`, `/categories/`) dynamically from live `STORES_DATA` and `COUPONS_DATA`.
- **Single source of truth:** Rebuild and deploy `couponsData.ts` after each sync cycle (`promoradar_catalog_sync.cjs` / `cj_promoradar_sync.cjs`) so live counts match production data.

## 15. Non-Empty Connected Store Pages (STRICT)
- **Minimum 1 active offer:** Active `/stores/[slug]/` pages must never render empty or display `There are no active offers listed for this store right now`.
- **Evergreen fallback:** When `storeDeals.length === 0`, `deals-portal/src/pages/stores/[store].astro` and sync scripts (`promoradar_catalog_sync.cjs`, `ai_program_onboarder.cjs`) must auto-generate a baseline evergreen offer (`PARTNER OFFER`, `isVerified: true`) without fabricating fake discount percentages (Rule 2 compliance).
- **Copy & link standards:** Fallback offers must use `storeAffiliateUrl` (Rule 5) and Bespoke Copy (Rule 4). Rebuild `deals-portal` after updates so SSR/static routes and counters stay in sync.

## 16. Global Animation System (STRICT)
- **Single source of truth:** Always read and reuse tokens/classes from `deals-portal/src/styles/animations.css` (`--ease-smooth`, `--dur-fast/base/slow`, `.anim-interactive`, `.anim-card`, `.anim-fade-in`).
- **No ad-hoc motion:** Never add ad-hoc `@keyframes`, generic `animate-pulse`/`animate-bounce` clutter, or inconsistent inline `transition-all duration-*` utilities in components.
- **Preserve signature mechanics:** Keep only functional/signature motion (split-flap board, inertial logo carousel, JS-driven scroll/progress bars) and respect `prefers-reduced-motion`.
