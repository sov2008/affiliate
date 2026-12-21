import fs from 'node:fs';
import path from 'node:path';
import Database from 'better-sqlite3';

export interface IndexableStoreCandidate {
  slug: string;
  originalSlug?: string;
  canonicalBrand?: string;
  name: string;
  category?: string;
  shortDesc?: string;
  bestDiscount?: string;
  dealsCount?: number;
}

export interface DealLike {
  code?: string | null;
  title?: string | null;
  badge?: string | null;
  discountBadge?: string | null;
  description?: string | null;
  isVerified?: boolean | null;
}

export interface RelatedStoreResult<T extends IndexableStoreCandidate = IndexableStoreCandidate> {
  store: T;
  dealsCount: number;
  codeCount: number;
  verifiedCount: number;
  bestDiscount: string;
}

export interface StoreBlogLink {
  slug: string;
  title: string;
  postType: string;
  categorySlug: string;
  publishedDate: string;
}

export interface CommercialFaqItem {
  question: string;
  answer: string;
}

export interface FeaturedStoreLink {
  slug: string;
  name: string;
  activeDealsCount: number;
  codeCount: number;
  category: string;
}

const PLACEHOLDER_TOKENS = new Set([
  '',
  'NO CODE',
  'NO CODE NEEDED',
  'NO CODE REQUIRED',
  'NOT REQUIRED',
  'NONE',
  'N/A',
  'NA',
  'AUTO',
  'AUTOMATIC',
  'AUTOMATICALLY APPLIED',
  'DEAL',
  'ACTIVATE',
  'ACTIVATE DEAL',
  'DIRECT DEAL',
  'OFFER',
  'PROMO',
]);

export function hasRealPromoCode(code?: string | null): boolean {
  if (typeof code !== 'string') return false;
  const normalized = code.trim().toUpperCase().replace(/[_\s]+/g, ' ');
  if (!normalized || PLACEHOLDER_TOKENS.has(normalized)) return false;
  if (normalized.includes('ACTIVATE') || normalized.includes('DEAL') || normalized.includes('REQUIRE')) {
    return false;
  }
  return true;
}

export function isCandidateIndexable(
  store: { slug?: string | null },
  activeDeals: readonly DealLike[],
  isCodeFn: (code?: string | null) => boolean = hasRealPromoCode
): boolean {
  const slug = String(store?.slug || '').trim();
  if (!slug) return false;
  return activeDeals.length >= 2 || activeDeals.some((d) => isCodeFn(d.code));
}

function normalizeCategory(raw?: string): string {
  return String(raw || '')
    .trim()
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-');
}

export function extractBestOfferHighlight(activeDeals: readonly DealLike[]): string {
  if (!activeDeals || activeDeals.length === 0) return 'Partner Offer';

  let bestPct = 0;
  let bestDollar = 0;
  let specialBadge = '';

  for (const deal of activeDeals) {
    const badgeText = String(deal.discountBadge || deal.badge || '').trim();
    const titleText = String(deal.title || '').trim();
    const pctMatch = badgeText.match(/(\d{1,2})%/) || titleText.match(/(\d{1,2})%\s*(?:off|discount|save)/i);
    if (pctMatch) {
      const val = parseInt(pctMatch[1], 10);
      if (val > 0 && val <= 95 && val > bestPct) {
        bestPct = val;
      }
      continue;
    }
    const dollarMatch = badgeText.match(/\$(\d{1,4})/) || titleText.match(/(?:save|get)\s*\$(\d{1,4})\s*off/i);
    if (dollarMatch) {
      const val = parseInt(dollarMatch[1], 10);
      if (val > 0 && val > bestDollar) {
        bestDollar = val;
      }
      continue;
    }
    if (!specialBadge && badgeText && !/^(partner offer|special deal|vip rate)$/i.test(badgeText)) {
      specialBadge = badgeText;
    }
  }

  if (bestPct > 0) return `Up to ${bestPct}% OFF`;
  if (bestDollar > 0) return `Up to $${bestDollar} OFF`;
  if (specialBadge) return specialBadge;

  const firstBadge = String(activeDeals[0].discountBadge || activeDeals[0].badge || '').trim();
  if (firstBadge) return firstBadge;
  const firstTitle = String(activeDeals[0].title || '').trim();
  return firstTitle ? firstTitle.slice(0, 60) : 'Partner Offer';
}

export function selectRelatedIndexableStores<T extends IndexableStoreCandidate>(
  currentStore: Pick<IndexableStoreCandidate, 'slug' | 'category'>,
  allStores: readonly T[],
  dealsByStore: Map<string, readonly DealLike[]>,
  options: {
    limit?: number;
    isCodeFn?: (code?: string | null) => boolean;
  } = {}
): RelatedStoreResult<T>[] {
  const limit = Math.max(1, options.limit ?? 6);
  const isCodeFn = options.isCodeFn ?? hasRealPromoCode;
  const currentSlug = String(currentStore.slug || '').trim().toLowerCase();
  const currentCat = normalizeCategory(currentStore.category);

  const canonicalSeen = new Set<string>();
  const indexableEntries: RelatedStoreResult<T>[] = [];

  for (const s of allStores) {
    const slug = String(s.slug || '').trim().toLowerCase();
    if (!slug || slug === currentSlug || canonicalSeen.has(slug)) continue;
    canonicalSeen.add(slug);

    const deals = dealsByStore.get(s.slug) || dealsByStore.get(slug) || [];
    if (!isCandidateIndexable(s, deals, isCodeFn)) continue;

    const codeCount = deals.filter((d) => isCodeFn(d.code)).length;
    const verifiedCount = deals.filter((d) => d.isVerified !== false).length;
    indexableEntries.push({
      store: s,
      dealsCount: deals.length,
      codeCount,
      verifiedCount,
      bestDiscount: extractBestOfferHighlight(deals),
    });
  }

  const byVerifiedThenCount = (a: RelatedStoreResult<T>, b: RelatedStoreResult<T>) => {
    if (b.verifiedCount !== a.verifiedCount) return b.verifiedCount - a.verifiedCount;
    if (b.dealsCount !== a.dealsCount) return b.dealsCount - a.dealsCount;
    if (b.codeCount !== a.codeCount) return b.codeCount - a.codeCount;
    return a.store.slug.localeCompare(b.store.slug);
  };

  // Priority 1: same category + has real promo code(s)
  const p1 = indexableEntries
    .filter((e) => currentCat && normalizeCategory(e.store.category) === currentCat && e.codeCount > 0)
    .sort(byVerifiedThenCount);

  // Priority 2: same category + indexable (>= 2 offers)
  const p2 = indexableEntries
    .filter((e) => currentCat && normalizeCategory(e.store.category) === currentCat && e.codeCount === 0 && e.dealsCount >= 2)
    .sort(byVerifiedThenCount);

  // Priority 3: fallback across catalog if category has fewer than `limit` indexable peers
  const chosen = new Set<string>();
  const result: RelatedStoreResult<T>[] = [];

  const pushUnique = (list: RelatedStoreResult<T>[]) => {
    for (const item of list) {
      if (result.length >= limit) break;
      const slug = item.store.slug.toLowerCase();
      if (chosen.has(slug)) continue;
      chosen.add(slug);
      result.push(item);
    }
  };

  pushUnique(p1);
  pushUnique(p2);

  if (result.length < limit) {
    const p3Codes = indexableEntries
      .filter((e) => e.codeCount > 0)
      .sort((a, b) => {
        if (b.codeCount !== a.codeCount) return b.codeCount - a.codeCount;
        return byVerifiedThenCount(a, b);
      });
    pushUnique(p3Codes);
  }

  if (result.length < limit) {
    const p3Any = [...indexableEntries].sort(byVerifiedThenCount);
    pushUnique(p3Any);
  }

  return result;
}

export function buildStoreSeoMeta(params: {
  brand: string;
  activeDeals: readonly DealLike[];
  now?: Date;
  isCodeFn?: (code?: string | null) => boolean;
}): { title: string; description: string } {
  const brand = String(params.brand || '').trim() || 'Store';
  const deals = params.activeDeals || [];
  const isCodeFn = params.isCodeFn ?? hasRealPromoCode;
  const now = params.now ?? new Date();
  const monthShort = now.toLocaleString('en-US', { month: 'short' });
  const monthLong = now.toLocaleString('en-US', { month: 'long' });
  const year = now.getFullYear();

  const totalDeals = deals.length;
  const codeCount = deals.filter((d) => isCodeFn(d.code)).length;
  const autoDealCount = Math.max(0, totalDeals - codeCount);

  if (totalDeals === 0) {
    return {
      title: `${brand} Offers | PromoRadar`,
      description: `There are no active offers listed for ${brand} right now. Browse other current merchant offers on PromoRadar.`,
    };
  }

  const titleCandidates =
    codeCount > 0
      ? [
          `${brand} Promo Codes (${codeCount} ${codeCount === 1 ? 'Code' : 'Codes'}) – ${monthShort} ${year} | PromoRadar`,
          `${brand} Promo Codes (${codeCount}) – ${year} | PromoRadar`,
          `${brand} Promo Codes (${year}) | PromoRadar`,
          `${brand} Coupons | PromoRadar`,
        ]
      : [
          `${brand} Deals & Offers (${totalDeals}) – ${monthShort} ${year} | PromoRadar`,
          `${brand} Deals (${totalDeals} Active) – ${year} | PromoRadar`,
          `${brand} Deals (${year}) | PromoRadar`,
          `${brand} Offers | PromoRadar`,
        ];

  const title = titleCandidates.find((t) => t.length <= 68) || titleCandidates[titleCandidates.length - 1];

  let descBody = '';
  if (codeCount > 0 && autoDealCount > 0) {
    descBody = `${brand} in ${monthLong} ${year}: ${codeCount} verified promo ${codeCount === 1 ? 'code' : 'codes'} and ${autoDealCount} automatic ${autoDealCount === 1 ? 'deal' : 'deals'} (${totalDeals} active offers total). Compare terms and claim directly.`;
  } else if (codeCount > 0) {
    descBody = `${brand} in ${monthLong} ${year}: ${codeCount} verified promo ${codeCount === 1 ? 'code' : 'codes'} available on PromoRadar. Review eligibility and apply at checkout.`;
  } else {
    descBody = `${brand} in ${monthLong} ${year}: ${totalDeals} verified automatic ${totalDeals === 1 ? 'deal' : 'deals'} (no promo code required). Activate partner offers directly.`;
  }

  const description = descBody.length <= 160 ? descBody : `${descBody.slice(0, 157).trimEnd()}...`;
  return { title, description };
}

export function buildStoreCommercialFaqs(params: {
  brand: string;
  activeDeals: readonly DealLike[];
  now?: Date;
  isCodeFn?: (code?: string | null) => boolean;
}): CommercialFaqItem[] {
  const brand = String(params.brand || '').trim();
  const deals = params.activeDeals || [];
  if (!brand || deals.length === 0) return [];

  const isCodeFn = params.isCodeFn ?? hasRealPromoCode;
  const now = params.now ?? new Date();
  const monthLong = now.toLocaleString('en-US', { month: 'long' });
  const year = now.getFullYear();

  const totalDeals = deals.length;
  const codeCount = deals.filter((d) => isCodeFn(d.code)).length;
  const autoDealCount = Math.max(0, totalDeals - codeCount);
  const offerWord = totalDeals === 1 ? 'offer' : 'offers';
  const bestHighlight = extractBestOfferHighlight(deals);
  const primaryOffer = deals[0];
  const primaryTitle = String(primaryOffer?.title || '').trim();

  // Q1: Real active offers & promo code count (strictly distinguishing codes vs automatic deals)
  let q1Answer: string;
  if (codeCount > 0 && autoDealCount > 0) {
    q1Answer = `PromoRadar currently lists ${totalDeals} active ${brand} ${offerWord} for ${monthLong} ${year}: ${codeCount} promo ${codeCount === 1 ? 'code' : 'codes'} to enter at checkout and ${autoDealCount} automatic verified ${autoDealCount === 1 ? 'deal' : 'deals'} that do not require a code.`;
  } else if (codeCount > 0) {
    q1Answer = `PromoRadar currently lists ${codeCount} active ${brand} promo ${codeCount === 1 ? 'code' : 'codes'} for ${monthLong} ${year}. No automatic code-free deals are currently listed alongside them.`;
  } else {
    q1Answer = `PromoRadar currently lists ${totalDeals} verified automatic ${brand} ${offerWord} for ${monthLong} ${year}. There are currently no checkout promo codes required—discounts and partner pricing apply directly through the offer link.`;
  }

  // Q2: Best currently verified offer highlight (citing actual offer text/badge only)
  const q2Answer = primaryTitle
    ? `The featured ${brand} highlight on this page is "${bestHighlight}" (${primaryTitle}). Check the individual offer card and ${brand}'s checkout page for current eligibility and terms.`
    : `The featured ${brand} highlight on this page is "${bestHighlight}". Check the individual offer card and ${brand}'s checkout page for current eligibility and terms.`;

  // Q3: How to redeem factually
  const q3Answer =
    codeCount > 0
      ? `Click "Use Coupon" or copy the listed code on PromoRadar, then open ${brand} via the partner link and paste the code into the promo field at checkout. For automatic deals, click "Claim Deal" to go straight to the offer. No PromoRadar account is required.`
      : `Click "Claim Deal" next to any active ${brand} offer on PromoRadar to visit the merchant page directly. Because these are automatic partner offers, no promo code entry or PromoRadar account is required.`;

  // Q4: How PromoRadar verifies links & deals
  const q4Answer = `PromoRadar syncs ${brand} offers from official merchant and partner network feeds and runs automated daily link-health audits to confirm destination pages resolve cleanly without dead links or expired listings.`;

  return [
    {
      question: `How many active ${brand} promo codes and deals are available right now?`,
      answer: q1Answer,
    },
    {
      question: `What is the best currently listed offer at ${brand}?`,
      answer: q2Answer,
    },
    {
      question: `How do I redeem a ${brand} offer through PromoRadar?`,
      answer: q3Answer,
    },
    {
      question: `How does PromoRadar verify ${brand} deals and links?`,
      answer: q4Answer,
    },
  ];
}

export function buildFaqPageSchema(faqs: readonly CommercialFaqItem[]) {
  if (!faqs || faqs.length === 0) return null;
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };
}

interface CachedBlogRow {
  slug: string;
  title: string;
  postType: string;
  categorySlug: string;
  publishedDate: string;
  contentMd: string;
  storeSlugs: string[];
}

interface BlogCacheEntry {
  dbPath: string;
  loadedAt: number;
  posts: CachedBlogRow[];
}

const BLOG_CACHE_TTL_MS = 60_000;
let blogCache: BlogCacheEntry | null = null;

function resolveRepoRootForBlog(): string {
  const candidates = [
    process.env.PROMORADAR_ROOT,
    process.cwd(),
    path.resolve(process.cwd(), '..'),
    path.resolve(process.cwd(), '../..'),
    '/var/www/affiliate',
  ].filter(Boolean) as string[];

  for (const dir of candidates) {
    if (fs.existsSync(path.join(dir, 'core/data'))) {
      return dir;
    }
  }
  return path.resolve(process.cwd(), '..');
}

function resolveDefaultBlogDbPath(): string {
  if (process.env.BLOG_DB_PATH && process.env.BLOG_DB_PATH.trim()) {
    return path.resolve(process.env.BLOG_DB_PATH.trim());
  }
  return path.join(resolveRepoRootForBlog(), 'core/data/blog.sqlite');
}

function loadPublishedBlogPostsCached(dbPath: string, nowMs: number): CachedBlogRow[] {
  if (blogCache && blogCache.dbPath === dbPath && nowMs - blogCache.loadedAt < BLOG_CACHE_TTL_MS) {
    return blogCache.posts;
  }

  if (!fs.existsSync(dbPath)) {
    blogCache = { dbPath, loadedAt: nowMs, posts: [] };
    return [];
  }

  let db: Database.Database | null = null;
  try {
    db = new Database(dbPath, { readonly: true, fileMustExist: true });
    const rows = db
      .prepare(
        `SELECT id, slug, title, post_type, category_slug, content_md,
                COALESCE(verified_at, published_at, updated_at, '') AS pub_date
         FROM blog_posts
         WHERE status = 'published'
         ORDER BY COALESCE(published_at, updated_at) DESC, id DESC`
      )
      .all() as Array<{
      id: number;
      slug: string;
      title: string;
      post_type: string;
      category_slug: string;
      content_md: string;
      pub_date: string;
    }>;

    const storeRows = db
      .prepare('SELECT post_id, store_slug FROM blog_post_stores ORDER BY sort_order ASC, store_slug ASC')
      .all() as Array<{ post_id: number; store_slug: string }>;

    const storesByPostId = new Map<number, string[]>();
    for (const r of storeRows) {
      const list = storesByPostId.get(r.post_id);
      const slug = String(r.store_slug || '').trim().toLowerCase();
      if (!slug) continue;
      if (list) list.push(slug);
      else storesByPostId.set(r.post_id, [slug]);
    }

    const posts: CachedBlogRow[] = rows.map((r) => ({
      slug: r.slug,
      title: r.title,
      postType: r.post_type || 'guide',
      categorySlug: String(r.category_slug || '').toLowerCase(),
      publishedDate: String(r.pub_date || '').slice(0, 10),
      contentMd: String(r.content_md || ''),
      storeSlugs: storesByPostId.get(r.id) || [],
    }));

    blogCache = { dbPath, loadedAt: nowMs, posts };
    return posts;
  } catch {
    blogCache = { dbPath, loadedAt: nowMs, posts: [] };
    return [];
  } finally {
    try {
      db?.close();
    } catch {
      // ignore close errors
    }
  }
}

export function resetBlogLinkCacheForTests(): void {
  blogCache = null;
}

const STORE_CATEGORY_TO_BLOG_CATS: Array<[RegExp, string[]]> = [
  [/vpn|privacy|security/, ['vpn-and-security']],
  [/travel|esim|tour|flight|hotel|cruise/, ['travel-and-esim']],
  [/hosting|domain|cloud|vps/, ['hosting-and-tech']],
  [/gaming|software|media|tech|electronics|gadget/, ['gaming-and-software', 'hosting-and-tech']],
  [/fashion|apparel|shoe|clothing|eyewear/, ['fashion-and-apparel']],
  [/beauty|fragrance|cosmetic|health|optical/, ['beauty-and-health']],
  [/home|living|furniture|garden/, ['home-and-garden']],
];

function matchBlogCategories(storeCategory?: string): string[] {
  const norm = String(storeCategory || '').toLowerCase();
  if (!norm) return [];
  const matches = new Set<string>();
  for (const [re, cats] of STORE_CATEGORY_TO_BLOG_CATS) {
    if (re.test(norm)) {
      for (const c of cats) matches.add(c);
    }
  }
  return Array.from(matches);
}

export function getRelatedBlogPostsForStore(options: {
  storeSlug: string;
  storeCategory?: string;
  isIndexable?: boolean;
  limit?: number;
  dbPath?: string;
  nowMs?: number;
}): StoreBlogLink[] {
  const targetSlug = String(options.storeSlug || '').trim().toLowerCase();
  if (!targetSlug) return [];
  const limit = Math.max(1, options.limit ?? 3);
  const dbPath = options.dbPath ? path.resolve(options.dbPath) : resolveDefaultBlogDbPath();
  const nowMs = options.nowMs ?? Date.now();

  const posts = loadPublishedBlogPostsCached(dbPath, nowMs);
  if (posts.length === 0) return [];

  const chosen = new Set<string>();
  const results: StoreBlogLink[] = [];

  const pushPost = (p: CachedBlogRow) => {
    if (results.length >= limit || chosen.has(p.slug)) return;
    chosen.add(p.slug);
    results.push({
      slug: p.slug,
      title: p.title,
      postType: p.postType,
      categorySlug: p.categorySlug,
      publishedDate: p.publishedDate,
    });
  };

  // Priority 1: explicit slug reference in blog_post_stores, deal_widget token, or /stores/<slug>/ link
  const escapedSlug = targetSlug.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const widgetRe = new RegExp(`\\{\\{\\s*deal_widget\\s*:\\s*${escapedSlug}\\s*\\}\\}`, 'i');
  const storeLinkRe = new RegExp(`/stores/${escapedSlug}(?:/|\\b)`, 'i');

  for (const p of posts) {
    if (p.storeSlugs.includes(targetSlug) || widgetRe.test(p.contentMd) || storeLinkRe.test(p.contentMd)) {
      pushPost(p);
    }
  }

  // Priority 2: matching category
  if (results.length < limit) {
    const blogCats = matchBlogCategories(options.storeCategory);
    if (blogCats.length > 0) {
      for (const p of posts) {
        if (blogCats.includes(p.categorySlug)) {
          pushPost(p);
        }
      }
    }
  }

  // Priority 3: latest published daily/weekly roundup (only on indexable stores)
  if (results.length < limit && options.isIndexable) {
    for (const p of posts) {
      if (p.postType === 'daily' || p.postType === 'weekly' || /daily-radar|weekly-deals/i.test(p.slug)) {
        pushPost(p);
      }
    }
  }

  return results;
}

export function extractFeaturedCanonicalStores<T extends IndexableStoreCandidate>(params: {
  contentMd: string;
  storeSlugs?: readonly string[];
  allCleanStores: readonly T[];
  dealsByStore: Map<string, readonly DealLike[]>;
  limit?: number;
  isCodeFn?: (code?: string | null) => boolean;
}): FeaturedStoreLink[] {
  const limit = Math.max(1, params.limit ?? 8);
  const isCodeFn = params.isCodeFn ?? hasRealPromoCode;
  const contentMd = String(params.contentMd || '');

  const canonicalByAlias = new Map<string, T>();
  for (const s of params.allCleanStores) {
    const canon = String(s.slug || '').trim().toLowerCase();
    if (!canon) continue;
    if (!canonicalByAlias.has(canon)) canonicalByAlias.set(canon, s);
    const orig = String(s.originalSlug || '').trim().toLowerCase();
    if (orig && !canonicalByAlias.has(orig)) canonicalByAlias.set(orig, s);
  }

  const orderedCandidates: string[] = [];
  const pushAlias = (raw?: string) => {
    const slug = String(raw || '').trim().toLowerCase();
    if (slug) orderedCandidates.push(slug);
  };

  // 1. Explicit {{deal_widget:<slug>}} tokens
  const widgetRe = /\{\{\s*deal_widget\s*:\s*([a-zA-Z0-9_-]+)\s*\}\}/g;
  let m: RegExpExecArray | null;
  while ((m = widgetRe.exec(contentMd)) !== null) {
    pushAlias(m[1]);
  }

  // 2. Post metadata storeSlugs
  for (const s of params.storeSlugs || []) {
    pushAlias(s);
  }

  // 3. Explicit /stores/<slug>/ links in article markdown
  const linkRe = /\/stores\/([a-zA-Z0-9_-]+)(?:\/|\b)/g;
  while ((m = linkRe.exec(contentMd)) !== null) {
    pushAlias(m[1]);
  }

  const seenCanonical = new Set<string>();
  const results: FeaturedStoreLink[] = [];

  for (const alias of orderedCandidates) {
    if (results.length >= limit) break;
    const store = canonicalByAlias.get(alias);
    if (!store) continue;
    const canonSlug = store.slug.toLowerCase();
    if (seenCanonical.has(canonSlug)) continue;
    const deals = params.dealsByStore.get(store.slug) || params.dealsByStore.get(canonSlug) || [];
    if (!isCandidateIndexable(store, deals, isCodeFn)) continue;

    seenCanonical.add(canonSlug);
    results.push({
      slug: store.slug,
      name: store.canonicalBrand || store.name,
      activeDealsCount: deals.length,
      codeCount: deals.filter((d) => isCodeFn(d.code)).length,
      category: store.category || '',
    });
  }

  return results;
}

export interface RankedCategoryStores<T extends IndexableStoreCandidate = IndexableStoreCandidate> {
  featuredIndexableStores: RelatedStoreResult<T>[];
  thinStores: T[];
  indexableStoreCount: number;
  totalStoreCount: number;
}

export function rankCategoryStores<T extends IndexableStoreCandidate>(
  categoryStores: readonly T[],
  dealsByStore: Map<string, readonly DealLike[]>,
  options: {
    isCodeFn?: (code?: string | null) => boolean;
  } = {}
): RankedCategoryStores<T> {
  const isCodeFn = options.isCodeFn ?? hasRealPromoCode;
  const seen = new Set<string>();
  const featuredIndexableStores: RelatedStoreResult<T>[] = [];
  const thinStores: T[] = [];

  for (const s of categoryStores || []) {
    const slug = String(s?.slug || '').trim().toLowerCase();
    if (!slug || seen.has(slug)) continue;
    seen.add(slug);

    const deals = dealsByStore.get(s.slug) || dealsByStore.get(slug) || [];
    if (isCandidateIndexable(s, deals, isCodeFn)) {
      featuredIndexableStores.push({
        store: s,
        dealsCount: deals.length,
        codeCount: deals.filter((d) => isCodeFn(d.code)).length,
        verifiedCount: deals.filter((d) => d.isVerified !== false).length,
        bestDiscount: extractBestOfferHighlight(deals),
      });
    } else {
      thinStores.push(s);
    }
  }

  featuredIndexableStores.sort((a, b) => {
    const aHasCode = a.codeCount > 0 ? 1 : 0;
    const bHasCode = b.codeCount > 0 ? 1 : 0;
    if (bHasCode !== aHasCode) return bHasCode - aHasCode;
    if (b.verifiedCount !== a.verifiedCount) return b.verifiedCount - a.verifiedCount;
    if (b.dealsCount !== a.dealsCount) return b.dealsCount - a.dealsCount;
    if (b.codeCount !== a.codeCount) return b.codeCount - a.codeCount;
    return a.store.slug.localeCompare(b.store.slug);
  });

  return {
    featuredIndexableStores,
    thinStores,
    indexableStoreCount: featuredIndexableStores.length,
    totalStoreCount: featuredIndexableStores.length + thinStores.length,
  };
}

export function buildCategorySeoMeta(params: {
  categoryName: string;
  slug?: string;
  indexableStoreCount: number;
  totalOfferCount: number;
  realCodeCount: number;
  now?: Date;
}): { title: string; description: string } {
  const categoryName = String(params.categoryName || '').trim() || 'Deals';
  const now = params.now ?? new Date();
  const monthShort = now.toLocaleString('en-US', { month: 'short' });
  const monthLong = now.toLocaleString('en-US', { month: 'long' });
  const year = now.getFullYear();

  const storeCount = Math.max(0, Math.floor(params.indexableStoreCount || 0));
  const offerCount = Math.max(0, Math.floor(params.totalOfferCount || 0));
  const codeCount = Math.max(0, Math.floor(params.realCodeCount || 0));

  const storeWord = storeCount === 1 ? 'Store' : 'Stores';
  const offerWord = offerCount === 1 ? 'Offer' : 'Offers';
  const codeWord = codeCount === 1 ? 'Code' : 'Codes';

  const titleCandidates = [
    `${categoryName} Promo Codes (${codeCount} ${codeWord}) – ${monthShort} ${year} | PromoRadar`,
    `${categoryName} Promo Codes – ${monthShort} ${year} | PromoRadar`,
    `${categoryName} Deals (${year}) | PromoRadar`,
    `${categoryName} Deals | PromoRadar`,
  ];
  const rawTitle =
    (codeCount > 0 ? titleCandidates : titleCandidates.slice(1)).find((t) => t.length <= 68) ||
    `${categoryName} | PromoRadar`;
  const title = rawTitle.length <= 68 ? rawTitle : `${rawTitle.slice(0, 65).trimEnd()}...`;

  let descBody = '';
  if (offerCount === 0) {
    descBody = `Browse ${categoryName} on PromoRadar for ${monthLong} ${year}. No active partner offers are listed in this category right now.`;
  } else if (codeCount > 0) {
    descBody = `${categoryName} in ${monthLong} ${year}: ${offerCount} active ${offerWord.toLowerCase()} across ${storeCount} verified ${storeWord.toLowerCase()}, including ${codeCount} promo ${codeWord.toLowerCase()}. Compare terms and redeem directly.`;
  } else {
    descBody = `${categoryName} in ${monthLong} ${year}: ${offerCount} verified automatic ${offerWord.toLowerCase()} across ${storeCount} ${storeWord.toLowerCase()} (no promo code required). Activate partner deals directly.`;
  }
  const description = descBody.length <= 160 ? descBody : `${descBody.slice(0, 157).trimEnd()}...`;
  return { title, description };
}

export function buildCategoryJsonLd(params: {
  categoryName: string;
  canonicalUrl: string;
  description: string;
  featuredIndexableStores: readonly RelatedStoreResult[];
  siteOrigin?: string;
}): Array<Record<string, any>> {
  const siteOrigin = (params.siteOrigin || 'https://promoradar.store').replace(/\/+$/, '');
  const canonicalUrl = params.canonicalUrl;
  const topStores = (params.featuredIndexableStores || []).slice(0, 12);

  const itemListElements = topStores.map((entry, idx) => ({
    '@type': 'ListItem',
    position: idx + 1,
    name: entry.store.canonicalBrand || entry.store.name,
    url: `${siteOrigin}/stores/${encodeURIComponent(entry.store.slug)}/`,
  }));

  const collectionPage: Record<string, any> = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: `${params.categoryName} Promo Codes & Verified Deals`,
    description: params.description,
    url: canonicalUrl,
  };

  const itemList: Record<string, any> = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: `Featured Verified ${params.categoryName} Stores`,
    numberOfItems: itemListElements.length,
    itemListElement: itemListElements,
  };

  const breadcrumbList: Record<string, any> = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${siteOrigin}/` },
      { '@type': 'ListItem', position: 2, name: 'Categories', item: `${siteOrigin}/categories/` },
      { '@type': 'ListItem', position: 3, name: params.categoryName, item: canonicalUrl },
    ],
  };

  return topStores.length > 0 ? [collectionPage, itemList, breadcrumbList] : [collectionPage, breadcrumbList];
}

export function buildCategoryCommercialFaqs(params: {
  categoryName: string;
  indexableStoreCount: number;
  totalOfferCount: number;
  realCodeCount: number;
  featuredIndexableStores: readonly RelatedStoreResult[];
  now?: Date;
}): CommercialFaqItem[] {
  const categoryName = String(params.categoryName || '').trim();
  const storeCount = Math.max(0, Math.floor(params.indexableStoreCount || 0));
  if (!categoryName || storeCount < 2) return [];

  const now = params.now ?? new Date();
  const monthLong = now.toLocaleString('en-US', { month: 'long' });
  const year = now.getFullYear();

  const offerCount = Math.max(0, Math.floor(params.totalOfferCount || 0));
  const codeCount = Math.max(0, Math.floor(params.realCodeCount || 0));
  const autoCount = Math.max(0, offerCount - codeCount);

  const brandWord = storeCount === 1 ? 'brand' : 'brands';
  const offerWord = offerCount === 1 ? 'offer' : 'offers';
  const codeWord = codeCount === 1 ? 'promo code' : 'promo codes';
  const autoWord = autoCount === 1 ? 'automatic deal' : 'automatic deals';

  const q1Answer =
    codeCount > 0
      ? `For ${monthLong} ${year}, PromoRadar lists ${offerCount} active ${offerWord} across ${storeCount} verified ${categoryName} ${brandWord}: ${codeCount} ${codeWord} to enter at checkout and ${autoCount} ${autoWord} that apply directly.`
      : `For ${monthLong} ${year}, PromoRadar lists ${offerCount} verified ${offerWord} across ${storeCount} ${categoryName} ${brandWord}. All currently listed offers apply automatically through the partner link without requiring a checkout code.`;

  const topNames = (params.featuredIndexableStores || [])
    .slice(0, 5)
    .map((entry) => entry.store.canonicalBrand || entry.store.name)
    .filter(Boolean);
  const q2Answer =
    topNames.length > 0
      ? `Featured verified ${categoryName} merchants currently active on PromoRadar include ${topNames.join(', ')}. Each brand page lists live offers, terms, and direct partner links.`
      : `Browse the store links on this page to compare currently active ${categoryName} merchants and their verified offer terms.`;

  const q3Answer = `PromoRadar syncs ${categoryName} offers from official merchant and partner network feeds and runs automated daily link-health audits to confirm destination pages resolve cleanly without dead links or expired listings.`;

  return [
    {
      question: `How many verified ${categoryName} brands and promo codes are active right now?`,
      answer: q1Answer,
    },
    {
      question: `Which ${categoryName} brands are currently featured on PromoRadar?`,
      answer: q2Answer,
    },
    {
      question: `How does PromoRadar verify ${categoryName} deals and links?`,
      answer: q3Answer,
    },
  ];
}

export function getRelatedBlogPostsForCategory(options: {
  categorySlug: string;
  categoryName?: string;
  storeSlugs?: readonly string[];
  limit?: number;
  dbPath?: string;
  nowMs?: number;
}): StoreBlogLink[] {
  const limit = Math.max(1, options.limit ?? 3);
  const dbPath = options.dbPath ? path.resolve(options.dbPath) : resolveDefaultBlogDbPath();
  const nowMs = options.nowMs ?? Date.now();

  const posts = loadPublishedBlogPostsCached(dbPath, nowMs);
  if (posts.length === 0) return [];

  const chosen = new Set<string>();
  const results: StoreBlogLink[] = [];

  const pushPost = (p: CachedBlogRow) => {
    if (results.length >= limit || chosen.has(p.slug)) return;
    chosen.add(p.slug);
    results.push({
      slug: p.slug,
      title: p.title,
      postType: p.postType,
      categorySlug: p.categorySlug,
      publishedDate: p.publishedDate,
    });
  };

  // Priority 1: matching blog category
  const blogCats = matchBlogCategories(`${options.categorySlug || ''} ${options.categoryName || ''}`);
  if (blogCats.length > 0) {
    for (const p of posts) {
      if (blogCats.includes(p.categorySlug)) {
        pushPost(p);
      }
    }
  }

  // Priority 2: explicit mention of any featured store in this category
  const normalizedStoreSlugs = Array.from(
    new Set((options.storeSlugs || []).map((s) => String(s || '').trim().toLowerCase()).filter(Boolean))
  );
  if (results.length < limit && normalizedStoreSlugs.length > 0) {
    const slugRegexes = normalizedStoreSlugs.map((slug) => {
      const escaped = slug.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      return {
        slug,
        widgetRe: new RegExp(`\\{\\{\\s*deal_widget\\s*:\\s*${escaped}\\s*\\}\\}`, 'i'),
        linkRe: new RegExp(`/stores/${escaped}(?:/|\\b)`, 'i'),
      };
    });
    for (const p of posts) {
      if (results.length >= limit) break;
      const matched = slugRegexes.some(
        ({ slug, widgetRe, linkRe }) =>
          p.storeSlugs.includes(slug) || widgetRe.test(p.contentMd) || linkRe.test(p.contentMd)
      );
      if (matched) pushPost(p);
    }
  }

  // Priority 3: latest published daily/weekly roundup
  if (results.length < limit) {
    for (const p of posts) {
      if (p.postType === 'daily' || p.postType === 'weekly' || /daily-radar|weekly-deals/i.test(p.slug)) {
        pushPost(p);
      }
    }
  }

  return results;
}

export interface RankedRegionStores<T extends IndexableStoreCandidate = IndexableStoreCandidate> {
  featuredIndexableStores: RelatedStoreResult<T>[];
  thinStores: T[];
  indexableStoreCount: number;
  totalStoreCount: number;
}

export function rankRegionStores<T extends IndexableStoreCandidate>(
  regionStores: readonly T[],
  dealsByStore: Map<string, readonly DealLike[]>,
  options: {
    isCodeFn?: (code?: string | null) => boolean;
  } = {}
): RankedRegionStores<T> {
  return rankCategoryStores(regionStores, dealsByStore, options);
}

export function buildRegionSeoMeta(params: {
  regionName: string;
  regionCode?: string;
  slug?: string;
  indexableStoreCount: number;
  totalOfferCount: number;
  realCodeCount: number;
  now?: Date;
}): { title: string; description: string } {
  const regionName = String(params.regionName || '').trim() || 'Region';
  const now = params.now ?? new Date();
  const monthShort = now.toLocaleString('en-US', { month: 'short' });
  const monthLong = now.toLocaleString('en-US', { month: 'long' });
  const year = now.getFullYear();

  const storeCount = Math.max(0, Math.floor(params.indexableStoreCount || 0));
  const offerCount = Math.max(0, Math.floor(params.totalOfferCount || 0));
  const codeCount = Math.max(0, Math.floor(params.realCodeCount || 0));

  const storeWord = storeCount === 1 ? 'Store' : 'Stores';
  const offerWord = offerCount === 1 ? 'Offer' : 'Offers';
  const codeWord = codeCount === 1 ? 'Code' : 'Codes';

  const titleCandidates =
    codeCount > 0
      ? [
          `${regionName} Promo Codes (${codeCount} ${codeWord}) – ${monthShort} ${year} | PromoRadar`,
          `${regionName} Promo Codes – ${monthShort} ${year} | PromoRadar`,
          `${regionName} Deals (${year}) | PromoRadar`,
          `${regionName} Deals | PromoRadar`,
        ]
      : [
          `${regionName} Deals (${offerCount} ${offerWord}) – ${monthShort} ${year} | PromoRadar`,
          `${regionName} Deals – ${monthShort} ${year} | PromoRadar`,
          `${regionName} Deals (${year}) | PromoRadar`,
          `${regionName} Deals | PromoRadar`,
        ];

  const rawTitle = titleCandidates.find((t) => t.length <= 68) || `${regionName} | PromoRadar`;
  const title = rawTitle.length <= 68 ? rawTitle : `${rawTitle.slice(0, 65).trimEnd()}...`;

  let descBody = '';
  if (offerCount === 0) {
    descBody = `Browse ${regionName} on PromoRadar for ${monthLong} ${year}. No active partner offers are currently listed for this region.`;
  } else if (codeCount > 0) {
    descBody = `${regionName} in ${monthLong} ${year}: ${offerCount} active ${offerWord.toLowerCase()} across ${storeCount} verified ${storeWord.toLowerCase()}, including ${codeCount} promo ${codeWord.toLowerCase()}. Compare terms and redeem directly.`;
  } else {
    descBody = `${regionName} in ${monthLong} ${year}: ${offerCount} verified automatic ${offerWord.toLowerCase()} across ${storeCount} ${storeWord.toLowerCase()} (no promo code required). Activate partner deals directly.`;
  }
  const description = descBody.length <= 160 ? descBody : `${descBody.slice(0, 157).trimEnd()}...`;
  return { title, description };
}

export function buildRegionJsonLd(params: {
  regionName: string;
  canonicalUrl: string;
  description: string;
  featuredIndexableStores: readonly RelatedStoreResult[];
  siteOrigin?: string;
}): Array<Record<string, any>> {
  const siteOrigin = (params.siteOrigin || 'https://promoradar.store').replace(/\/+$/, '');
  const canonicalUrl = params.canonicalUrl;
  const topStores = (params.featuredIndexableStores || []).slice(0, 12);

  const itemListElements = topStores.map((entry, idx) => ({
    '@type': 'ListItem',
    position: idx + 1,
    name: entry.store.canonicalBrand || entry.store.name,
    url: `${siteOrigin}/stores/${encodeURIComponent(entry.store.slug)}/`,
  }));

  const collectionPage: Record<string, any> = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: `${params.regionName} Promo Codes & Verified Deals`,
    description: params.description,
    url: canonicalUrl,
  };

  const itemList: Record<string, any> = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: `Featured Verified Stores in ${params.regionName}`,
    numberOfItems: itemListElements.length,
    itemListElement: itemListElements,
  };

  const breadcrumbList: Record<string, any> = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${siteOrigin}/` },
      { '@type': 'ListItem', position: 2, name: params.regionName, item: canonicalUrl },
    ],
  };

  return topStores.length > 0 ? [collectionPage, itemList, breadcrumbList] : [collectionPage, breadcrumbList];
}

export function buildRegionCommercialFaqs(params: {
  regionName: string;
  indexableStoreCount: number;
  totalOfferCount: number;
  realCodeCount: number;
  featuredIndexableStores: readonly RelatedStoreResult[];
  now?: Date;
}): CommercialFaqItem[] {
  const regionName = String(params.regionName || '').trim();
  const storeCount = Math.max(0, Math.floor(params.indexableStoreCount || 0));
  if (!regionName || storeCount < 2) return [];

  const now = params.now ?? new Date();
  const monthLong = now.toLocaleString('en-US', { month: 'long' });
  const year = now.getFullYear();

  const offerCount = Math.max(0, Math.floor(params.totalOfferCount || 0));
  const codeCount = Math.max(0, Math.floor(params.realCodeCount || 0));
  const autoCount = Math.max(0, offerCount - codeCount);

  const brandWord = storeCount === 1 ? 'brand' : 'brands';
  const offerWord = offerCount === 1 ? 'offer' : 'offers';
  const codeWord = codeCount === 1 ? 'promo code' : 'promo codes';
  const autoWord = autoCount === 1 ? 'automatic deal' : 'automatic deals';

  const q1Answer =
    codeCount > 0
      ? `For ${monthLong} ${year}, PromoRadar lists ${offerCount} active ${offerWord} across ${storeCount} verified ${brandWord} serving ${regionName}: ${codeCount} ${codeWord} to enter at checkout and ${autoCount} ${autoWord} that apply directly.`
      : `For ${monthLong} ${year}, PromoRadar lists ${offerCount} verified ${offerWord} across ${storeCount} ${brandWord} serving ${regionName}. All currently listed offers apply automatically through the partner link without requiring a checkout code.`;

  const topNames = (params.featuredIndexableStores || [])
    .slice(0, 5)
    .map((entry) => entry.store.canonicalBrand || entry.store.name)
    .filter(Boolean);
  const q2Answer =
    topNames.length > 0
      ? `Top active brands available in ${regionName} on PromoRadar include ${topNames.join(', ')}. Each brand page shows current offer terms and direct partner links.`
      : `Browse the verified brand links on this page to compare currently active merchants and terms for ${regionName}.`;

  const q3Answer = `PromoRadar syncs ${regionName} offers from official merchant and partner network feeds and runs automated daily link-health audits to confirm destination pages resolve cleanly without dead links or expired listings.`;

  return [
    {
      question: `How many verified brands and promo codes are active for ${regionName}?`,
      answer: q1Answer,
    },
    {
      question: `Which brands are currently active in ${regionName} on PromoRadar?`,
      answer: q2Answer,
    },
    {
      question: `How does PromoRadar verify ${regionName} deals and links?`,
      answer: q3Answer,
    },
  ];
}

export function getRelatedBlogPostsForRegion(options: {
  regionSlug: string;
  regionName?: string;
  storeSlugs?: readonly string[];
  limit?: number;
  dbPath?: string;
  nowMs?: number;
}): StoreBlogLink[] {
  const limit = Math.max(1, options.limit ?? 3);
  const dbPath = options.dbPath ? path.resolve(options.dbPath) : resolveDefaultBlogDbPath();
  const nowMs = options.nowMs ?? Date.now();

  const posts = loadPublishedBlogPostsCached(dbPath, nowMs);
  if (posts.length === 0) return [];

  const chosen = new Set<string>();
  const results: StoreBlogLink[] = [];

  const pushPost = (p: CachedBlogRow) => {
    if (results.length >= limit || chosen.has(p.slug)) return;
    chosen.add(p.slug);
    results.push({
      slug: p.slug,
      title: p.title,
      postType: p.postType,
      categorySlug: p.categorySlug,
      publishedDate: p.publishedDate,
    });
  };

  // Priority 1: explicit mention of any featured store in this region
  const normalizedStoreSlugs = Array.from(
    new Set((options.storeSlugs || []).map((s) => String(s || '').trim().toLowerCase()).filter(Boolean))
  );
  if (normalizedStoreSlugs.length > 0) {
    const slugRegexes = normalizedStoreSlugs.map((slug) => {
      const escaped = slug.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      return {
        slug,
        widgetRe: new RegExp(`\\{\\{\\s*deal_widget\\s*:\\s*${escaped}\\s*\\}\\}`, 'i'),
        linkRe: new RegExp(`/stores/${escaped}(?:/|\\b)`, 'i'),
      };
    });
    for (const p of posts) {
      if (results.length >= limit) break;
      const matched = slugRegexes.some(
        ({ slug, widgetRe, linkRe }) =>
          p.storeSlugs.includes(slug) || widgetRe.test(p.contentMd) || linkRe.test(p.contentMd)
      );
      if (matched) pushPost(p);
    }
  }

  // Priority 2: latest published daily/weekly roundups
  if (results.length < limit) {
    for (const p of posts) {
      if (p.postType === 'daily' || p.postType === 'weekly' || /daily-radar|weekly-deals/i.test(p.slug)) {
        pushPost(p);
      }
    }
  }

  // Priority 3: any latest published guide
  if (results.length < limit) {
    for (const p of posts) {
      pushPost(p);
    }
  }

  return results;
}

