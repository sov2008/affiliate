/**
 * PromoRadar Shared Catalog Hygiene Module (Single Source of Truth)
 *
 * Used by:
 * - scripts/fix_catalog_audit_failures.cjs
 * - scripts/promoradar_catalog_sync.cjs
 * - scripts/ai_program_onboarder.cjs
 * - scripts/inject_awin_batch_into_portal.cjs
 * - scripts/catalog_validator.cjs
 *
 * Guarantees:
 * - Rejects synthetic CJ/Awin/Admitad hostnames & commission-string slugs/names.
 * - Rejects parked domains, network redirector hosts, and invalid placeholder URLs.
 * - Drops orphaned coupons referencing removed store IDs/slugs.
 * - Preserves verified legitimate brand aliases.
 * - Never weakens RU/BY/KZ ban filters (enforced separately in catalog_validator.cjs).
 */

// Always rejected even if websiteUrl looks real (commission/terms/demo/insolvent/cj-partner markers)
const HARD_SYNTHETIC_SLUG_RE = /(^cj-partner-\d+|commision|commission|bonus-tiers|default-payout|rs-s2s|program-term|default-commission|-default-|new-prog\d|coupon-cashback-offer|^public-terms$|^term$|-demo$|-insolvent$|^base-\d+$|^\d+-base-to-\d+$)/i;
// Rejected when websiteUrl is missing or itself synthetic/invalid (allows real brands like 5-sens, bond-no-9, 12-travel, *-affiliate-program)
const SOFT_SYNTHETIC_SLUG_RE = /(^\d+-|-\d+$|^\d+$|affiliate-program|standard-\d|^base-\d|^financial-hub|customers-.*avg-order)/i;
// Backwards-compatible combined regex export
const SYNTHETIC_SLUG_RE = /(^\d+-|-\d+$|^\d+$|^cj-partner-\d+|commision|commission|bonus-tiers|default-payout|affiliate-program|rs-s2s|standard-\d|^base-\d|^financial-hub|customers-.*avg-order|program-term|default-commission|-default-|new-prog\d|coupon-cashback-offer|^public-terms$|^term$|-demo$|-insolvent$)/i;
const SYNTHETIC_HOST_RE = /(-program-term|-default-|-commission-|-payout-|-affiliate-program|-rs-s2s-|-standard-terms|-tiers-|^pricerunner-item\.com$|^pricerunner\.com$|^term\.com$|^public-terms\.com$|^base-\d+\.com$|^22-base-to-\d+\.com$|^4-20-27-cpa\.com$)/i;
const SYNTHETIC_HOST_LABEL_RE = /(^base-\d+|^\d+-base-|^\d+-\d+|^\d+-[a-z0-9-]{7,}|-\d+$|^\d+$|commision|commission|bonus-tiers|default-payout|affiliate-program|rs-s2s|program-term|default-commission|-default-|new-prog\d|coupon-cashback-offer|^public-terms$|^term$|-demo$|-insolvent$)/i;
const NETWORK_OR_PARKED_HOST_RE = /(awin1|anrdoezrs|tkqlhce|dpbolvw|jdoqocy|kqzyfj|admitad|rzekl|tjzuh|mylead|cj\.com|domains\.atom\.com)/i;
const ROTATING_TRACKER_RE = /^([a-z]{5}\.com|.*go2cloud\.org|.*trackmytarget\.com|.*flashtalking\.com|.*affilired\.com|ficca2021\.com)$/i;
const PERMANENT_DEAD_RE = /^(HTTP_404|HTTP_410|getaddrinfo ENOTFOUND)/;
const PLACEHOLDER_HOST_RE = /^(localhost|127\.0\.0\.1|0\.0\.0\.0|example\.(com|org|net)|test\.(com|org|net)|placeholder\.\w+|invalid\.\w+|tbd\.\w+|none\.\w+|na\.\w+)$/i;

// Single source of truth for verified legitimate brand aliases / rebrands / parent-subsidiary mappings.
// Shared with scripts/audit_affiliate_links.cjs to prevent drift.
const KNOWN_BRAND_ALIAS_DOMAINS = {
  'diecast1': ['diecastmodelswholesale.com'],
  'wargaming': ['worldoftanks.eu', 'wargaming.net'],
  'iseehair': ['bgmgirl.com'],
  'lcdlc': ['lacasadelascarcasas.es'],
  'facial-co-au': ['ry.com.au'],
  'prettynailshop24': ['jolifin.de'],
  'zeromarkup-us-canada': ['scorebig.com'],
  'shenzhen-aotule-electronics-technology-co-ltd': ['atotodirect.com', 'myatoto.com'],
  'dawsylicious-tannning': ['houseofdawson.co'],
  'shoe-shop-com': ['pavers.co.uk'],
  'shrooms-super-store': ['shrumfuzed.com'],
  'oyo-vacation-homes-eu-default-new': ['belvilla.it', 'belvilla.com'],
  'oyo-vacation-homes-eu-default': ['belvilla.it', 'belvilla.com'],
  'wearebelive': ['scuolazoo.com'],
  'vitavitee': ['biomarkt-derenburg.de'],
  'schnelltest-store': ['auwaldbio.de'],
  'mulberry-king': ['dragon888s.com'],
  'megapopust-hr-si': ['megazbritje.com'],
  'braceability': ['onlinesports.com'],
  'genmert-inc': ['bellelish.com'],
  'ecobasics': ['survey-matt.com'],
  'flightfud': ['drinkbonvoyage.com'],
  'e3-foods-affiliate-program-us': ['e3energycubes.com'],
  'a-life-without-blemishes': ['porefavor.co.uk'],
  'fount': ['checkout.flykitt.com', 'flykitt.com'],
  'genexus-international': ['bobilosangeles.com'],
  'skn-collections': ['emilyvolaski.com'],
  'small-big-brands': ['erojoy.com']
};

const KNOWN_BRAND_ALIASES = new Set(Object.keys(KNOWN_BRAND_ALIAS_DOMAINS));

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
  'hopegoo-default-commission-terms-v2',
  'bk-footwear-nl',
  'cellreturn',
  'livenobs-us',
  'moda-di-andrea-us',
  'the-flower-remedy',
  'rebalance-health',
  'riti-health'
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

/**
 * Checks whether a URL points to a real merchant website (not a synthetic
 * commission-term hostname, affiliate network redirector, parked domain, or placeholder).
 */
function isRealWebsiteUrl(url) {
  if (!url || typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!/^https?:\/\//i.test(trimmed)) return false;
  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.replace(/^www\./, '').toLowerCase();
    if (!host || !host.includes('.')) return false;
    if (PLACEHOLDER_HOST_RE.test(host)) return false;
    if (NETWORK_OR_PARKED_HOST_RE.test(host)) return false;
    if (SYNTHETIC_HOST_RE.test(host)) return false;
    if (SYNTHETIC_HOST_LABEL_RE.test(host.split('.')[0])) return false;
    if (host.includes('-terms') || host.includes('-default') || host.includes('avg-order')) return false;
    return true;
  } catch {
    return false;
  }
}

/**
 * Returns { rejected: boolean, reason?: string } for a store record.
 */
function getSyntheticStoreRejection(store) {
  if (!store || typeof store !== 'object') {
    return { rejected: true, reason: 'INVALID_STORE_OBJECT' };
  }

  const slug = String(store.slug || '').trim().toLowerCase();
  const name = String(store.name || '').trim();
  const websiteUrl = String(store.websiteUrl || '').trim();
  const cleanDomain = String(store.cleanDomain || '').trim().toLowerCase();

  if (!slug) {
    return { rejected: true, reason: 'MISSING_SLUG' };
  }

  if (FORCE_REMOVE_SLUGS.has(slug)) {
    return { rejected: true, reason: `FORCE_REMOVE:${slug}` };
  }

  const isKnownAlias = KNOWN_BRAND_ALIASES.has(slug);
  const hasRealWebsite = isRealWebsiteUrl(websiteUrl);

  if (!isKnownAlias) {
    if (HARD_SYNTHETIC_SLUG_RE.test(slug)) {
      return { rejected: true, reason: `SYNTHETIC_SLUG:${slug}` };
    }
    if (name && HARD_SYNTHETIC_SLUG_RE.test(name.toLowerCase().replace(/\s+/g, '-'))) {
      return { rejected: true, reason: `SYNTHETIC_NAME:${name}` };
    }
    if (/\b(default\s+commission|program\s+terms?|bonus\s+tiers?|rs\s+s2s|insolvent|demo\s+store)\b/i.test(name)) {
      return { rejected: true, reason: `SYNTHETIC_NAME_PHRASE:${name}` };
    }
    // Soft slug/name heuristics only reject when websiteUrl is missing or not a real merchant site
    if (!hasRealWebsite) {
      if (SOFT_SYNTHETIC_SLUG_RE.test(slug)) {
        return { rejected: true, reason: `SYNTHETIC_SLUG:${slug}` };
      }
      if (name && SOFT_SYNTHETIC_SLUG_RE.test(name.toLowerCase().replace(/\s+/g, '-'))) {
        return { rejected: true, reason: `SYNTHETIC_NAME:${name}` };
      }
    }
  }

  // Only reject on cleanDomain when websiteUrl is NOT a real merchant URL
  // (avoids dropping real brands like surfshark, dhgate, corel whose cleanDomain had stale CJ term text)
  if (!hasRealWebsite && cleanDomain && (SYNTHETIC_HOST_RE.test(cleanDomain) || NETWORK_OR_PARKED_HOST_RE.test(cleanDomain))) {
    return { rejected: true, reason: `SYNTHETIC_CLEAN_DOMAIN:${cleanDomain}` };
  }

  const candidateUrl = websiteUrl || (cleanDomain ? `https://${cleanDomain}` : '');
  if (!candidateUrl) {
    return { rejected: true, reason: 'MISSING_WEBSITE_URL' };
  }
  if (!hasRealWebsite && !isRealWebsiteUrl(candidateUrl)) {
    // Allow known aliases if they only fail slug-prefix heuristic on a clean real domain
    if (isKnownAlias && /^https?:\/\//i.test(candidateUrl)) {
      try {
        const h = new URL(candidateUrl).hostname.replace(/^www\./, '').toLowerCase();
        if (h.includes('.') && !NETWORK_OR_PARKED_HOST_RE.test(h) && !PLACEHOLDER_HOST_RE.test(h)) {
          return { rejected: false };
        }
      } catch {}
    }
    return { rejected: true, reason: `INVALID_OR_SYNTHETIC_URL:${candidateUrl}` };
  }

  return { rejected: false };
}

function isSyntheticOrCorruptedStore(store) {
  return getSyntheticStoreRejection(store).rejected;
}

/**
 * Filters out synthetic/corrupted stores AND drops any orphaned coupons referencing
 * removed store slugs/IDs.
 *
 * Returns { stores, coupons, droppedStores, droppedCoupons, sampleReasons }.
 */
function filterValidCatalogEntries(stores = [], coupons = []) {
  const validStores = [];
  const removedSlugs = new Set();
  const validSlugs = new Set();
  const sampleReasons = [];

  for (const store of Array.isArray(stores) ? stores : []) {
    const check = getSyntheticStoreRejection(store);
    if (check.rejected) {
      if (store && store.slug) removedSlugs.add(String(store.slug).toLowerCase());
      if (store && store.id) removedSlugs.add(String(store.id).toLowerCase());
      if (sampleReasons.length < 15) {
        sampleReasons.push(`${store?.slug || '<no-slug>'}:${check.reason}`);
      }
    } else {
      validStores.push(store);
      if (store.slug) validSlugs.add(String(store.slug).toLowerCase());
      if (store.id) validSlugs.add(String(store.id).toLowerCase());
    }
  }

  const validCoupons = [];
  let droppedCoupons = 0;

  for (const coupon of Array.isArray(coupons) ? coupons : []) {
    if (!coupon || typeof coupon !== 'object') {
      droppedCoupons++;
      continue;
    }
    const cSlug = String(coupon.storeSlug || '').trim().toLowerCase();
    const cStoreId = String(coupon.storeId || '').trim().toLowerCase();

    if ((cSlug && removedSlugs.has(cSlug)) || (cStoreId && removedSlugs.has(cStoreId))) {
      droppedCoupons++;
      continue;
    }
    // Drop orphaned coupons that reference a store not present in validStores (when stores list is non-empty)
    if (validStores.length > 0 && cSlug && !validSlugs.has(cSlug) && (!cStoreId || !validSlugs.has(cStoreId))) {
      droppedCoupons++;
      continue;
    }
    validCoupons.push(coupon);
  }

  const droppedStores = (Array.isArray(stores) ? stores.length : 0) - validStores.length;

  return {
    stores: validStores,
    coupons: validCoupons,
    droppedStores,
    droppedCoupons,
    sampleReasons
  };
}

module.exports = {
  SYNTHETIC_SLUG_RE,
  HARD_SYNTHETIC_SLUG_RE,
  SOFT_SYNTHETIC_SLUG_RE,
  SYNTHETIC_HOST_RE,
  SYNTHETIC_HOST_LABEL_RE,
  NETWORK_OR_PARKED_HOST_RE,
  ROTATING_TRACKER_RE,
  PERMANENT_DEAD_RE,
  KNOWN_BRAND_ALIAS_DOMAINS,
  KNOWN_BRAND_ALIASES,
  FORCE_REMOVE_SLUGS,
  withUtm,
  isRealWebsiteUrl,
  getSyntheticStoreRejection,
  isSyntheticOrCorruptedStore,
  filterValidCatalogEntries
};

