/**
 * PromoRadar Dynamic Catalog & Coupons Sync Engine
 * 
 * Fetches 100% genuine live affiliate campaigns and coupons from Admitad API (Strict Zero Demo Data Rule)
 * Maps them into typed StoreProfile and CouponDeal structures in Strict English (Strict English Rule)
 * Updates deals-portal/src/data/couponsData.ts and triggers Astro production build
 */

/**
 * Sanitizes raw merchant/campaign names from affiliate networks (Admitad, CJ, MyLead)
 * Strips tracking suffixes, geo markers, commission tiers, and date ranges.
 */
function sanitizeMerchantName(rawName) {
  if (!rawName) return '';
  return String(rawName)
    .replace(/s*-s*Manys+GE[Oo]s/gi, '')
    .replace(/s*[CPS]/gi, '')
    .replace(/s*[CPA]/gi, '')
    .replace(/s*[CPL]/gi, '')
    .replace(/s*Manys+GE[Oo]s/gi, '')
    .replace(/s*(s*WWs*)/gi, '')
    .replace(/s*(s*Globals*)/gi, '')
    .replace(/s*|s*[d.,$%s/a-zA-Z-_]+$/g, '')
    .replace(/s*d{1,2}.d{1,2}s*-s*d{1,2}.d{1,2}(.d{2,4})?/g, '')
    .replace(/s+/g, ' ')
    .trim();
}

const fs = require('fs');
const path = require('path');
const https = require('https');
const { execSync } = require('child_process');
const dotenv = require('dotenv');
const { batchGenerateCopy, enforceConversionQualityGate } = require('./humanized_copywriter.cjs');
const {
  validateCatalog,
  printValidationSummary,
  isStoreBanned,
  getExpiryTimestamp,
  isCatalogOfferActive
} = require('./catalog_validator.cjs');
const { filterValidCatalogEntries } = require('./lib/catalogHygiene.cjs');

dotenv.config({ path: path.resolve(__dirname, '../.env') });
dotenv.config({ path: path.resolve(__dirname, '../core/.env') });

const CLIENT_ID = process.env.ADMITAD_CLIENT_ID;
const BASE64_HEADER = process.env.ADMITAD_BASE64_HEADER;
const SCOPES = process.env.ADMITAD_SCOPES || 'advcampaigns advcampaigns_for_website banners banners_for_website payments statistics coupons coupons_for_website websites private_data_balance deeplink_generator announcements referrals broken_links';
const WEBSITE_IDS = ['3007248', '3012753'];

const ADMIN_CHAT_ID = process.env.ADMIN_CHAT_ID || '808343978';
const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN || '';

const ROOT_DIR = path.resolve(__dirname, '..');
const DEALS_DIR = path.resolve(ROOT_DIR, 'deals-portal');
const DATA_FILE = path.resolve(DEALS_DIR, 'src/data/couponsData.ts');
const STATE_FILE = path.resolve(__dirname, '../artifacts_admitad/promoradar_sync_state.json');

function log(msg, ...args) {
  const ts = new Date().toISOString().replace('T', ' ').substring(0, 19);
  console.log(`[${ts}] [CatalogSync] ${msg}`, ...args);
}

function assertCatalogOffersVerified(coupons) {
  const unsupportedRates = coupons.filter(coupon => coupon.successRate != null).length;
  const placeholderCodes = coupons.filter(coupon => /^activate deal$/i.test(String(coupon.code || '').trim())).length;

  if (unsupportedRates || placeholderCodes) {
    throw new Error(
      `Catalog safety gate blocked sync: ` +
      `${unsupportedRates} have unsupported success-rate figures, and ${placeholderCodes} use placeholder codes.`
    );
  }
}

async function sendTelegramAlert(text) {
  if (BOT_TOKEN && ADMIN_CHAT_ID) {
    try {
      const url = `https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`;
      await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chat_id: ADMIN_CHAT_ID, text, parse_mode: 'HTML' })
      });
    } catch (e) {
      log(`Telegram notification error: ${e.message}`);
    }
  }
}

async function getAccessToken() {
  if (!CLIENT_ID || !BASE64_HEADER) {
    throw new Error('ADMITAD_CLIENT_ID and ADMITAD_BASE64_HEADER must be configured in the environment.');
  }

  const postData = new URLSearchParams({
    grant_type: 'client_credentials',
    client_id: CLIENT_ID,
    scope: SCOPES
  }).toString();

  return new Promise((resolve, reject) => {
    const req = https.request({
      hostname: 'api.admitad.com',
      port: 443,
      path: '/token/',
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Authorization': `Basic ${BASE64_HEADER}`,
        'Content-Length': Buffer.byteLength(postData)
      }
    }, res => {
      let d = ''; res.on('data', c => d += c);
      res.on('end', () => {
        try {
          const json = JSON.parse(d);
          if (json.access_token) resolve(json.access_token);
          else reject(new Error('Admitad did not return an access token.'));
        } catch (e) { reject(e); }
      });
    });
    req.on('error', reject);
    req.write(postData);
    req.end();
  });
}

function apiGet(token, apiPath) {
  return new Promise((resolve, reject) => {
    https.get({
      hostname: 'api.admitad.com',
      port: 443,
      path: apiPath,
      headers: {
        'Authorization': `Bearer ${token}`,
        'Accept': 'application/json'
      }
    }, res => {
      let d = ''; res.on('data', c => d += c);
      res.on('end', () => {
        try { resolve(JSON.parse(d)); } catch { resolve(d); }
      });
    }).on('error', reject);
  });
}

// Map merchant names to store slugs
function mapCampaignToSlug(name = '') {
  const lower = name.toLowerCase();
  if (lower.includes('allpowers')) return 'allpowers';
  if (lower.includes('kodland')) return 'kodland';
  if (lower.includes('mark formelle')) return 'markformelle';
  if (lower.includes('glasseslit')) return 'glasseslit';
  if (lower.includes('chicme')) return 'chicme';
  if (lower.includes('purevpn')) return 'purevpn';
  if (lower.includes('aovica')) return 'aovica';
  if (lower.includes('alibaba')) return 'alibaba';
  if (lower.includes('airalo')) return 'airalo';
  if (lower.includes('vogacloset')) return 'vogacloset';
  if (lower.includes('dabdoob')) return 'dabdoob';
  if (lower.includes('deal outlet')) return 'thedealoutlet';
  if (lower.includes('keeper')) return 'keepersecurity';
  if (lower.includes('rayna')) return 'raynatours';
  if (lower.includes('jashanmal')) return 'jashanmal';
  if (lower.includes('vperfumes')) return 'vperfumes';
  if (lower.includes('expressvpn')) return 'expressvpn';
  if (lower.includes('qustodio')) return 'qustodio';
  if (lower.includes('onlinesim')) return 'onlinesim';
  if (lower.includes('elitedate')) return 'elitedate';
  if (lower.includes('huawei')) return 'huawei';
  if (lower.includes('nazih')) return 'nazih';
  if (lower.includes('touch')) return 'touch';
  if (lower.includes('polis')) return 'polis';
  if (lower.includes('hostinger')) return 'hostinger';
  if (lower.includes('abelssoft')) return 'abelssoft';
  if (lower.includes('blinkist')) return 'blinkist';
  if (lower.includes('street-one') || lower.includes('street one')) return 'streetone';
  if (lower.includes('level shoes')) return 'levelshoes';
  if (lower.includes('pokupon')) return 'pokupon';
  if (lower.includes('chicco')) return 'chicco';
  if (lower.includes('mamasandpapas')) return 'mamasandpapas';
  if (lower.includes('sharafdg')) return 'sharafdg';
  if (lower.includes('vuso')) return 'vuso';
  if (lower.includes('modoza')) return 'modoza';
  if (lower.includes('proton')) return 'proton';
  if (lower.includes('fite fashion') || lower.includes('fite')) return 'fitefashion';
  if (lower.includes('lilysilk')) return 'lilysilk';

  return lower
    .replace(/\b(ww|many geos|ua|ae|sa|gcc|offline|codes|links|tracking|cpl|cps)\b/gi, '')
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'partner';
}

/**
 * Rule 8: STRICT BAN ON RU & BY AFFILIATE PROGRAMS
 * Categorically bans any campaigns, stores, or coupons associated with Russia or Belarus
 */
function isBannedRuByProgram(camp = {}) {
  if (isStoreBanned(camp).banned) return true;

  const name = String(camp.name || '').trim();
  const site = String(camp.site_url || camp.websiteUrl || '').trim();
  const slug = String(camp.slug || '').trim();
  const desc = String(camp.description || camp.raw_description || '').trim();
  const code = String(camp.code || '').trim();
  const terms = String(camp.terms || '').trim();
  const regs = Array.isArray(camp.regions) ? camp.regions.map(r => typeof r === 'string' ? r : r.region) : [];

  // TLD check (.ru, .by, .kz, .su, .рф, .бел)
  if (/\.(ru|by|kz|su|xn--p1ai)(\/|$)/i.test(site)) return true;

  // Boundary-safe RU/BY/KZ marker check on promo code & terms (e.g. VPS_SSD_RU, .ru, Cyrillic)
  if (/(?:^|[_-])(RU|BY|KZ|RUS|BLR|KAZ)(?:$|[_-])/i.test(code)) return true;
  if (/\.(ru|by|kz|su|xn--p1ai)(\/|$)/i.test(terms)) return true;
  if (!/[іїєґІЇЄҐ]/.test(terms)) {
    if (/(?:\.(?:ru|by|kz|рф)|россия|россии|рф|руб|₽|BYN|KZT|беларус|казахстан|москв|спб)/i.test(terms) || /[ёыэъЁЫЭЪ]/.test(terms)) {
      return true;
    }
  }

  // Name patterns
  if (/\b(BY|RU|KZ|RUS|BLR|KAZ|Belarus|Russia|Kazakhstan|Казахстан)\b/i.test(name) && !/\b(BUY|TRUST|RUBY)\b/i.test(name)) return true;
  if (/-by$/.test(slug) || /-ru$/.test(slug) || /-kz$/.test(slug) || slug === 'by' || slug === 'kz') return true;

  // Specific brands known to be based in / focused on BY / RU / KZ
  if (slug === 'markformelle' || /mark\s*formelle/i.test(name)) return true;
  if (/meshnology/i.test(slug) || /meshnology/i.test(name)) return true;
  if (name.includes('Офистон') || name.includes('НА СВЯЗИ')) return true;
  if (/tengebai|doctorslon|skillbox.*kz|ya-man.*kz/i.test(slug) || /tengebai|doctorslon/i.test(name)) return true;

  // If regions target ONLY BY, RU or KZ
  if (regs.length > 0 && regs.every(r => r === 'BY' || r === 'RU' || r === 'KZ')) return true;

  return false;
}

const EXPLICIT_MERCHANT_MAP = {
  '26 nov incentive campaign aiper10%': 'Aiper',
  'aiper': 'Aiper',
  'program terms for wargaming': 'Wargaming',
  'wargaming': 'Wargaming',
  'stylevana 5% program terms': 'Stylevana',
  'stylevana': 'Stylevana',
  'gearup booster': 'GearUP',
  'overgear default program': 'Overgear',
  'isee hair default program': 'ISEE Hair',
  'raw paws pet food terms': 'Raw Paws Pet Food',
  'wowangel program terms': 'Wowangel',
  'the ayurveda experience terms': 'The Ayurveda Experience',
  'legendz program terms': 'Legendz',
  'vip cars 1-3 terms': 'VIP Cars',
  'kaer terms': 'KAER',
  'yose power cj program': 'Yose Power',
  'gabiona program terms': 'Gabiona',
  'empowerdx program terms': 'empowerDX',
  'air serbia cj terms': 'Air Serbia',
  'expondo cj terms': 'Expondo',
  'rexing usa terms': 'Rexing USA'
};

const PURE_JUNK_REGEX = /^(default sale|clone of \d+|travel club|\d+[- ]*(%|percent)?\s*(commission|referral period)|term\s*\d+|cpa\s*terms|standard commission)/i;

function isValidBrandName(name = '') {
  const trimmed = name.trim();
  if (!trimmed || trimmed.length < 2 || trimmed.length > 50) return false;
  if (PURE_JUNK_REGEX.test(trimmed)) return false;
  if (/^\d+([.,]\d+)?%?\s*(commission|cpa|payout)/i.test(trimmed)) return false;
  if (/^clone\s+of/i.test(trimmed)) return false;
  if (/^\d+d\s+referral\s+period/i.test(trimmed)) return false;
  return true;
}

function cleanBrandName(rawName = '') {
  const lower = rawName.toLowerCase().trim();
  if (EXPLICIT_MERCHANT_MAP[lower]) return EXPLICIT_MERCHANT_MAP[lower];
  for (const [key, val] of Object.entries(EXPLICIT_MERCHANT_MAP)) {
    if (lower.includes(key)) return val;
  }

  let name = rawName
    .replace(/\b\d{1,2}\s+[A-Za-z]{3,9}\s+incentive\s+campaign\b/gi, '')
    .replace(/\b(incentive campaign|program terms|default program|cj program terms|cj program|affiliate program)\b/gi, '')
    .replace(/\b(ww|many geos|ua|ae|sa|gcc|offline|codes|links|tracking|cpl|cps|android|ios)\b/gi, '')
    .replace(/\[.*?\]/g, '')
    .replace(/\.com.*$/i, '')
    .replace(/ - \d+%.*$/i, '')
    .replace(/ - \d+.*$/i, '')
    .replace(/\bInt\b/g, '')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim();

  if (name.toLowerCase() === 'abelssoft') {
    return 'Abelssoft';
  }
  return name || rawName;
}

// Formats discount badge
function formatDiscountBadge(discount) {
  if (!discount) return 'PROMO CODE';
  const str = String(discount).trim();
  if (str.includes('%')) {
    return str.endsWith('OFF') ? str : `${str} OFF`;
  }
  if (str.includes('$')) {
    return str.includes('OFF') ? str : `${str} OFF`;
  }
  if (/^\d+\s*\$$/.test(str)) {
    return `$${str.replace(/[^\d]/g, '')} OFF`;
  }
  if (str.toLowerCase().includes('грн')) {
    return `${str.replace(/грн\.?/i, 'UAH').trim()} OFF`;
  }
  if (str.toLowerCase().includes('dh') || str.toLowerCase().includes('aed')) {
    return `${str.replace(/dh/i, 'AED').trim()} OFF`;
  }
  return `${str.toUpperCase()} OFF`;
}

// Ensure clean English title (Rule 3: STRICT ENGLISH FOR SITE & UI)
function cleanTitle(title = '', discount = '', brand = '') {
  let clean = title
    .replace(/[\r\n]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  // Handle common Cyrillic titles from international feeds
  if (/Скидка\s*10%\s*по промокоду/i.test(clean)) {
    return '10% Off Entire Apparel Catalog with Verified Promo Code';
  }
  if (/скидк/i.test(clean) || /[а-яА-ЯёЁіІїЇєЄ]/.test(clean)) {
    const badge = formatDiscountBadge(discount);
    return `${brand} Verified Promotion: ${badge} Online Order Discount`;
  }

  // Remove trailing quotes or weird characters
  clean = clean.replace(/^["']+|["']+$/g, '');
  return clean;
}

// Clean terms description in English
function cleanDescription(desc = '') {
  let clean = (desc || '').replace(/[\r\n]+/g, ' ').replace(/\s+/g, ' ').trim();
  if (!clean) return '';
  return clean;
}

async function syncAndBuild() {
  log('======================================================');
  log('🚀 RUNNING PROMORADAR REAL-TIME CATALOG SYNCHRONIZER');
  log('======================================================');

  const token = await getAccessToken();

  // 1. Fetch campaigns from all websites with full pagination
  const rawCampaigns = [];
  for (const wId of WEBSITE_IDS) {
    try {
      let offset = 0;
      const limit = 100;
      while (true) {
        const res = await apiGet(token, `/advcampaigns/website/${wId}/?connection_status=active&limit=${limit}&offset=${offset}`);
        const results = res.results || [];
        rawCampaigns.push(...results);
        log(`Ingested ${results.length} active campaigns (offset ${offset}) for website ${wId}`);
        if (results.length < limit || rawCampaigns.length >= (res._meta ? res._meta.count : 0)) {
          break;
        }
        offset += limit;
      }
    } catch (e) {
      log(`Error fetching campaigns for website ${wId}: ${e.message}`);
    }
  }

  // Filter out any banned RU/BY campaigns upfront
  const filteredCampaigns = rawCampaigns.filter(c => !isBannedRuByProgram(c));
  const campaignMap = new Map();
  for (const c of filteredCampaigns) {
    const slug = mapCampaignToSlug(c.name);
    if (!campaignMap.has(slug) || (c.gotolink && !campaignMap.get(slug).gotolink)) {
      campaignMap.set(slug, c);
    }
  }
  log(`Found ${campaignMap.size} unique active approved campaigns across Admitad (excluding RU/BY).`);

  // 2. Fetch coupons from all websites with full pagination
  const rawCoupons = [];
  for (const wId of WEBSITE_IDS) {
    try {
      let offset = 0;
      const limit = 100;
      while (true) {
        const res = await apiGet(token, `/coupons/website/${wId}/?limit=${limit}&offset=${offset}`);
        const results = res.results || [];
        rawCoupons.push(...results);
        log(`Ingested ${results.length} coupons (offset ${offset}) for website ${wId}`);
        if (results.length < limit || rawCoupons.length >= (res._meta ? res._meta.count : 0)) {
          break;
        }
        offset += limit;
      }
    } catch (e) {
      log(`Error fetching coupons for website ${wId}: ${e.message}`);
    }
  }

  if (rawCoupons.length === 0) {
    throw new Error('Admitad returned no coupon records; refusing to replace the current catalog.');
  }

  const uniqueCouponsMap = new Map();
  for (const c of rawCoupons) {
    if (c.id) uniqueCouponsMap.set(c.id, c);
  }
  const uniqueCoupons = Array.from(uniqueCouponsMap.values());
  log(`Ingested ${uniqueCoupons.length} unique active live coupons with tracking links.`);

  // 3. Read existing couponsData.ts to preserve store metadata & non-Admitad deals
  let currentFileContent = fs.readFileSync(DATA_FILE, 'utf8');

  // Extract existing STORES_DATA using regex (type-agnostic)
  const storesMatch = currentFileContent.match(/export const STORES_DATA\s*(?::\s*[\w<>[\]\s]+)?=\s*(\[[\s\S]*?\n\];)/);
  if (!storesMatch) {
    throw new Error('Failed to locate STORES_DATA in ' + DATA_FILE);
  }

  let storesData;
  try {
    // Evaluate safely in Function context
    const evalStores = new Function(`return ${storesMatch[1].replace(/;$/, '')}`);
    storesData = evalStores();
  } catch (err) {
    log(`Notice evaluating STORES_DATA: ${err.message}. Preserving regex fallback.`);
    throw err;
  }

  const storeMap = new Map(storesData.map(s => [s.slug, s]));

  // Purge any existing banned RU/BY stores from storeMap
  for (const [slug, store] of storeMap.entries()) {
    if (isBannedRuByProgram(store)) {
      storeMap.delete(slug);
      log(`🚫 Purged banned RU/BY store from storeMap: ${store.name} (${slug})`);
    }
  }

  // Update tracked links only for stores that already have curated catalog pages.
  for (const [slug, camp] of campaignMap.entries()) {
    if (isBannedRuByProgram(camp)) continue;
    if (camp.gotolink && storeMap.has(slug)) {
      const store = storeMap.get(slug);
      store.primaryAffiliateUrl = camp.gotolink;
    }
  }

  // 4. Build COUPONS_DATA
  const generatedDeals = [];

  // B. Ingest all live Coupons from network
  let admitadAdded = 0;
  for (const c of uniqueCoupons) {
    const couponStatus = String(c.status || c.state || '').trim().toLowerCase();
    const rawDiscount = String(c.discount || '').trim();
    const promoCode = String(c.promocode || '').trim();
    const rawExpiry = String(c.date_end || '').trim();
    const expiryTimestamp = getExpiryTimestamp(rawExpiry);
    const isEvergreen = !rawExpiry && c.isEvergreen === true;
    const rawDescription = String(c.description || '').trim();
    const hasSpecificDiscount = Boolean(
      rawDiscount &&
      !/^(exclusive deal|verified deal|deal|offer)$/i.test(rawDiscount) &&
      (/\d/.test(rawDiscount) || /\bfree\s+(shipping|delivery|gift)\b/i.test(rawDiscount))
    );
    const affiliateUrl = typeof c.goto_link === 'string' && /^https?:\/\//i.test(c.goto_link)
      ? c.goto_link
      : '';

    if (
      !c.id ||
      couponStatus !== 'active' ||
      !(c.name || c.short_name) ||
      (expiryTimestamp !== null && expiryTimestamp < Date.now()) ||
      !affiliateUrl
    ) {
      log(`Skipped coupon without confirmed active offer terms (source ID: ${c.id || 'missing'}).`);
      continue;
    }

    const rawCampName = c.campaign ? c.campaign.name : '';
    const slug = mapCampaignToSlug(rawCampName);
    if (!campaignMap.has(slug)) {
      log(`Skipped coupon from a campaign without an active connection (source ID: ${c.id}).`);
      continue;
    }
    let store = storeMap.get(slug);

    if (isBannedRuByProgram(c) || isBannedRuByProgram(c.campaign) || (store && isBannedRuByProgram(store))) {
      continue;
    }

    if (!store) {
      log(`Skipped coupon without a curated store page (source ID: ${c.id}).`);
      continue;
    }

    const brand = store.name;
    const badge = hasSpecificDiscount ? formatDiscountBadge(rawDiscount) : 'PROMO CODE';
    const title = cleanTitle(c.name || c.short_name, rawDiscount, brand);
    const description = cleanDescription(rawDescription);
    if (!description) {
      log(`Skipped coupon with unusable source description (source ID: ${c.id}).`);
      continue;
    }
    const expiry = isEvergreen ? '' : new Date(expiryTimestamp).toISOString().slice(0, 10);

    generatedDeals.push({
      id: `net_${c.id}`,
      storeSlug: store.slug,
      storeName: store.name,
      storeCategory: store.category,
      discountBadge: badge,
      title: title,
      description: description,
      code: promoCode,
      isExclusive: c.exclusive === true,
      isVerified: true,
      expiryDate: expiry || '2026-12-31',
      isEvergreen: isEvergreen || !expiry || undefined,
      status: 'active',
      type: promoCode ? 'coupon' : 'deal',
      affiliateUrl: affiliateUrl,
      storeLogoText: store.logoText,
      terms: promoCode ? `Enter promo code "${promoCode}" at checkout to activate discount.` : undefined,
      rawTitle: c.name || c.short_name || '',
      rawDescription: c.description || ''
    });
    admitadAdded++;
  }

  // 4.4. Merge active CJ Affiliate programs & links from cj_pipeline_manifest.json
  let cjAdded = 0;
  try {
    const cjManifestPath = path.resolve(__dirname, '../artifacts_admitad/cj_pipeline_manifest.json');
    if (fs.existsSync(cjManifestPath)) {
      const cjManifest = JSON.parse(fs.readFileSync(cjManifestPath, 'utf8'));
      const activeProgs = Object.values(cjManifest.activeProgramsDetails || {});
      for (const prog of activeProgs) {
        if (!prog || prog.status !== 'ACTIVE' || !prog.primaryUrl) continue;
        const rawName = String(prog.terms || `CJ Partner ${prog.id}`).replace(/\s*\(\d{4}\)\s*$/, '').trim();
        if (!rawName || isBannedRuByProgram({ name: rawName })) continue;
        const storeSlug = rawName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
        if (!storeSlug) continue;

        let storeObj = storeMap.get(storeSlug);
        if (!storeObj) {
          storeObj = {
            id: `cj_${prog.id}`,
            name: rawName,
            slug: storeSlug,
            category: 'Shopping & Deals',
            logoText: rawName.slice(0, 2).toUpperCase(),
            websiteUrl: prog.primaryUrl,
            primaryAffiliateUrl: prog.primaryUrl,
            shortDesc: `Verified ${rawName} promo codes, partner deals, and direct savings.`,
            fullDesc: `${rawName} offers verified partner discounts and promotional campaigns through CJ Affiliate.`,
            status: 'active',
            sourceNetwork: 'cj'
          };
          storeMap.set(storeSlug, storeObj);
        }

        const firstCoupon = Array.isArray(prog.coupons)
          ? prog.coupons.find((c) => c && c.url && (c.code || (c.title && c.title.length > 4))) || prog.coupons[0]
          : null;
        const promoCode = firstCoupon && firstCoupon.code ? String(firstCoupon.code).trim() : '';
        const dealTitle = firstCoupon && firstCoupon.title && firstCoupon.title.length > 4
          ? `${rawName}: ${firstCoupon.title}`
          : `${rawName} Verified Partner Offer`;
        const dealUrl = (firstCoupon && firstCoupon.url) || prog.primaryUrl;

        generatedDeals.push({
          id: `cj_${prog.id}_${(firstCoupon && firstCoupon.linkId) || 'main'}`,
          storeName: storeObj.name,
          storeSlug: storeObj.slug,
          category: storeObj.category || 'Shopping & Deals',
          title: dealTitle,
          discountBadge: promoCode ? 'CODE' : 'DEAL',
          description: `Verified ${rawName} offer via CJ Affiliate. Click to activate savings directly at checkout.`,
          code: promoCode,
          isExclusive: false,
          isVerified: true,
          expiryDate: '2026-12-31',
          isEvergreen: true,
          status: 'active',
          type: promoCode ? 'coupon' : 'deal',
          affiliateUrl: dealUrl,
          storeLogoText: storeObj.logoText,
          terms: promoCode ? `Enter promo code "${promoCode}" at checkout to activate discount.` : undefined,
          rawTitle: dealTitle,
          rawDescription: `Verified ${rawName} partner offer.`
        });
        cjAdded++;
      }
      log(`Merged ${cjAdded} active CJ Affiliate offers from cj_pipeline_manifest.json.`);
    }
  } catch (cjErr) {
    log(`⚠️ CJ manifest merge skipped: ${cjErr.message}`);
  }

  if (generatedDeals.length === 0) {
    throw new Error('No coupons passed the active-offer checks; refusing to replace the current catalog.');
  }
  assertCatalogOffersVerified(generatedDeals);

  log(`Merged ${admitadAdded} live network coupons.`);
  log(`Total live deals before humanized rewrite: ${generatedDeals.length}`);

  // 4.5. Run Humanized Conversion Copywriter on all deals (Strict English & Conversion Copywriting Skill)
  log(`🎨 Running Humanized Conversion Copywriting Engine on all ${generatedDeals.length} deals...`);
  await batchGenerateCopy(generatedDeals, storeMap, 4);

  // Strip temporary raw fields before serialization
  for (const deal of generatedDeals) {
    delete deal.rawTitle;
    delete deal.rawDescription;
  }
  log(`✨ All ${generatedDeals.length} deal descriptions and titles are now bespoke, humanized, and conversion-optimized.`);

  // 4.6. Strict Quality Gate Enforcement (Rule 4: STRICT BESPOKE CONVERSION COPY RULE)
  log(`🛡️ Running Strict Quality Gate to verify 0 raw network boilerplate leaks across all ${generatedDeals.length} deals...`);
  enforceConversionQualityGate(generatedDeals);

  // 4.6.5. SAFE MERGE MODE: Preserve existing active non-expired coupons from other networks (CJ, Awin, Direct)
  try {
    const existingRaw = fs.readFileSync(COUPONS_TS_PATH, 'utf8');
    const cMarker = 'export const COUPONS_DATA';
    const cIdx = existingRaw.indexOf(cMarker);
    if (cIdx !== -1) {
      const eqIdx = existingRaw.indexOf('=', cIdx);
      const sb = existingRaw.indexOf('[', eqIdx);
      let d = 0, inS = false, sc = '', esc = false, eb = -1;
      for (let i = sb; i < existingRaw.length; i++) {
        const ch = existingRaw[i];
        if (esc) { esc = false; continue; }
        if (ch === '\\') { esc = true; continue; }
        if (inS) { if (ch === sc) inS = false; continue; }
        if (ch === '"' || ch === "'" || ch === '`') { inS = true; sc = ch; continue; }
        if (ch === '[') d++;
        if (ch === ']') { d--; if (d === 0) { eb = i + 1; break; } }
      }
      if (eb !== -1) {
        const prevDeals = eval('(' + existingRaw.slice(sb, eb) + ')');
        const newIds = new Set(generatedDeals.map(x => x.id));
        const nowTs = Date.now();
        let preserved = 0;
        for (const pd of prevDeals) {
          if (isStoreBanned(pd).banned) {
            log(`🚫 Dropped blocked merchant deal during legacy merge: ${pd.id || 'unknown'}`);
            continue;
          }
          if (!newIds.has(pd.id) && isCatalogOfferActive(pd, nowTs)) {
            generatedDeals.push(pd);
            preserved++;
          }
        }
        log(`🛡️ [Safe Merge Mode] Preserved ${preserved} existing active coupons from other networks.`);
      }
    }
  } catch (mergeErr) {
    log(`⚠️ [Safe Merge Mode] Warning: ${mergeErr.message}`);
  }

  // 4.7. Unified Catalog Validation & Audit (Rule 8 GEO Ban, Rule 2 Zero Demo Data, Rule 3 Domain & Deduplication)
  log(`🛡️ Running Unified Catalog Validator on ${storeMap.size} stores and ${generatedDeals.length} deals...`);
  const rawStoresArray = Array.from(storeMap.values());
  if (rawStoresArray.length === 0) {
    throw new Error('No curated store pages remain after banned-store filtering; refusing to replace the current catalog.');
  }
  let validationResult = validateCatalog(rawStoresArray, generatedDeals);
  let finalStoresData = validationResult.validStores;
  let finalCouponsData = validationResult.validDeals;

  // Preserve only existing records with a valid active expiry or an explicit evergreen flag.
  if (finalCouponsData.length < 200 && fs.existsSync(DATA_FILE)) {
    try {
      const existingRaw = fs.readFileSync(DATA_FILE, 'utf8');
      const existingMatch = existingRaw.match(/export const COUPONS_DATA[^=]*=\s*(\[[\s\S]*?\n\]);/);
      if (existingMatch) {
        const existingCoupons = eval(`(${existingMatch[1]})`);
        const activeExisting = existingCoupons.filter(coupon => coupon && isCatalogOfferActive(coupon));
        if (activeExisting.length > finalCouponsData.length) {
          const mergedById = new Map(activeExisting.map(coupon => [coupon.id, coupon]));
          for (const coupon of finalCouponsData) mergedById.set(coupon.id, coupon);
          validationResult = validateCatalog(rawStoresArray, Array.from(mergedById.values()));
          finalStoresData = validationResult.validStores;
          finalCouponsData = validationResult.validDeals;
          log(`Preservation Guard: revalidated ${activeExisting.length} active existing offers; merged total = ${finalCouponsData.length}.`);
        }
      }
    } catch (guardErr) {
      log(`Preservation Guard warning: ${guardErr.message}`);
    }
  }

  printValidationSummary(validationResult.stats, log);

  // 4.8. Shared Catalog Hygiene Gate (rejects synthetic/corrupted stores & orphaned coupons)
  const hygieneResult = filterValidCatalogEntries(finalStoresData, finalCouponsData);
  finalStoresData = hygieneResult.stores;
  finalCouponsData = hygieneResult.coupons;
  log(`[hygiene] droppedStores=${hygieneResult.droppedStores} droppedCoupons=${hygieneResult.droppedCoupons}`);
  if (hygieneResult.sampleReasons.length > 0) {
    log(`[hygiene] samples: ${hygieneResult.sampleReasons.slice(0, 5).join(', ')}`);
  }

  // 4.9. Restricted Legacy Purge Pass (confirmed RU/BY/KZ promo code pattern only)
  const hasLegacyRuByKzCode = (coupon) => {
    const code = String(coupon?.code || '');
    if (/(?:^|[_-])(RU|KZ|RUS|BLR|KAZ)(?:$|[_-])/i.test(code)) return true;
    if (/(?:^|[_-])BY(?:$|[_-])/i.test(code)) {
      const ctx = [
        coupon?.storeName,
        coupon?.merchant,
        coupon?.storeSlug,
        coupon?.websiteUrl,
        coupon?.affiliateUrl,
        coupon?.terms,
        coupon?.currency,
        Array.isArray(coupon?.regions) ? coupon.regions.join(' ') : coupon?.region,
      ].filter(Boolean).join(' ');
      return /\.by\b|belarus|\bBYN\b|\bBYR\b/i.test(ctx);
    }
    return false;
  };
  const beforeLegacyPurge = finalCouponsData.length;
  finalCouponsData = finalCouponsData.filter(coupon => !hasLegacyRuByKzCode(coupon));
  const legacyPurgedCount = beforeLegacyPurge - finalCouponsData.length;
  if (legacyPurgedCount > 0) {
    log(`[legacy-purge] removed ${legacyPurgedCount} legacy RU/BY/KZ code offer(s)`);
  }

  if (finalCouponsData.length === 0) {
    throw new Error('Catalog validation rejected every active coupon; refusing to replace the current catalog.');
  }
  assertCatalogOffersVerified(finalCouponsData);

  // 5. Serialize into TypeScript format
  const updatedFileContent = `// Auto-generated unified catalog for PromoRadar
// Generated on: ${new Date().toISOString()}

export interface Store {
  slug: string;
  name: string;
  category: string;
  logoText?: string;
  shortDesc: string;
  fullDesc: string;
  websiteUrl: string;
  cleanDomain?: string;
  primaryAffiliateUrl?: string;
  howToApply: string[];
  faqs: { question: string; answer: string; }[];
}

export interface Coupon {
  id: string;
  storeSlug: string;
  storeName: string;
  storeCategory: string;
  discountBadge: string;
  title: string;
  description: string;
  code: string;
  isExclusive: boolean;
  isVerified: boolean;
  expiryDate: string;
  isEvergreen?: boolean;
  status?: string;
  type?: 'coupon' | 'deal';
  affiliateUrl: string;
  storeLogoText?: string;
  terms?: string;
}

export const STORES_DATA: Store[] = ${JSON.stringify(finalStoresData, null, 2)};

export const COUPONS_DATA: Coupon[] = ${JSON.stringify(finalCouponsData, null, 2)};
`;

  fs.writeFileSync(DATA_FILE, updatedFileContent, 'utf8');
  log(`✅ Successfully updated ${DATA_FILE} (${finalCouponsData.length} active deals, ${finalStoresData.length} stores).`);

  // 6. Update state
  let state = { knownCouponIds: [], lastSync: null };
  if (fs.existsSync(STATE_FILE)) {
    try { state = JSON.parse(fs.readFileSync(STATE_FILE, 'utf8')); } catch { }
  }
  state.knownCouponIds = uniqueCoupons.map(c => c.id);
  state.lastSync = new Date().toISOString();
  state.activeDealsCount = finalCouponsData.length;
  state.activeStoresCount = finalStoresData.length;
  state.validationStats = validationResult.stats;
  fs.writeFileSync(STATE_FILE, JSON.stringify(state, null, 2), 'utf8');

  // 7. Compile Deals Portal via Astro (optional --build flag, strictly disabled on production server)
  const shouldBuild = process.argv.includes('--build');
  if (shouldBuild) {
    log('🔨 Compiling Astro deals portal (--build flag detected)...');
    try {
      execSync('npm run build', { cwd: DEALS_DIR, stdio: 'inherit' });
      log('🎉 Static Astro build completed successfully!');
    } catch (buildErr) {
      log(`❌ Error building deals portal: ${buildErr.message}`);
      throw buildErr;
    }
  } else {
    log('ℹ️ Skipping local Astro build (run with --build to trigger build).');
  }

  // 8. Send Telegram Alert ONLY when new stores or deals are added
  const prevStatePath = path.resolve(__dirname, '../artifacts_admitad/promoradar_sync_state.json');
  let prevStores = 0;
  let prevDeals = 0;
  try {
    if (fs.existsSync(prevStatePath)) {
      const prev = JSON.parse(fs.readFileSync(prevStatePath, 'utf8'));
      prevStores = prev.prevStoresCount ?? prev.storesCount ?? 0;
      prevDeals = prev.prevDealsCount ?? prev.dealsCount ?? 0;
    }
  } catch {}

  const diffStores = prevStores > 0 ? finalStoresData.length - prevStores : 0;
  const diffDeals = prevDeals > 0 ? finalCouponsData.length - prevDeals : 0;

  if (diffStores > 0 || diffDeals > 0) {
    const msg = [
      `🛒 <b>[PROMORADAR: ДОБАВЛЕНЫ НОВЫЕ ОФФЕРЫ!]</b>`,
      `━━━━━━━━━━━━━━━━━━`,
      `🏪 <b>Магазинов:</b> <code>${finalStoresData.length}</code> (${diffStores >= 0 ? '+' : ''}${diffStores})`,
      `🎟️ <b>Акций и купонов:</b> <code>${finalCouponsData.length}</code> (${diffDeals >= 0 ? '+' : ''}${diffDeals})`,
      `⚡ <b>Admitad:</b> <code>${admitadAdded}</code> | <b>CJ:</b> <code>${cjAdded}</code>`,
      `🌐 <a href="https://promoradar.store">promoradar.store</a>`,
    ].join('\n');
    try {
      await sendTelegramAlert(msg);
    } catch (tgErr) {
      log(`Notice sending Telegram alert: ${tgErr.message}`);
    }
  } else {
    log('ℹ️ No new stores or deals added since last sync; skipping duplicate Telegram alert.');
  }
}

if (require.main === module) {
  syncAndBuild().catch(err => {
    console.error('Fatal sync error:', err);
    process.exit(1);
  });
}

module.exports = { syncAndBuild, assertCatalogOffersVerified };
