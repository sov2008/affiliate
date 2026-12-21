import type { APIRoute } from 'astro';
import { STORES_DATA, COUPONS_DATA } from '../../data/couponsData';
import { resolveLocalLogo } from '../../lib/logoResolver';
import { getStoreDomain } from '../../data/storeDomains';
import {
  resolveMerchantIdentity,
  isJunkTestOffer,
  isIndexableStore,
  isOfferActive,
  getUniqueCleanStores,
} from '../../utils/dealNormalizer';

export const prerender = false;

let cachedJson: string | null = null;

function buildDirectoryJson(): string {
  if (cachedJson) return cachedJson;

  const activeCoupons = COUPONS_DATA.filter((offer) => isOfferActive(offer));
  const candidateStores = getUniqueCleanStores(STORES_DATA, activeCoupons);

  const storeCouponsMap: Record<string, typeof COUPONS_DATA> = {};
  for (const c of activeCoupons) {
    if (isJunkTestOffer(c.storeName, c.title)) continue;
    const identity = resolveMerchantIdentity(c);
    const canonKey = identity.brand.toLowerCase().replace(/[^a-z0-9]/g, '');
    if (!storeCouponsMap[canonKey]) storeCouponsMap[canonKey] = [];
    storeCouponsMap[canonKey].push(c);
  }

  const storeIsIndexable = (store: (typeof candidateStores)[number]) => {
    const canonKey = store.canonicalBrand.toLowerCase().replace(/[^a-z0-9]/g, '');
    return isIndexableStore(store, storeCouponsMap[canonKey] || []);
  };

  const getMaxDiscount = (canonKey: string): string => {
    const coupons = storeCouponsMap[canonKey] || [];
    let maxPercent = 0;
    for (const c of coupons) {
      const match = (c.discountBadge || c.badge || '').match(/(\d+)%/);
      if (match) {
        const val = parseInt(match[1], 10);
        if (val > maxPercent) maxPercent = val;
      }
    }
    if (maxPercent > 0) return `Up to ${maxPercent}% OFF`;
    return coupons[0]?.discountBadge || coupons[0]?.badge || 'Verified Deal';
  };

  const cleanStores = candidateStores
    .filter((store) => {
      const canonKey = store.canonicalBrand.toLowerCase().replace(/[^a-z0-9]/g, '');
      return (storeCouponsMap[canonKey] || []).length > 0;
    })
    .sort((a, b) => {
      const indexabilityDifference = Number(storeIsIndexable(b)) - Number(storeIsIndexable(a));
      const aKey = a.canonicalBrand.toLowerCase().replace(/[^a-z0-9]/g, '');
      const bKey = b.canonicalBrand.toLowerCase().replace(/[^a-z0-9]/g, '');
      const offerCountDifference = storeCouponsMap[bKey].length - storeCouponsMap[aKey].length;
      return indexabilityDifference || offerCountDifference || a.canonicalBrand.localeCompare(b.canonicalBrand);
    });

  const directory = cleanStores.map((store) => {
    const canonKey = store.canonicalBrand.toLowerCase().replace(/[^a-z0-9]/g, '');
    const coupons = storeCouponsMap[canonKey] || [];
    const firstLetter = store.canonicalBrand.charAt(0).toUpperCase();
    const domain = getStoreDomain(store.name) || getStoreDomain(store.slug) || store.cleanDomain || '';
    const localLogo = resolveLocalLogo(store.slug) || '';
    return {
      s: store.slug,
      n: store.canonicalBrand,
      c: store.category,
      l: /^[0-9]/.test(firstLetter) ? '#' : firstLetter,
      k: coupons.length,
      d: getMaxDiscount(canonKey),
      t: (store.shortDesc || '').slice(0, 140),
      i: storeIsIndexable(store) ? 1 : 0,
      g: localLogo || (domain ? `https://www.google.com/s2/favicons?domain=${domain}&sz=96` : ''),
    };
  });

  cachedJson = JSON.stringify(directory);
  return cachedJson;
}

export const GET: APIRoute = async () => {
  return new Response(buildDirectoryJson(), {
    status: 200,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'public, max-age=600, stale-while-revalidate=3600',
      'X-Robots-Tag': 'noindex',
    },
  });
};

