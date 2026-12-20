import { STORES_DATA, COUPONS_DATA, type Store, type Coupon } from '../data/couponsData';
import { resolveLocalLogo } from './logoResolver';

export interface LiveDealSummary {
  id: string;
  title: string;
  discountBadge: string;
  code: string;
  type: 'coupon' | 'deal';
  isVerified: boolean;
  expiryDate: string;
  affiliateUrl: string;
}

export interface LiveStoreSummary {
  slug: string;
  name: string;
  logo: string | null;
  bestDiscountBadge: string;
  activeDealsCount: number;
  topDeals: LiveDealSummary[];
}

export interface VerifiedPerk {
  slug: string;
  name: string;
  logo: string | null;
  discountBadge: string;
  activeDealsCount: number;
  note: string;
}

export interface LiveCategoryDeal {
  storeSlug: string;
  storeName: string;
  logo: string | null;
  category: string;
  dealId: string;
  title: string;
  discountBadge: string;
  code: string;
  type: 'coupon' | 'deal';
  isVerified: boolean;
  expiryDate: string;
  affiliateUrl: string;
}

export function ensureSubid(rawUrl: string, subid = 'promoradar_hub'): string {
  if (!rawUrl || typeof rawUrl !== 'string') return rawUrl;
  const trimmed = rawUrl.trim();
  if (!trimmed || trimmed.startsWith('/') || trimmed.startsWith('#')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (!parsed.searchParams.has('subid')) {
      parsed.searchParams.set('subid', subid);
    }
    return parsed.toString();
  } catch {
    return trimmed;
  }
}

function slugifyCategory(input: string): string {
  return (input || '')
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

const CATEGORY_ALIAS_TOKENS: Record<string, string[]> = {
  'vpn-and-security': ['vpn', 'privacy', 'security'],
  'travel-and-esim': ['travel', 'esim', 'tour', 'vacation', 'flight', 'hotel'],
  'hosting-and-tech': ['hosting', 'domain', 'software', 'electronics', 'gadget', 'tech'],
  'black-friday-and-holidays': ['shopping', 'deals', 'electronics', 'fashion', 'home'],
  'shopping-hacks': ['shopping', 'deals', 'e-commerce', 'wholesale'],
  'fashion-and-apparel': ['fashion', 'apparel', 'accessories', 'jewelry', 'eyewear'],
  'beauty-and-health': ['beauty', 'cosmetics', 'fragrances', 'health', 'pharmacy'],
  'home-and-garden': ['home', 'garden', 'living', 'lifestyle'],
  'gaming-and-software': ['gaming', 'entertainment', 'software', 'tools'],
};

let cachedStoresBySlug: Map<string, Store> | null = null;
let cachedCouponsByStore: Map<string, Coupon[]> | null = null;

function isCouponActive(coupon: Coupon, nowMs: number): boolean {
  if (coupon.status && coupon.status.toLowerCase() === 'expired') {
    return false;
  }
  if (coupon.isEvergreen) {
    return true;
  }
  if (!coupon.expiryDate) {
    return true;
  }
  const expMs = Date.parse(coupon.expiryDate);
  if (Number.isNaN(expMs)) {
    return true;
  }
  return expMs >= nowMs;
}

function getIndexes(): {
  storesBySlug: Map<string, Store>;
  couponsByStore: Map<string, Coupon[]>;
} {
  if (cachedStoresBySlug && cachedCouponsByStore) {
    return { storesBySlug: cachedStoresBySlug, couponsByStore: cachedCouponsByStore };
  }
  const storesBySlug = new Map<string, Store>();
  for (const store of STORES_DATA) {
    storesBySlug.set(store.slug.toLowerCase(), store);
  }
  const couponsByStore = new Map<string, Coupon[]>();
  const nowMs = Date.now();
  for (const coupon of COUPONS_DATA) {
    if (!isCouponActive(coupon, nowMs)) continue;
    const key = coupon.storeSlug.toLowerCase();
    const list = couponsByStore.get(key);
    if (list) {
      list.push(coupon);
    } else {
      couponsByStore.set(key, [coupon]);
    }
  }
  cachedStoresBySlug = storesBySlug;
  cachedCouponsByStore = couponsByStore;
  return { storesBySlug, couponsByStore };
}

function badgeScore(badge: string): number {
  const b = (badge || '').toUpperCase();
  const pct = b.match(/(\d{1,2})\s*%/);
  if (pct) return 1000 + parseInt(pct[1], 10);
  const money = b.match(/[$€£]\s*(\d+(?:\.\d+)?)/);
  if (money) return 500 + parseFloat(money[1]);
  if (b.includes('CODE')) return 300;
  if (b.includes('OFF') || b.includes('SALE') || b.includes('DEAL')) return 200;
  return 100;
}

function pickBestBadge(deals: Coupon[]): string {
  if (deals.length === 0) return 'PARTNER OFFER';
  let best = deals[0].discountBadge || 'PARTNER OFFER';
  let bestScore = badgeScore(best);
  for (let i = 1; i < deals.length; i++) {
    const candidate = deals[i].discountBadge || '';
    const s = badgeScore(candidate);
    if (s > bestScore) {
      best = candidate;
      bestScore = s;
    }
  }
  return best;
}

export function getLiveStoreCount(): number {
  return STORES_DATA.length;
}

export function getLiveStoreSummary(slug: string, topLimit = 3): LiveStoreSummary | null {
  const key = (slug || '').trim().toLowerCase();
  if (!key) return null;
  const { storesBySlug, couponsByStore } = getIndexes();
  const store = storesBySlug.get(key);
  if (!store) return null;

  const activeDeals = couponsByStore.get(key) || [];
  const sorted = [...activeDeals].sort((a, b) => {
    const vDiff = Number(Boolean(b.isVerified)) - Number(Boolean(a.isVerified));
    if (vDiff !== 0) return vDiff;
    return badgeScore(b.discountBadge) - badgeScore(a.discountBadge);
  });

  const topDeals: LiveDealSummary[] = sorted.slice(0, topLimit).map((d) => ({
    id: d.id,
    title: d.title,
    discountBadge: d.discountBadge || 'DEAL',
    code: d.code || '',
    type: d.type === 'coupon' || Boolean(d.code) ? 'coupon' : 'deal',
    isVerified: Boolean(d.isVerified),
    expiryDate: d.expiryDate || '',
    affiliateUrl: ensureSubid(d.affiliateUrl || store.primaryAffiliateUrl || store.websiteUrl),
  }));

  return {
    slug: store.slug,
    name: store.name,
    logo: resolveLocalLogo(store.slug),
    bestDiscountBadge: pickBestBadge(sorted),
    activeDealsCount: activeDeals.length,
    topDeals,
  };
}

export function resolveVerifiedPerks(storeSlugs: string[]): VerifiedPerk[] {
  const seen = new Set<string>();
  const perks: VerifiedPerk[] = [];
  for (const rawSlug of storeSlugs) {
    const key = (rawSlug || '').trim().toLowerCase();
    if (!key || seen.has(key)) continue;
    seen.add(key);
    const summary = getLiveStoreSummary(key, 1);
    if (!summary || summary.activeDealsCount === 0) continue;
    perks.push({
      slug: summary.slug,
      name: summary.name,
      logo: summary.logo,
      discountBadge: summary.bestDiscountBadge,
      activeDealsCount: summary.activeDealsCount,
      note:
        summary.activeDealsCount === 1
          ? '1 active verified offer'
          : `${summary.activeDealsCount} active verified offers`,
    });
  }
  return perks;
}

function dealMatchesCategory(store: Store | undefined, coupon: Coupon, categorySlug: string): boolean {
  const target = slugifyCategory(categorySlug);
  if (!target) return false;
  const hay = slugifyCategory(`${store?.category || ''} ${coupon.category || ''}`);
  if (hay.includes(target)) return true;
  const tokens = CATEGORY_ALIAS_TOKENS[target] || target.split('-').filter((t) => t.length >= 3 && t !== 'and');
  return tokens.some((tok) => hay.includes(tok));
}

export function getTopCategoryDeals(categorySlug: string, limit = 5): LiveCategoryDeal[] {
  const { storesBySlug, couponsByStore } = getIndexes();
  const bestByStore = new Map<string, LiveCategoryDeal & { score: number }>();

  for (const [storeKey, deals] of couponsByStore.entries()) {
    const store = storesBySlug.get(storeKey);
    if (!store) continue;
    for (const d of deals) {
      if (!dealMatchesCategory(store, d, categorySlug)) continue;
      const score = (d.isVerified ? 500 : 0) + badgeScore(d.discountBadge || '');
      const existing = bestByStore.get(storeKey);
      if (!existing || score > existing.score) {
        bestByStore.set(storeKey, {
          storeSlug: store.slug,
          storeName: store.name,
          logo: resolveLocalLogo(store.slug),
          category: store.category || d.category || '',
          dealId: d.id,
          title: d.title,
          discountBadge: d.discountBadge || 'DEAL',
          code: d.code || '',
          type: d.type === 'coupon' || Boolean(d.code) ? 'coupon' : 'deal',
          isVerified: Boolean(d.isVerified),
          expiryDate: d.expiryDate || '',
          affiliateUrl: ensureSubid(d.affiliateUrl || store.primaryAffiliateUrl || store.websiteUrl),
          score,
        });
      }
    }
  }

  return [...bestByStore.values()]
    .sort((a, b) => b.score - a.score)
    .slice(0, Math.max(1, limit))
    .map(({ score: _score, ...rest }) => rest);
}

export function getTopLiveDrops(limit = 4): LiveCategoryDeal[] {
  const { storesBySlug, couponsByStore } = getIndexes();
  const bestByStore: Array<LiveCategoryDeal & { score: number }> = [];

  for (const [storeKey, deals] of couponsByStore.entries()) {
    const store = storesBySlug.get(storeKey);
    if (!store || deals.length === 0) continue;
    let bestDeal: Coupon | null = null;
    let bestScore = -1;
    for (const d of deals) {
      const s = (d.isVerified ? 500 : 0) + badgeScore(d.discountBadge || '');
      if (s > bestScore) {
        bestScore = s;
        bestDeal = d;
      }
    }
    if (!bestDeal) continue;
    // Prefer percentage discounts for the live radar drops box
    if (!/(\d{1,2})\s*%/.test(bestDeal.discountBadge || '')) continue;
    bestByStore.push({
      storeSlug: store.slug,
      storeName: store.name,
      logo: resolveLocalLogo(store.slug),
      category: store.category || bestDeal.category || '',
      dealId: bestDeal.id,
      title: bestDeal.title,
      discountBadge: bestDeal.discountBadge || 'DEAL',
      code: bestDeal.code || '',
      type: bestDeal.type === 'coupon' || Boolean(bestDeal.code) ? 'coupon' : 'deal',
      isVerified: Boolean(bestDeal.isVerified),
      expiryDate: bestDeal.expiryDate || '',
      affiliateUrl: ensureSubid(bestDeal.affiliateUrl || store.primaryAffiliateUrl || store.websiteUrl),
      score: bestScore,
    });
  }

  return bestByStore
    .sort((a, b) => b.score - a.score)
    .slice(0, Math.max(1, limit))
    .map(({ score: _score, ...rest }) => rest);
}

