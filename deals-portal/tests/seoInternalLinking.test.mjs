import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import Database from 'better-sqlite3';

import {
  selectRelatedIndexableStores,
  buildStoreSeoMeta,
  buildStoreCommercialFaqs,
  buildFaqPageSchema,
  getRelatedBlogPostsForStore,
  extractFeaturedCanonicalStores,
  rankCategoryStores,
  buildCategorySeoMeta,
  buildCategoryJsonLd,
  buildCategoryCommercialFaqs,
  getRelatedBlogPostsForCategory,
  rankRegionStores,
  buildRegionSeoMeta,
  buildRegionJsonLd,
  buildRegionCommercialFaqs,
  getRelatedBlogPostsForRegion,
  resetBlogLinkCacheForTests,
} from '../src/lib/seoInternalLinking.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORTAL_DIR = path.resolve(__dirname, '..');

function readPortalFile(relPath) {
  return fs.readFileSync(path.join(PORTAL_DIR, relPath), 'utf8');
}

describe('SEO Internal Linking & Commercial FAQ (Variant C)', () => {
  it('selectRelatedIndexableStores returns only canonical indexable peers with strict priority and zero self/noindex leaks', () => {
    const allStores = [
      { slug: 'hostinger', name: 'Hostinger', category: 'Web Hosting & Domains' },
      { slug: 'thin-host', name: 'ThinHost', category: 'Web Hosting & Domains' }, // only 1 deal, no code -> NOINDEX
      { slug: 'namecheap', name: 'Namecheap', category: 'Web Hosting & Domains' }, // 2 deals, no code -> P2
      { slug: 'bluehost', name: 'Bluehost', category: 'Web Hosting & Domains' }, // 1 deal + code -> P1
      { slug: 'bluehost', name: 'Bluehost Dup', category: 'Web Hosting & Domains' }, // duplicate slug -> excluded
      { slug: 'expressvpn', name: 'ExpressVPN', category: 'Privacy & Security' }, // 2 deals + 1 code -> P3
      { slug: 'nordvpn', name: 'NordVPN', category: 'Privacy & Security' }, // 3 deals + 2 codes -> P3 (ahead of expressvpn)
      { slug: 'thin-vpn', name: 'ThinVPN', category: 'Privacy & Security' }, // 1 deal, no code -> NOINDEX
    ];

    const dealsByStore = new Map([
      ['hostinger', [{ code: 'SAVE10', isVerified: true, badge: '10% OFF' }, { code: '', isVerified: true, badge: 'DEAL' }]],
      ['thin-host', [{ code: '', isVerified: true, badge: 'DEAL' }]],
      ['namecheap', [{ code: 'NO CODE', isVerified: true, badge: 'DEAL' }, { code: '', isVerified: true, badge: '20% OFF' }]],
      ['bluehost', [{ code: 'BLUE15', isVerified: true, badge: '15% OFF' }]],
      ['expressvpn', [{ code: 'VPN1', isVerified: true, badge: '49% OFF' }, { code: '', isVerified: true, badge: 'DEAL' }]],
      ['nordvpn', [{ code: 'NORD1', isVerified: true, badge: '50% OFF' }, { code: 'NORD2', isVerified: true, badge: '55% OFF' }, { code: '', isVerified: true, badge: 'DEAL' }]],
      ['thin-vpn', [{ code: '', isVerified: true, badge: 'DEAL' }]],
    ]);

    const related = selectRelatedIndexableStores(
      { slug: 'hostinger', category: 'Web Hosting & Domains' },
      allStores,
      dealsByStore,
      { limit: 6 }
    );

    const slugs = related.map((r) => r.store.slug);
    assert.deepEqual(slugs, ['bluehost', 'namecheap', 'nordvpn', 'expressvpn']);
    assert.ok(!slugs.includes('hostinger'), 'must never self-link');
    assert.ok(!slugs.includes('thin-host'), 'must exclude noindex thin store');
    assert.ok(!slugs.includes('thin-vpn'), 'must exclude noindex thin store in fallback');
    assert.equal(new Set(slugs).size, slugs.length, 'must not contain duplicate slugs');
  });

  it('buildStoreSeoMeta and buildStoreCommercialFaqs remain strictly factual and match FAQPage JSON-LD 1-to-1', () => {
    const fixedNow = new Date('2026-12-21T08:00:00Z');

    // Store with ZERO real promo codes (only automatic deals)
    const autoDeals = [
      { title: 'Save 30% on Annual Plan', discountBadge: '30% OFF', code: 'NO CODE NEEDED', isVerified: true },
      { title: 'Free Domain Transfer', discountBadge: 'PARTNER OFFER', code: '', isVerified: true },
    ];
    const autoMeta = buildStoreSeoMeta({ brand: 'AutoBrand', activeDeals: autoDeals, now: fixedNow });
    assert.ok(autoMeta.title.length <= 68, `title too long: ${autoMeta.title}`);
    assert.ok(autoMeta.description.length <= 160, `desc too long: ${autoMeta.description}`);
    assert.match(autoMeta.description, /no promo code required/i);

    const autoFaqs = buildStoreCommercialFaqs({ brand: 'AutoBrand', activeDeals: autoDeals, now: fixedNow });
    assert.equal(autoFaqs.length, 4);
    assert.match(autoFaqs[0].answer, /2 verified automatic/i);
    assert.match(autoFaqs[0].answer, /no checkout promo codes required/i);
    assert.doesNotMatch(autoFaqs.map((f) => `${f.question} ${f.answer}`).join(' '), /undefined|null/i);

    const schema = buildFaqPageSchema(autoFaqs);
    assert.equal(schema['@type'], 'FAQPage');
    assert.equal(schema.mainEntity.length, autoFaqs.length);
    for (let i = 0; i < autoFaqs.length; i++) {
      assert.equal(schema.mainEntity[i].name, autoFaqs[i].question);
      assert.equal(schema.mainEntity[i].acceptedAnswer.text, autoFaqs[i].answer);
    }

    // Store WITH real promo codes + automatic deal
    const mixedDeals = [
      { title: 'Extra 10% Off Hosting', discountBadge: '10% OFF', code: 'HOST10', isVerified: true },
      { title: 'Seasonal Bundle Deal', discountBadge: 'PARTNER OFFER', code: '', isVerified: true },
    ];
    const mixedMeta = buildStoreSeoMeta({ brand: 'HostBrand', activeDeals: mixedDeals, now: fixedNow });
    assert.ok(mixedMeta.title.length <= 68);
    assert.ok(mixedMeta.description.length <= 160);
    assert.match(mixedMeta.title, /\(1 Code\)/);
    assert.doesNotMatch(mixedMeta.title, /1 Codes/i);
    assert.match(mixedMeta.description, /1 verified promo code/i);
    assert.match(mixedMeta.description, /1 automatic deal/i);

    const pluralCodeDeals = [
      { title: 'Code 1', discountBadge: '10% OFF', code: 'SAVE10', isVerified: true },
      { title: 'Code 2', discountBadge: '15% OFF', code: 'SAVE15', isVerified: true },
    ];
    const pluralMeta = buildStoreSeoMeta({ brand: 'HostBrand', activeDeals: pluralCodeDeals, now: fixedNow });
    assert.match(pluralMeta.title, /\(2 Codes\)/);
    assert.match(pluralMeta.description, /2 verified promo codes/i);

    const mixedFaqs = buildStoreCommercialFaqs({ brand: 'HostBrand', activeDeals: mixedDeals, now: fixedNow });
    assert.equal(mixedFaqs.length, 4);
    assert.match(mixedFaqs[0].answer, /1 promo code/i);
    assert.match(mixedFaqs[0].answer, /1 automatic verified deal/i);
    assert.match(mixedFaqs[1].answer, /10% OFF/);
  });

  it('getRelatedBlogPostsForStore returns [] gracefully when blog.sqlite is missing and ranks matches correctly when present', () => {
    resetBlogLinkCacheForTests();
    const missing = getRelatedBlogPostsForStore({
      storeSlug: 'hostinger',
      storeCategory: 'Web Hosting & Domains',
      isIndexable: true,
      dbPath: path.join(os.tmpdir(), 'does-not-exist-promoradar-blog.sqlite'),
    });
    assert.deepEqual(missing, []);

    const tmpDb = path.join(os.tmpdir(), `promoradar-blog-test-${Date.now()}.sqlite`);
    const db = new Database(tmpDb);
    try {
      db.exec(`
        CREATE TABLE blog_posts (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          slug TEXT UNIQUE,
          post_type TEXT,
          category_slug TEXT,
          title TEXT,
          content_md TEXT,
          status TEXT,
          published_at TEXT,
          updated_at TEXT,
          verified_at TEXT
        );
        CREATE TABLE blog_post_stores (
          post_id INTEGER,
          store_slug TEXT,
          sort_order INTEGER DEFAULT 0
        );
      `);
      db.prepare(`INSERT INTO blog_posts (slug, post_type, category_slug, title, content_md, status, published_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`).run(
        'daily-radar-2026-12-21', 'daily', 'shopping-hacks', 'Daily Radar Dec 21', 'Roundup body', 'published', '2026-12-21T08:00:00Z', '2026-12-21T08:00:00Z'
      );
      db.prepare(`INSERT INTO blog_posts (slug, post_type, category_slug, title, content_md, status, published_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`).run(
        'vpn-buying-guide', 'guide', 'vpn-and-security', 'VPN Buying Guide', 'Intro {{deal_widget:expressvpn}}', 'published', '2026-12-20T08:00:00Z', '2026-12-20T08:00:00Z'
      );
      db.prepare(`INSERT INTO blog_posts (slug, post_type, category_slug, title, content_md, status, published_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`).run(
        'unpublished-draft', 'guide', 'vpn-and-security', 'Draft Post', '{{deal_widget:expressvpn}}', 'draft', '2026-12-21T09:00:00Z', '2026-12-21T09:00:00Z'
      );

      resetBlogLinkCacheForTests();
      const posts = getRelatedBlogPostsForStore({
        storeSlug: 'expressvpn',
        storeCategory: 'Privacy & Security',
        isIndexable: true,
        limit: 3,
        dbPath: tmpDb,
      });

      assert.equal(posts.length, 2);
      assert.equal(posts[0].slug, 'vpn-buying-guide', 'direct widget reference must rank first');
      assert.equal(posts[1].slug, 'daily-radar-2026-12-21', 'daily roundup fallback for indexable store');
      assert.ok(!posts.some((p) => p.slug === 'unpublished-draft'), 'must exclude unpublished posts');

      // Non-indexable store should NOT get unrelated daily roundup fallback
      const thinPosts = getRelatedBlogPostsForStore({
        storeSlug: 'unknown-thin-store',
        storeCategory: 'Misc',
        isIndexable: false,
        limit: 3,
        dbPath: tmpDb,
      });
      assert.equal(thinPosts.length, 0);
    } finally {
      db.close();
      if (fs.existsSync(tmpDb)) fs.unlinkSync(tmpDb);
      resetBlogLinkCacheForTests();
    }
  });

  it('extractFeaturedCanonicalStores resolves aliases to canonical indexable stores and templates preserve tracking & zero-JS FAQ', () => {
    const allStores = [
      { slug: 'expressvpn', originalSlug: 'express-vpn-legacy', canonicalBrand: 'ExpressVPN', name: 'ExpressVPN', category: 'Privacy & Security' },
      { slug: 'hostinger', originalSlug: 'hostinger-global', canonicalBrand: 'Hostinger', name: 'Hostinger', category: 'Web Hosting & Domains' },
      { slug: 'thin-store', canonicalBrand: 'ThinStore', name: 'ThinStore', category: 'Misc' },
    ];
    const dealsByStore = new Map([
      ['expressvpn', [{ code: 'VPN10' }, { code: '' }]],
      ['hostinger', [{ code: 'HOST20' }]],
      ['thin-store', [{ code: '' }]],
    ]);

    const featured = extractFeaturedCanonicalStores({
      contentMd: 'Check {{deal_widget:express-vpn-legacy}} and [Hostinger](/stores/hostinger-global/) plus {{deal_widget:thin-store}}.',
      storeSlugs: ['expressvpn'],
      allCleanStores: allStores,
      dealsByStore,
      limit: 8,
    });

    assert.deepEqual(featured.map((f) => f.slug), ['expressvpn', 'hostinger']);
    assert.equal(featured[0].activeDealsCount, 2);
    assert.equal(featured[1].codeCount, 1);

    const renderer = readPortalFile('src/lib/blogRenderer.ts');
    assert.match(renderer, /data-track-outbound="true"/);
    assert.match(renderer, /data-store-slug="/);
    assert.match(renderer, /data-deal-id="/);
    assert.match(renderer, /data-network="/);
    assert.match(renderer, /resolveCanonicalSlug/);

    const storePage = readPortalFile('src/pages/stores/[store].astro');
    assert.match(storePage, /selectRelatedIndexableStores/);
    assert.match(storePage, /getRelatedBlogPostsForStore/);
    assert.match(storePage, /buildStoreCommercialFaqs/);
    assert.match(storePage, /buildFaqPageSchema/);
    assert.match(storePage, /<details[\s\S]*?<summary/);
    assert.match(storePage, /storeIndexable && storeFaqs && storeFaqs\.length > 0/);

    const blogPage = readPortalFile('src/pages/blog/[slug].astro');
    assert.match(blogPage, /extractFeaturedCanonicalStores/);
    assert.match(blogPage, /Featured Stores in This Guide/);
  });

  it('rankCategoryStores, buildCategoryJsonLd, buildCategorySeoMeta, and buildCategoryCommercialFaqs stay canonical and factual', () => {
    const fixedNow = new Date('2026-12-21T08:00:00Z');
    const stores = [
      { slug: 'thin-only', name: 'ThinOnly', category: 'Privacy & Security' },
      { slug: 'auto-brand', name: 'AutoBrand', category: 'Privacy & Security' },
      { slug: 'code-brand', name: 'CodeBrand', category: 'Privacy & Security' },
      { slug: 'code-brand', name: 'CodeBrand Dup', category: 'Privacy & Security' },
    ];
    const dealsByStore = new Map([
      ['thin-only', [{ code: '', isVerified: true, badge: 'DEAL' }]],
      ['auto-brand', [{ code: '', isVerified: true, badge: 'DEAL' }, { code: 'NO CODE', isVerified: true, badge: '20% OFF' }]],
      ['code-brand', [{ code: 'PRIV10', isVerified: true, badge: '10% OFF' }]],
    ]);

    const ranked = rankCategoryStores(stores, dealsByStore);
    assert.deepEqual(
      ranked.featuredIndexableStores.map((e) => e.store.slug),
      ['code-brand', 'auto-brand'],
      'real-code store ranks first and thin/duplicate stores excluded'
    );
    assert.deepEqual(ranked.thinStores.map((s) => s.slug), ['thin-only']);
    assert.equal(ranked.indexableStoreCount, 2);

    const meta = buildCategorySeoMeta({
      categoryName: 'Privacy, VPN & Cybersecurity',
      slug: 'privacy-security',
      indexableStoreCount: 2,
      totalOfferCount: 3,
      realCodeCount: 1,
      now: fixedNow,
    });
    assert.ok(meta.title.length <= 68, `category title too long: ${meta.title}`);
    assert.ok(meta.description.length <= 160, `category desc too long: ${meta.description}`);
    assert.doesNotMatch(meta.title, /1 Codes/i);
    assert.match(meta.description, /1 promo code/i);

    const schemas = buildCategoryJsonLd({
      categoryName: 'Privacy, VPN & Cybersecurity',
      canonicalUrl: 'https://promoradar.store/categories/privacy-security/',
      description: meta.description,
      featuredIndexableStores: ranked.featuredIndexableStores,
    });
    assert.deepEqual(schemas.map((s) => s['@type']), ['CollectionPage', 'ItemList', 'BreadcrumbList']);
    const itemList = schemas.find((s) => s['@type'] === 'ItemList');
    assert.equal(itemList.itemListElement.length, 2);
    assert.ok(itemList.itemListElement.every((i) => !i.url.includes('thin-only')));

    const faqs = buildCategoryCommercialFaqs({
      categoryName: 'Privacy, VPN & Cybersecurity',
      indexableStoreCount: 2,
      totalOfferCount: 3,
      realCodeCount: 1,
      featuredIndexableStores: ranked.featuredIndexableStores,
      now: fixedNow,
    });
    assert.equal(faqs.length, 3);
    assert.doesNotMatch(faqs.map((f) => `${f.question} ${f.answer}`).join(' '), /undefined|null/i);
    assert.match(faqs[0].answer, /1 promo code/i);
    assert.match(faqs[1].answer, /CodeBrand/);

    // Fewer than 2 indexable stores -> no category FAQ
    assert.deepEqual(
      buildCategoryCommercialFaqs({
        categoryName: 'Tiny Category',
        indexableStoreCount: 1,
        totalOfferCount: 1,
        realCodeCount: 0,
        featuredIndexableStores: ranked.featuredIndexableStores.slice(0, 1),
        now: fixedNow,
      }),
      []
    );
  });

  it('getRelatedBlogPostsForCategory gracefully handles missing DB and category template preserves 404, tracking, and zero-JS FAQ', () => {
    resetBlogLinkCacheForTests();
    assert.deepEqual(
      getRelatedBlogPostsForCategory({
        categorySlug: 'privacy-security',
        categoryName: 'Privacy & Security',
        storeSlugs: ['expressvpn'],
        dbPath: path.join(os.tmpdir(), 'missing-cat-blog.sqlite'),
      }),
      []
    );

    const catTemplate = readPortalFile('src/pages/categories/[category].astro');
    assert.match(catTemplate, /export const prerender = false;/);
    assert.match(catTemplate, /Astro\.response\.status = 404;/);
    assert.match(catTemplate, /noindex, follow/);
    assert.match(catTemplate, /data-track-outbound="true"/);
    assert.match(catTemplate, /data-store-slug=\{storeSlug\}/);
    assert.match(catTemplate, /data-deal-id=\{deal\.id\}/);
    assert.match(catTemplate, /data-network=\{networkName\}/);
    assert.match(catTemplate, /data-copy-code=\{promoCode\}/);
    assert.match(catTemplate, /width="40"/);
    assert.match(catTemplate, /height="40"/);
    assert.match(catTemplate, /decoding="async"/);
    assert.match(catTemplate, /<details[\s\S]*?<summary/);
    assert.match(catTemplate, /buildCategoryJsonLd/);
    assert.match(catTemplate, /getRelatedBlogPostsForCategory/);

    const catIndex = readPortalFile('src/pages/categories/index.astro');
    assert.match(catIndex, /from '\.\.\/\.\.\/data\/categories'/);
    assert.match(catIndex, /rankCategoryStores/);

    const catDefs = readPortalFile('src/data/categories.ts');
    const slugs = [...catDefs.matchAll(/slug:\s*'([^']+)'/g)].map((m) => m[1]);
    assert.equal(new Set(slugs).size, slugs.length, 'CATEGORIES_DEF must have zero duplicate slugs');
  });

  it('rankRegionStores, buildRegionJsonLd, buildRegionSeoMeta, and buildRegionCommercialFaqs stay canonical and factual', () => {
    const fixedNow = new Date('2026-12-21T08:00:00Z');
    const stores = [
      { slug: 'thin-us', name: 'ThinUS', category: 'Software' },
      { slug: 'auto-us', name: 'AutoUS', category: 'Software' },
      { slug: 'code-us', name: 'CodeUS', category: 'Software' },
      { slug: 'code-us', name: 'CodeUS Dup', category: 'Software' },
    ];
    const dealsByStore = new Map([
      ['thin-us', [{ code: '', isVerified: true, badge: 'DEAL' }]],
      ['auto-us', [{ code: '', isVerified: true, badge: 'DEAL' }, { code: 'NO CODE', isVerified: true, badge: '20% OFF' }]],
      ['code-us', [{ code: 'US10', isVerified: true, badge: '10% OFF' }]],
    ]);

    const ranked = rankRegionStores(stores, dealsByStore);
    assert.deepEqual(
      ranked.featuredIndexableStores.map((e) => e.store.slug),
      ['code-us', 'auto-us']
    );
    assert.equal(ranked.indexableStoreCount, 2);

    const meta = buildRegionSeoMeta({
      regionName: 'United States',
      regionCode: 'US',
      slug: 'us',
      indexableStoreCount: 2,
      totalOfferCount: 3,
      realCodeCount: 1,
      now: fixedNow,
    });
    assert.ok(meta.title.length <= 68, `region title too long: ${meta.title}`);
    assert.ok(meta.description.length <= 160, `region desc too long: ${meta.description}`);
    assert.doesNotMatch(meta.title, /1 Codes/i);
    assert.match(meta.description, /1 promo code/i);

    const schemas = buildRegionJsonLd({
      regionName: 'United States',
      canonicalUrl: 'https://promoradar.store/region/us/',
      description: meta.description,
      featuredIndexableStores: ranked.featuredIndexableStores,
    });
    assert.deepEqual(schemas.map((s) => s['@type']), ['CollectionPage', 'ItemList', 'BreadcrumbList']);
    const itemList = schemas.find((s) => s['@type'] === 'ItemList');
    assert.equal(itemList.itemListElement.length, 2);
    assert.ok(itemList.itemListElement.every((i) => !i.url.includes('thin-us')));

    const faqs = buildRegionCommercialFaqs({
      regionName: 'United States',
      indexableStoreCount: 2,
      totalOfferCount: 3,
      realCodeCount: 1,
      featuredIndexableStores: ranked.featuredIndexableStores,
      now: fixedNow,
    });
    assert.equal(faqs.length, 3);
    assert.doesNotMatch(faqs.map((f) => `${f.question} ${f.answer}`).join(' '), /undefined|null/i);
    assert.match(faqs[0].answer, /1 promo code/i);
    assert.match(faqs[1].answer, /CodeUS/);

    assert.deepEqual(
      buildRegionCommercialFaqs({
        regionName: 'Tiny Region',
        indexableStoreCount: 1,
        totalOfferCount: 1,
        realCodeCount: 0,
        featuredIndexableStores: ranked.featuredIndexableStores.slice(0, 1),
        now: fixedNow,
      }),
      []
    );
  });

  it('region template enforces SSR 404, canonical regions.ts registry, sitemap parity, and click-tracking', () => {
    resetBlogLinkCacheForTests();
    assert.deepEqual(
      getRelatedBlogPostsForRegion({
        regionSlug: 'us',
        regionName: 'United States',
        storeSlugs: ['hostinger'],
        dbPath: path.join(os.tmpdir(), 'missing-region-blog.sqlite'),
      }),
      []
    );

    const regionTemplate = readPortalFile('src/pages/region/[geo].astro');
    assert.match(regionTemplate, /export const prerender = false;/);
    assert.match(regionTemplate, /Astro\.response\.status = 404;/);
    assert.match(regionTemplate, /noindex, follow/);
    assert.match(regionTemplate, /from '\.\.\/\.\.\/data\/regions'/);
    assert.match(regionTemplate, /data-track-outbound="true"/);
    assert.match(regionTemplate, /data-store-slug=\{storeSlug\}/);
    assert.match(regionTemplate, /data-deal-id=\{deal\.id\}/);
    assert.match(regionTemplate, /data-network=\{networkName\}/);
    assert.match(regionTemplate, /data-copy-code=\{promoCode\}/);
    assert.match(regionTemplate, /width="40"/);
    assert.match(regionTemplate, /height="40"/);
    assert.match(regionTemplate, /decoding="async"/);
    assert.match(regionTemplate, /<details[\s\S]*?<summary/);
    assert.match(regionTemplate, /buildRegionJsonLd/);
    assert.match(regionTemplate, /getRelatedBlogPostsForRegion/);

    const sitemap = readPortalFile('src/pages/sitemap.xml.ts');
    assert.match(sitemap, /from '\.\.\/data\/regions'/);
    assert.match(sitemap, /rankRegionStores/);

    const regionDefs = readPortalFile('src/data/regions.ts');
    const slugs = [...regionDefs.matchAll(/slug:\s*'([^']+)'/g)].map((m) => m[1]);
    assert.equal(new Set(slugs).size, slugs.length, 'REGIONS_DEF must have zero duplicate slugs');
    assert.ok(!slugs.includes('ru') && !slugs.includes('by') && !slugs.includes('kz'), 'REGIONS_DEF must exclude RU/BY/KZ');
  });
});

