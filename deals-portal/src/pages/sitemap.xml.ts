import type { APIRoute } from 'astro';
import { BLOG_ARTICLES } from '../data/blogArticles';
import { CATEGORIES_DEF } from '../data/categories';
import { COUPONS_DATA, STORES_DATA } from '../data/couponsData';
import { doesStoreMatchRegion, REGIONS_DEF } from '../data/regions';
import { rankRegionStores } from '../lib/seoInternalLinking';
import {
  findCanonicalStoreBySlug,
  getStoreCatalogSnapshot,
  isIndexableStore,
  isRealPromoCode,
  resolveSmartCategory,
} from '../utils/dealNormalizer';
import { isLegacyRemovedSlug } from '../utils/legacySlugs';

export const prerender = false;

const SITE_ORIGIN = 'https://promoradar.store';

function isValidArticle(article: (typeof BLOG_ARTICLES)[number]): boolean {
  const validDate = (date: string) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
    const parsed = new Date(`${date}T00:00:00.000Z`);
    return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === date;
  };

  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(article.slug)
    && Boolean(article.title.trim())
    && validDate(article.publishedAt)
    && validDate(article.updatedAt);
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export const GET: APIRoute = () => {
  const { cleanStores, activeDealsByStore } = getStoreCatalogSnapshot(STORES_DATA, COUPONS_DATA);
  const canonicalIndexableStores = cleanStores.filter(store => {
    if (isLegacyRemovedSlug(store.slug)) return false;
    const canonical = findCanonicalStoreBySlug(cleanStores, store.slug);
    if (!canonical || canonical.slug !== store.slug) return false;
    return isIndexableStore(store, activeDealsByStore.get(store.slug) || []);
  });
  const activeStoreSlugs = canonicalIndexableStores.map(store => store.slug);

  const indexableCategoryCounts = new Map<string, number>();
  for (const store of canonicalIndexableStores) {
    const catName = resolveSmartCategory(store.category, store.canonicalBrand || store.name, '');
    indexableCategoryCounts.set(catName, (indexableCategoryCounts.get(catName) || 0) + 1);
  }
  const activeCategorySlugs = CATEGORIES_DEF
    .filter(cat => (indexableCategoryCounts.get(cat.categoryName) || 0) >= 1)
    .map(cat => cat.slug);

  const activeRegionSlugs = REGIONS_DEF
    .filter(region => {
      const regionStores = cleanStores.filter(store =>
        doesStoreMatchRegion(store.slug, store.canonicalBrand || store.name, region.code)
      );
      return rankRegionStores(regionStores, activeDealsByStore, { isCodeFn: isRealPromoCode }).indexableStoreCount >= 1;
    })
    .map(region => region.slug);

  const articleSlugs = BLOG_ARTICLES.filter(isValidArticle).map(article => `blog/${article.slug}`);

  const paths = [
    '/',
    '/stores/',
    '/categories/',
    '/compare/',
    '/faq/',
    '/blog/',
    ...articleSlugs.map(slug => `/${slug}/`),
    ...activeRegionSlugs.map(slug => `/region/${slug}/`),
    ...activeCategorySlugs.map(slug => `/categories/${slug}/`),
    ...activeStoreSlugs.map(slug => `/stores/${encodeURIComponent(slug)}/`)
  ];
  const uniqueUrls = [...new Set(paths)].map(path => `${SITE_ORIGIN}${path}`);
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${uniqueUrls
    .map(url => `  <url><loc>${escapeXml(url)}</loc></url>`)
    .join('\n')}\n</urlset>`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600'
    }
  });
};
