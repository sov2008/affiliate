/**
 * PromoRadar Safe Catalog Audit Failure Cleanup Script
 *
 * Reads:  artifacts_admitad/affiliate_links_audit_report.json
 * Target: deals-portal/src/data/couponsData.ts (ONLY when --apply is explicitly passed)
 *
 * Usage:
 *   node scripts/fix_catalog_audit_failures.cjs           # --dry-run (default, safe)
 *   node scripts/fix_catalog_audit_failures.cjs --dry-run # explicit dry-run
 *   node scripts/fix_catalog_audit_failures.cjs --apply   # apply safe fixes & remove garbage stores
 *
 * Guarantees:
 * - Idempotent: running twice produces zero additional changes.
 * - Preserves subid=promoradar_hub on valid tracking links.
 * - Never touches RU/BY/KZ ban filters.
 * - Protects verified brand aliases from being overwritten.
 * - Removes corrupted synthetic-metadata/insolvent/demo/parked stores + orphaned coupons.
 */

const fs = require('fs');
const path = require('path');

const REPORT_FILE = path.resolve(__dirname, '../artifacts_admitad/affiliate_links_audit_report.json');
const DATA_FILE = path.resolve(__dirname, '../deals-portal/src/data/couponsData.ts');

const APPLY_MODE = process.argv.includes('--apply');

const SYNTHETIC_SLUG_RE = /(^\d+-|-\d+$|^\d+$|^cj-partner-\d+|commision|commission|bonus-tiers|default-payout|affiliate-program|rs-s2s|standard-\d|^base-\d|^financial-hub|customers-.*avg-order|program-term|default-commission|-default-|new-prog\d|coupon-cashback-offer|^public-terms$|^term$|-demo$|-insolvent$)/i;
const SYNTHETIC_HOST_RE = /(-program-term|-default-|-commission-|-payout-|-affiliate-program|-rs-s2s-|^pricerunner-item\.com$|^pricerunner\.com$|^term\.com$|^public-terms\.com$|^base-\d+\.com$|^22-base-to-25\.com$|^4-20-27-cpa\.com$)/i;
const ROTATING_TRACKER_RE = /^([a-z]{5}\.com|.*go2cloud\.org|.*trackmytarget\.com|.*flashtalking\.com|.*affilired\.com|ficca2021\.com)$/i;
const PERMANENT_DEAD_RE = /^(HTTP_404|HTTP_410|getaddrinfo ENOTFOUND)/;

const KNOWN_BRAND_ALIASES = new Set([
  'diecast1',
  'wargaming',
  'iseehair',
  'lcdlc',
  'facial-co-au',
  'prettynailshop24',
  'zeromarkup-us-canada',
  'shenzhen-aotule-electronics-technology-co-ltd',
  'dawsylicious-tannning',
  'shoe-shop-com',
  'shrooms-super-store',
  'oyo-vacation-homes-eu-default-new',
  'wearebelive',
  'vitavitee',
  'schnelltest-store',
  'mulberry-king',
  'megapopust-hr-si'
]);

const FORCE_REMOVE_SLUGS = new Set([
  'alioune-demo',
  'beautylove-de-insolvent',
  'supplement-guru',
  'pricerunner-item',
  'pricerunner',
  'term',
  'public-terms',
  '032613',
  'new-prog1-for-new-cx',
  'coupon-cashback-offer',
  'hopegoo-default-commission-terms-v2'
]);

function withUtm(url) {
  try {
    const u = new URL(url.startsWith('http') ? url : `https://${url}`);
    if (!u.searchParams.has('utm_source')) u.searchParams.set('utm_source', 'promoradar');
    if (!u.searchParams.has('utm_medium')) u.searchParams.set('utm_medium', 'affiliate');
    return u.toString();
  } catch {
    return null;
  }
}

function isRealWebsiteUrl(url) {
  if (!url || !/^https?:\/\//i.test(url)) return false;
  try {
    const host = new URL(url).hostname.replace(/^www\./, '').toLowerCase();
    if (!host || !host.includes('.')) return false;
    if (/(awin1|anrdoezrs|tkqlhce|dpbolvw|jdoqocy|kqzyfj|admitad|rzekl|tjzuh|mylead|cj\.com|domains\.atom\.com)/i.test(host)) return false;
    if (SYNTHETIC_HOST_RE.test(host)) return false;
    if (SYNTHETIC_SLUG_RE.test(host.split('.')[0])) return false;
    if (host.includes('-terms') || host.includes('-default') || host.includes('avg-order')) return false;
    return true;
  } catch {
    return false;
  }
}

function main() {
  if (!fs.existsSync(REPORT_FILE)) throw new Error(`Report not found: ${REPORT_FILE}`);
  if (!fs.existsSync(DATA_FILE)) throw new Error(`Data file not found: ${DATA_FILE}`);

  const report = JSON.parse(fs.readFileSync(REPORT_FILE, 'utf8'));
  const content = fs.readFileSync(DATA_FILE, 'utf8');

  const storesMatch = content.match(/(export const STORES_DATA(?:\s*:\s*[^=]+)?\s*=\s*)(\[[\s\S]*?\n\];)/);
  const couponsMatch = content.match(/(export const COUPONS_DATA(?:\s*:\s*[^=]+)?\s*=\s*)(\[[\s\S]*?\n\];)/);
  if (!storesMatch || !couponsMatch) throw new Error('Failed to parse STORES_DATA or COUPONS_DATA');

  const stores = new Function('return ' + storesMatch[2].replace(/;$/, ''))();
  const coupons = new Function('return ' + couponsMatch[2].replace(/;$/, ''))();

  const storeMap = new Map();
  for (const s of stores) storeMap.set(s.slug, s);

  const aliasesPreserved = [];
  const urlsToRewrite = new Map(); // storeSlug -> { reason, from, to }
  const slugsToRemove = new Map(); // storeSlug -> reason

  // Pre-seed explicit garbage/parked/insolvent stores
  for (const slug of FORCE_REMOVE_SLUGS) {
    if (storeMap.has(slug)) {
      slugsToRemove.set(slug, 'FORCE_REMOVE_GARBAGE_OR_INSOLVENT');
    }
  }

  // 1. Permanent dead links (404 / 410 / ENOTFOUND)
  const deadDetails = Array.isArray(report.deadLinkDetails) ? report.deadLinkDetails : [];
  for (const d of deadDetails) {
    const reason = String(d.reason || '');
    if (!PERMANENT_DEAD_RE.test(reason)) continue;
    const slugList = d.stores || (d.storeSlug ? [d.storeSlug] : []);
    for (const slug of slugList) {
      const store = storeMap.get(slug);
      if (!store || slugsToRemove.has(slug)) continue;
      const dnsMatch = reason.match(/ENOTFOUND\s+(\S+)/i);
      const deadHost = dnsMatch ? dnsMatch[1].replace(/^www\./, '').toLowerCase() : '';
      let storeWebHost = '';
      try { storeWebHost = new URL(store.websiteUrl).hostname.replace(/^www\./, '').toLowerCase(); } catch {}

      if (deadHost && storeWebHost && (deadHost === storeWebHost || deadHost.endsWith('.' + storeWebHost))) {
        slugsToRemove.set(slug, `DEAD_MERCHANT_DOMAIN:${reason}`);
      } else if (isRealWebsiteUrl(store.websiteUrl)) {
        const fallbackUrl = withUtm(store.websiteUrl);
        if (fallbackUrl && store.primaryAffiliateUrl !== fallbackUrl) {
          urlsToRewrite.set(slug, { reason, from: store.primaryAffiliateUrl, to: fallbackUrl });
        }
      } else {
        slugsToRemove.set(slug, `DEAD_NO_REAL_WEBSITE:${reason}`);
      }
    }
  }

  // 2. Rule 5 mismatches
  const rule5Details = Array.isArray(report.rule5Details) ? report.rule5Details : [];
  for (const m of rule5Details) {
    const slug = m.storeSlug;
    const store = storeMap.get(slug);
    if (!store) continue;
    const got = String(m.merchantDomain || '').toLowerCase();

    if (KNOWN_BRAND_ALIASES.has(slug)) {
      aliasesPreserved.push({ slug, got });
      continue;
    }

    if (ROTATING_TRACKER_RE.test(got)) {
      aliasesPreserved.push({ slug, got, type: 'ROTATING_TRACKER' });
      continue;
    }

    if (slugsToRemove.has(slug)) continue;

    if (m.reason === 'BANNED_TDS_DOMAIN') {
      if (isRealWebsiteUrl(store.websiteUrl)) {
        urlsToRewrite.set(slug, { reason: 'BANNED_TDS_DOMAIN', from: m.url, to: withUtm(store.websiteUrl) });
      } else {
        slugsToRemove.set(slug, 'BANNED_TDS_NO_REAL_WEBSITE');
      }
      continue;
    }

    if (SYNTHETIC_SLUG_RE.test(slug) || SYNTHETIC_HOST_RE.test(m.cleanDomain || '')) {
      slugsToRemove.set(slug, `SYNTHETIC_METADATA:${got}`);
      continue;
    }

    // Any remaining genuine mismatch
    if (isRealWebsiteUrl(store.websiteUrl)) {
      urlsToRewrite.set(slug, { reason: `RULE5_MISMATCH:${got}`, from: m.url, to: withUtm(store.websiteUrl) });
    } else {
      slugsToRemove.set(slug, `RULE5_MISMATCH_NO_REAL_WEBSITE:${got}`);
    }
  }

  const removeSet = new Set(slugsToRemove.keys());
  const orphanCouponsCount = coupons.filter((c) => removeSet.has(c.storeSlug)).length;

  console.log('================================================================');
  console.log(`MODE: ${APPLY_MODE ? 'APPLY (MUTATING)' : 'DRY-RUN (NO WRITES)'}`);
  console.log('================================================================');
  console.log(`  ALIASES_PRESERVED: ${aliasesPreserved.length}`);
  console.log(`  DEAD_OR_RULE5_REWRITE_TO_UTM: ${urlsToRewrite.size}`);
  console.log(`  STORES_TO_REMOVE: ${removeSet.size}`);
  console.log(`  ORPHANED_COUPONS_TO_REMOVE: ${orphanCouponsCount}`);

  console.log('\n--- STORES_TO_REMOVE SAMPLES (<=15) ---');
  for (const [slug, reason] of Array.from(slugsToRemove.entries()).slice(0, 15)) {
    console.log(`  REMOVE ${slug} (${reason})`);
  }

  console.log('\n--- REWRITE_TO_UTM SAMPLES (<=10) ---');
  for (const [slug, info] of Array.from(urlsToRewrite.entries()).slice(0, 10)) {
    console.log(`  REWRITE ${slug} (${info.reason}) -> ${info.to}`);
  }

  if (!APPLY_MODE) {
    console.log('\n[DRY-RUN] No files modified.');
    return;
  }

  // Apply cleanly: filter stores & coupons, update rewritten URLs, preserve header/footer of couponsData.ts
  const nextStores = stores
    .filter((s) => !removeSet.has(s.slug))
    .map((s) => {
      const rw = urlsToRewrite.get(s.slug);
      if (rw && rw.to) {
        return { ...s, primaryAffiliateUrl: rw.to };
      }
      return s;
    });

  const nextCoupons = coupons
    .filter((c) => !removeSet.has(c.storeSlug))
    .map((c) => {
      const rw = urlsToRewrite.get(c.storeSlug);
      if (rw && rw.to && c.affiliateUrl === rw.from) {
        return { ...c, affiliateUrl: rw.to };
      }
      return c;
    });

  let updated = content;
  const serializedStores = JSON.stringify(nextStores, null, 2) + ';';
  const serializedCoupons = JSON.stringify(nextCoupons, null, 2) + ';';

  updated = updated.replace(
    /(export const STORES_DATA(?:\s*:\s*[^=]+)?\s*=\s*)(\[[\s\S]*?\n\];)/,
    (_, prefix) => prefix + serializedStores
  );
  updated = updated.replace(
    /(export const COUPONS_DATA(?:\s*:\s*[^=]+)?\s*=\s*)(\[[\s\S]*?\n\];)/,
    (_, prefix) => prefix + serializedCoupons
  );

  // Sync any exported count comments or sanity-check output
  fs.writeFileSync(DATA_FILE, updated, 'utf8');
  console.log(`\n[APPLY] Done! Stores: ${stores.length} -> ${nextStores.length} (-${stores.length - nextStores.length}) | Coupons: ${coupons.length} -> ${nextCoupons.length} (-${coupons.length - nextCoupons.length}) | URLs rewritten: ${urlsToRewrite.size}`);
}

main();
