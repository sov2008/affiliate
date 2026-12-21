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
    assert.match(mixedMeta.title, /1 Codes?/i);
    assert.match(mixedMeta.description, /1 verified promo code/i);
    assert.match(mixedMeta.description, /1 automatic deal/i);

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
});
