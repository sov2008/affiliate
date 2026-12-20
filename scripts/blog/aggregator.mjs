import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '../..');
const require = createRequire(import.meta.url);

function requireProdPkg(pkg) {
  const candidates = [
    process.env.PROMORADAR_NODE_MODULES ? path.join(process.env.PROMORADAR_NODE_MODULES, pkg) : '',
    path.join('/var/www/promoradar.store/ssr/node_modules', pkg),
    path.join(ROOT, 'deals-portal/node_modules', pkg),
    pkg,
  ].filter(Boolean);
  for (const c of candidates) {
    try { return require(c); } catch {}
  }
  return require(pkg);
}

const esbuild = requireProdPkg('esbuild');
const COUPONS_TS_PATH = path.join(ROOT, 'deals-portal/src/data/couponsData.ts');

const BANNED_TLD_RE = /\.(ru|by|kz|su|рф|бел)(?:\/|$|\?|#)/i;
const BANNED_NAME_RE = /\b(ru|by|kz|rus|blr|kaz|russia|belarus|kazakhstan)\b/i;
const BANNED_CYRILLIC_RE = /(росси|беларус|белорус|казахстан|рф|на\s+связи|офистон|лучи?\s*by)/i;

let cachedCatalog = null;

export function isBannedStore(store) {
  const hay = [store.slug, store.name, store.websiteUrl, store.cleanDomain, store.primaryAffiliateUrl]
    .filter(Boolean)
    .join(' ');
  if (BANNED_TLD_RE.test(hay)) return true;
  if (BANNED_CYRILLIC_RE.test(hay)) return true;
  const nameSlug = `${store.name || ''} ${store.slug || ''}`;
  // Strict geo markers at token boundaries (e.g. "OZ BY", "Xistore BY", "Brand RU")
  if (/\b(BY|RU|KZ|RUS|BLR|KAZ)\b/.test(store.name || '')) return true;
  if (/-(ru|by|kz)$/.test(String(store.slug || '').toLowerCase())) return true;
  if (BANNED_NAME_RE.test(nameSlug) && /\b(russia|belarus|kazakhstan)\b/i.test(nameSlug)) return true;
  return false;
}

export function isCouponActive(coupon, nowMs = Date.now()) {
  if (coupon.status && String(coupon.status).toLowerCase() === 'expired') return false;
  if (coupon.isEvergreen) return true;
  if (!coupon.expiryDate) return true;
  const expMs = Date.parse(coupon.expiryDate);
  if (Number.isNaN(expMs)) return true;
  return expMs >= nowMs;
}

export function parseDiscountPercent(badgeOrTitle) {
  const str = String(badgeOrTitle || '');
  const m = str.match(/(\d{1,2})\s*%/);
  if (!m) return 0;
  const val = parseInt(m[1], 10);
  return val >= 1 && val <= 95 ? val : 0;
}

/**
 * Loads live STORES_DATA & COUPONS_DATA using esbuild (same pattern as migrate_blog_to_sqlite.cjs),
 * excluding banned RU/BY/KZ programs and stores with 0 active deals.
 */
export function loadLiveCatalog(forceReload = false) {
  if (cachedCatalog && !forceReload) return cachedCatalog;

  const res = esbuild.buildSync({
    entryPoints: [COUPONS_TS_PATH],
    bundle: false,
    write: false,
    format: 'cjs',
    platform: 'node',
  });
  const code = res.outputFiles[0].text;
  const mod = { exports: {} };
  const fn = new Function('exports', 'require', 'module', code);
  fn(mod.exports, require, mod);

  const rawStores = mod.exports.STORES_DATA || [];
  const rawCoupons = mod.exports.COUPONS_DATA || [];
  const nowMs = Date.now();

  const bannedSlugs = new Set();
  const storesBySlug = new Map();
  for (const s of rawStores) {
    if (!s || !s.slug) continue;
    if (isBannedStore(s)) {
      bannedSlugs.add(s.slug);
      continue;
    }
    storesBySlug.set(s.slug, s);
  }

  const couponsByStore = new Map();
  const activeCoupons = [];
  for (const c of rawCoupons) {
    if (!c || !c.storeSlug || bannedSlugs.has(c.storeSlug)) continue;
    if (!storesBySlug.has(c.storeSlug)) continue;
    if (!isCouponActive(c, nowMs)) continue;
    activeCoupons.push(c);
    if (!couponsByStore.has(c.storeSlug)) couponsByStore.set(c.storeSlug, []);
    couponsByStore.get(c.storeSlug).push(c);
  }

  const activeStores = [];
  const activeStoresBySlug = new Map();
  for (const [slug, store] of storesBySlug.entries()) {
    const deals = couponsByStore.get(slug) || [];
    if (deals.length === 0) continue;
    let maxPct = 0;
    let sumPct = 0;
    let pctCount = 0;
    for (const d of deals) {
      const pct = parseDiscountPercent(d.discountBadge) || parseDiscountPercent(d.title);
      if (pct > 0) {
        if (pct > maxPct) maxPct = pct;
        sumPct += pct;
        pctCount++;
      }
    }
    const enriched = {
      slug,
      name: store.name,
      category: store.category || 'General',
      websiteUrl: store.websiteUrl || '',
      activeDealsCount: deals.length,
      maxDiscount: maxPct,
      avgDiscount: pctCount > 0 ? Math.round((sumPct / pctCount) * 10) / 10 : 0,
      topDeals: deals
        .slice()
        .sort((a, b) => {
          const da = parseDiscountPercent(a.discountBadge) || parseDiscountPercent(a.title);
          const db = parseDiscountPercent(b.discountBadge) || parseDiscountPercent(b.title);
          return db - da || (b.isVerified ? 1 : 0) - (a.isVerified ? 1 : 0);
        })
        .slice(0, 5)
        .map((d) => ({
          id: d.id,
          title: d.title,
          discountBadge: d.discountBadge,
          discountPct: parseDiscountPercent(d.discountBadge) || parseDiscountPercent(d.title),
          code: d.code || '',
          type: d.type || (d.code ? 'coupon' : 'deal'),
          isVerified: Boolean(d.isVerified),
          expiryDate: d.expiryDate || '',
        })),
    };
    activeStores.push(enriched);
    activeStoresBySlug.set(slug, enriched);
  }

  cachedCatalog = {
    activeStores,
    activeStoresBySlug,
    activeCoupons,
    couponsByStore,
    totalActiveStores: activeStores.length,
    totalActiveDeals: activeCoupons.length,
  };
  return cachedCatalog;
}

function summarizeDeals(coupons) {
  let maxDiscount = 0;
  let sum = 0;
  let count = 0;
  for (const c of coupons) {
    const pct = parseDiscountPercent(c.discountBadge) || parseDiscountPercent(c.title);
    if (pct > 0) {
      if (pct > maxDiscount) maxDiscount = pct;
      sum += pct;
      count++;
    }
  }
  return {
    maxDiscount,
    avgDiscount: count > 0 ? Math.round((sum / count) * 10) / 10 : 0,
  };
}

function buildCategoryBreakdown(activeStores) {
  const byCat = new Map();
  for (const s of activeStores) {
    const cat = s.category || 'General';
    if (!byCat.has(cat)) {
      byCat.set(cat, { category: cat, stores: 0, deals: 0, pctSum: 0, pctCount: 0, maxDiscount: 0, topBrands: [] });
    }
    const entry = byCat.get(cat);
    entry.stores++;
    entry.deals += s.activeDealsCount;
    if (s.maxDiscount > entry.maxDiscount) entry.maxDiscount = s.maxDiscount;
    if (s.avgDiscount > 0) {
      entry.pctSum += s.avgDiscount;
      entry.pctCount++;
    }
    entry.topBrands.push({ slug: s.slug, name: s.name, maxDiscount: s.maxDiscount, activeDeals: s.activeDealsCount });
  }
  return Array.from(byCat.values())
    .map((c) => ({
      category: c.category,
      stores: c.stores,
      deals: c.deals,
      avgDiscount: c.pctCount > 0 ? Math.round((c.pctSum / c.pctCount) * 10) / 10 : 0,
      maxDiscount: c.maxDiscount,
      topBrands: c.topBrands.sort((a, b) => b.maxDiscount - a.maxDiscount || b.activeDeals - a.activeDeals).slice(0, 3),
    }))
    .sort((a, b) => b.deals - a.deals);
}

/**
 * Builds a strict factual snapshot for the given post type.
 * @param {{ type: string, category?: string, topic?: string, stores?: string[] }} opts
 */
export function buildFactSheet(opts = {}) {
  const type = String(opts.type || 'daily').toLowerCase();
  const catalog = loadLiveCatalog();
  const now = new Date();
  const nowMs = now.getTime();
  const dateStr = now.toISOString().slice(0, 10);
  const stats = summarizeDeals(catalog.activeCoupons);

  const base = {
    type,
    generatedAt: now.toISOString(),
    dateStamp: dateStr,
    metrics: {
      activeStores: catalog.totalActiveStores,
      activeDeals: catalog.totalActiveDeals,
      maxDiscount: stats.maxDiscount,
      avgDiscount: stats.avgDiscount,
    },
  };

  if (type === 'daily') {
    const scoredDeals = catalog.activeCoupons
      .map((c) => {
        const pct = parseDiscountPercent(c.discountBadge) || parseDiscountPercent(c.title);
        const expMs = c.expiryDate ? Date.parse(c.expiryDate) : NaN;
        const daysLeft = !Number.isNaN(expMs) ? Math.max(0, Math.ceil((expMs - nowMs) / 86400000)) : null;
        return {
          storeSlug: c.storeSlug,
          storeName: c.storeName,
          category: c.storeCategory || 'General',
          discountBadge: c.discountBadge,
          discountPct: pct,
          title: c.title,
          code: c.code || '',
          isVerified: Boolean(c.isVerified),
          isExclusive: Boolean(c.isExclusive),
          expiryDate: c.expiryDate || '',
          daysLeft,
        };
      })
      .sort((a, b) => b.discountPct - a.discountPct || (b.isExclusive ? 1 : 0) - (a.isExclusive ? 1 : 0));

    // Pick diverse top deals (1 per store)
    const seen = new Set();
    const topDrops = [];
    for (const d of scoredDeals) {
      if (seen.has(d.storeSlug)) continue;
      seen.add(d.storeSlug);
      topDrops.push(d);
      if (topDrops.length >= 12) break;
    }

    const expiringSoon = scoredDeals
      .filter((d) => d.daysLeft !== null && d.daysLeft >= 0 && d.daysLeft <= 14 && d.discountPct >= 10)
      .slice(0, 6);

    return {
      ...base,
      periodStart: dateStr,
      periodEnd: dateStr,
      topDrops,
      expiringSoon,
      featuredStores: topDrops.slice(0, 6).map((d) => ({ slug: d.storeSlug, name: d.storeName, maxDiscount: d.discountPct })),
    };
  }

  if (type === 'weekly') {
    const start = new Date(nowMs - 7 * 86400000).toISOString().slice(0, 10);
    const categories = buildCategoryBreakdown(catalog.activeStores);
    const topDeals = [];
    const seenStores = new Set();
    const sortedStores = catalog.activeStores
      .slice()
      .sort((a, b) => b.maxDiscount - a.maxDiscount || b.activeDealsCount - a.activeDealsCount);
    for (const s of sortedStores) {
      if (seenStores.has(s.slug) || !s.topDeals[0]) continue;
      seenStores.add(s.slug);
      topDeals.push({
        storeSlug: s.slug,
        storeName: s.name,
        category: s.category,
        activeDealsCount: s.activeDealsCount,
        ...s.topDeals[0],
      });
      if (topDeals.length >= 15) break;
    }
    return {
      ...base,
      periodStart: start,
      periodEnd: dateStr,
      topDeals,
      categories: categories.slice(0, 8),
      featuredStores: topDeals.slice(0, 6).map((d) => ({ slug: d.storeSlug, name: d.storeName, maxDiscount: d.discountPct })),
    };
  }

  if (type === 'monthly') {
    const monthStart = `${dateStr.slice(0, 7)}-01`;
    const categories = buildCategoryBreakdown(catalog.activeStores);
    const generousBrands = catalog.activeStores
      .slice()
      .filter((s) => s.maxDiscount > 0)
      .sort((a, b) => b.avgDiscount - a.avgDiscount || b.maxDiscount - a.maxDiscount)
      .slice(0, 10)
      .map((s) => ({
        slug: s.slug,
        name: s.name,
        category: s.category,
        avgDiscount: s.avgDiscount,
        maxDiscount: s.maxDiscount,
        activeDealsCount: s.activeDealsCount,
      }));
    return {
      ...base,
      periodStart: monthStart,
      periodEnd: dateStr,
      categories: categories.slice(0, 12),
      generousBrands,
      featuredStores: generousBrands.slice(0, 6).map((b) => ({ slug: b.slug, name: b.name, maxDiscount: b.maxDiscount })),
    };
  }

  // guide / comparison
  const requestedStores = Array.isArray(opts.stores)
    ? opts.stores.map((s) => s.toLowerCase().trim()).filter(Boolean)
    : [];
  const catQuery = String(opts.category || '').toLowerCase().trim();
  const topicQuery = String(opts.topic || '').toLowerCase().trim();

  let matchedStores = catalog.activeStores.slice();
  if (requestedStores.length > 0) {
    matchedStores = matchedStores.filter((s) => requestedStores.includes(s.slug.toLowerCase()));
  } else if (catQuery) {
    matchedStores = matchedStores.filter((s) => s.category.toLowerCase().includes(catQuery));
  } else if (topicQuery) {
    const tokens = topicQuery.split(/\s+/).filter((t) => t.length >= 3);
    const filtered = matchedStores.filter((s) => {
      const hay = `${s.name} ${s.slug} ${s.category}`.toLowerCase();
      return tokens.some((t) => hay.includes(t));
    });
    if (filtered.length >= 2) matchedStores = filtered;
  }

  matchedStores.sort((a, b) => b.maxDiscount - a.maxDiscount || b.activeDealsCount - a.activeDealsCount);
  const selected = matchedStores.slice(0, 8);
  const selStats = summarizeDeals(
    selected.flatMap((s) => catalog.couponsByStore.get(s.slug) || [])
  );

  return {
    ...base,
    topic: opts.topic || '',
    requestedCategory: opts.category || '',
    metrics: {
      activeStores: selected.length,
      activeDeals: selected.reduce((acc, s) => acc + s.activeDealsCount, 0),
      maxDiscount: selStats.maxDiscount,
      avgDiscount: selStats.avgDiscount,
    },
    stores: selected,
    featuredStores: selected.slice(0, 5).map((s) => ({ slug: s.slug, name: s.name, maxDiscount: s.maxDiscount })),
  };
}

