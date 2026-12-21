import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const read = (rel) => fs.readFileSync(path.join(root, rel), 'utf8');

test('BrandLogo supports priority LCP loading without lazy attribute', () => {
  const src = read('src/components/BrandLogo.astro');
  assert.match(src, /priority\?:\s*boolean/);
  assert.match(src, /loading=\{priority \? 'eager' : 'lazy'\}/);
  assert.match(src, /fetchpriority=\{priority \? 'high' : undefined\}/);
  assert.match(src, /width=\{dims\.w\}/);
  assert.match(src, /height=\{dims\.h\}/);
  assert.match(src, /decoding="async"/);
});

test('blog/[slug].astro hero WebP image is eager, high priority, async decoded with explicit dimensions', () => {
  const src = read('src/pages/blog/[slug].astro');
  const heroMatch = src.match(/<figure[\s\S]*?<img\b([\s\S]*?)\/>/);
  assert.ok(heroMatch, 'Blog hero <img> not found');
  const attrs = heroMatch[1];
  assert.match(attrs, /width="1200"/);
  assert.match(attrs, /height="675"/);
  assert.match(attrs, /loading="eager"/);
  assert.match(attrs, /fetchpriority="high"/);
  assert.match(attrs, /decoding="async"/);
  assert.doesNotMatch(attrs, /loading="lazy"/);
  assert.match(src, /data-track-outbound="true"/);
});

test('blogRenderer.ts deal widgets and tables preserve outbound click-tracking and mobile overflow safety', () => {
  const src = read('src/lib/blogRenderer.ts');
  assert.match(src, /data-track-outbound="true"/);
  assert.match(src, /data-store-slug="/);
  assert.match(src, /data-deal-id="/);
  assert.match(src, /data-network="/);
  assert.match(src, /overflow-x-auto/);
  assert.match(src, /min-w-\[520px\]/);
  assert.match(src, /min-h-\[44px\]/);
  assert.match(src, /decoding="async"/);
});

test('CouponCard.astro differentiates promo codes vs deals and preserves tracking hooks', () => {
  const src = read('src/components/CouponCard.astro');
  assert.match(src, /data-store=\{deal\.storeSlug\}/);
  assert.match(src, /data-deal-id=\{deal\.id\}/);
  assert.match(src, /data-code=\{deal\.code\}/);
  assert.match(src, /data-affiliate-url=\{deal\.affiliateUrl\}/);
  assert.match(src, /pr-save-deal-btn/);
  assert.match(src, /min-h-\[44px\]/);
  assert.match(src, /REVEAL CODE/);
  assert.match(src, /ACTIVATE DEAL/);
});

test('CouponRevealModal.astro preserves copy/tracking hooks and accessible mobile targets', () => {
  const src = read('src/components/CouponRevealModal.astro');
  assert.match(src, /data-copy-code="true"/);
  assert.match(src, /rel="nofollow sponsored"/);
  assert.match(src, /aria-live="polite"/);
  assert.match(src, /min-h-\[44px\]/);
  assert.match(src, /min-h-\[48px\]/);
  assert.match(src, /decoding="async"/);
});

test('stores/[store].astro fixes comparison logo dimensions, uses priority hero logo, and slims rawDeals', () => {
  const src = read('src/pages/stores/[store].astro');
  assert.match(src, /<BrandLogo store=\{store\} size="xl" priority=\{true\} \/>/);
  assert.match(src, /width="40"\s+height="40"/);
  assert.match(src, /width="44"\s+height="44"/);
  assert.doesNotMatch(src, /favicons\?domain=' \+ this\.alt/);
  assert.match(src, /rawDeals:\s*storeDeals\.map\(/);
  assert.match(src, /pr-follow-store-btn/);
});

test('stores/index.astro paginates SSR cards and offloads directory JSON to /stores/directory.json', () => {
  const src = read('src/pages/stores/index.astro');
  assert.match(src, /INITIAL_SSR_STORES\s*=\s*24/);
  assert.match(src, /ssrStores\.map/);
  assert.doesNotMatch(src, /id="storesDirectoryData"/);
  assert.match(src, /\/stores\/directory\.json/);
  assert.match(src, /id="storesLoadMoreBtn"/);
  assert.match(src, /<BrandLogo store=\{featuredStore\} size="md" priority=\{true\} \/>/);
});

test('Header.astro and BaseLayout.astro do not statically emit hundreds of hidden <img> tags into SSR HTML', () => {
  const header = read('src/components/Header.astro');
  const layout = read('src/layouts/BaseLayout.astro');
  const headerImgs = header.match(/<img\b/gi) || [];
  const layoutImgs = layout.match(/<img\b/gi) || [];
  assert.ok(headerImgs.length <= 3, `Expected <=3 static <img> tags in Header.astro, found ${headerImgs.length}`);
  assert.ok(layoutImgs.length <= 5, `Expected <=5 static <img> tags in BaseLayout.astro, found ${layoutImgs.length}`);
  assert.doesNotMatch(header, /id="storesMegaTemplate"/);
  assert.doesNotMatch(header, /id="categoriesMegaTemplate"/);
  assert.match(header, /\/nav-mega\.json/);
});

test('stores/directory.json.ts and nav-mega.json.ts return compact cached JSON with X-Robots-Tag: noindex', () => {
  const dir = read('src/pages/stores/directory.json.ts');
  const nav = read('src/pages/nav-mega.json.ts');
  for (const [name, src] of [['directory.json.ts', dir], ['nav-mega.json.ts', nav]]) {
    assert.match(src, /application\/json; charset=utf-8/, `${name} missing JSON Content-Type`);
    assert.match(src, /Cache-Control.*public, max-age=600/, `${name} missing Cache-Control`);
    assert.match(src, /'X-Robots-Tag': 'noindex'/, `${name} missing X-Robots-Tag`);
  }
  const nginx = fs.readFileSync(path.join(root, '..', 'ops', 'nginx-promoradar.conf'), 'utf8');
  assert.match(nginx, /location = \/stores\/directory\.json/);
  assert.match(nginx, /location = \/nav-mega\.json/);
  const mw = read('src/middleware.ts');
  assert.match(mw, /directory\.json/);
});

test('CuratedSpotlightSection and SplitFlapDealsBoard avoid excess eager images and empty decorative spans', () => {
  const spot = read('src/components/CuratedSpotlightSection.astro');
  assert.doesNotMatch(spot, /loading="eager"/);
  assert.match(spot, /selectDiverseProducts\(deduplicateProducts\(filteredProducts\),\s*12,\s*4\)/);
  const sf = read('src/components/SplitFlapDealsBoard.astro');
  assert.doesNotMatch(sf, /class="sf-noise"/);
  assert.doesNotMatch(sf, /class="sf-hinge/);
});

