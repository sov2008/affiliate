import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORTAL_DIR = path.resolve(__dirname, '..');
const ROOT_DIR = path.resolve(PORTAL_DIR, '..');

function readRepoFile(relPath) {
  return fs.readFileSync(path.join(ROOT_DIR, relPath), 'utf8');
}

describe('SEO Integrity & Crawlability Regression Suite', () => {
  it('robots.txt disallows /ops and /api inside User-agent: * and declares both sitemaps', () => {
    const robots = readRepoFile('deals-portal/public/robots.txt');
    const starSection = robots.split(/User-agent:/i)[1] || '';
    assert.match(starSection, /^\s*\*/);
    assert.match(starSection, /Disallow:\s*\/ops\/\s*$/m);
    assert.match(starSection, /Disallow:\s*\/api\/\s*$/m);
    assert.match(starSection, /Disallow:\s*\/go\/\s*$/m);
    assert.match(robots, /Sitemap:\s*https:\/\/promoradar\.store\/sitemap\.xml/m);
    assert.match(robots, /Sitemap:\s*https:\/\/promoradar\.store\/blog\/sitemap\.xml/m);
    // Ensure CSS/JS/images are never blocked
    assert.doesNotMatch(robots, /Disallow:\s*\/(?:_astro|images|favicon)/m);
  });

  it('Nginx config redirects www to apex, enforces /stores/ slash, exposes X-Cache-Status, and preserves /ops/ security', () => {
    const nginx = readRepoFile('ops/nginx-promoradar.conf');
    assert.match(nginx, /server_name\s+www\.promoradar\.store;/);
    assert.match(nginx, /return 301 https:\/\/promoradar\.store\$request_uri;/);
    assert.match(nginx, /location = \/stores\s*\{\s*return 301 https:\/\/promoradar\.store\/stores\/\$is_args\$args;/);
    assert.match(nginx, /add_header X-Cache-Status \$upstream_cache_status always;/);
    assert.ok(nginx.includes('~^/ops(?:/|$) "noindex, nofollow, noarchive";'));
    assert.ok(nginx.includes('~^/ops(?:/|$) "private, no-store";'));
    assert.match(nginx, /location = \/blog\/sitemap\.xml/);
    assert.match(nginx, /location = \/blog\/rss\.xml/);
  });

  it('IndexNow key file matches its verification filename and submit script reads it dynamically', () => {
    const keyPath = path.join(PORTAL_DIR, 'public', 'indexnow-key.txt');
    assert.ok(fs.existsSync(keyPath), 'deals-portal/public/indexnow-key.txt must exist');
    const key = fs.readFileSync(keyPath, 'utf8').trim();
    assert.ok(key.length >= 16, 'IndexNow key must be non-empty');
    const verifyFile = path.join(PORTAL_DIR, 'public', `${key}.txt`);
    assert.ok(fs.existsSync(verifyFile), `${key}.txt must exist in deals-portal/public/`);
    assert.equal(fs.readFileSync(verifyFile, 'utf8').trim(), key);

    const submitScript = readRepoFile('scripts/submit_promoradar_indexnow.cjs');
    assert.match(submitScript, /indexnow-key\.txt/);
    assert.doesNotMatch(submitScript, /const key = 'dcaf1a95-f2a7-42c8-b67f-4a463294ee43'/);
  });

  it('BaseLayout default OG image and blog publisher logos point to existing public files', () => {
    const baseLayout = readRepoFile('deals-portal/src/layouts/BaseLayout.astro');
    assert.doesNotMatch(baseLayout, /promoradar-og\.png/);
    const ogMatch = baseLayout.match(/defaultOgImage\s*=\s*`\$\{siteUrl\}\/([^`]+)`/);
    assert.ok(ogMatch, 'defaultOgImage must be defined relative to siteUrl');
    assert.ok(fs.existsSync(path.join(PORTAL_DIR, 'public', ogMatch[1])), `defaultOgImage ${ogMatch[1]} must exist`);

    for (const rel of [
      'deals-portal/src/pages/blog/index.astro',
      'deals-portal/src/pages/blog/daily-radar.astro',
      'deals-portal/src/pages/blog/[slug].astro',
    ]) {
      const content = readRepoFile(rel);
      assert.doesNotMatch(content, /icons\/icon-512x512\.png/, `${rel} must not reference missing icon-512x512.png`);
    }
    assert.ok(fs.existsSync(path.join(PORTAL_DIR, 'public', 'favicon-192x192.png')));
  });

  it('Store route returns real HTTP 404 for unknown stores and 301-redirects mismatched slugs to canonical', () => {
    const storePage = readRepoFile('deals-portal/src/pages/stores/[store].astro');
    assert.doesNotMatch(storePage, /if\s*\(isUnknownStoreRoute\)\s*\{\s*return Astro\.redirect/);
    assert.match(storePage, /isUnknownStoreRoute\s*\?\s*404\s*:\s*200/);
    assert.match(storePage, /matchedStoreSSR\.slug !== paramSlug/);
  });

  it('Stores directory page includes CollectionPage and BreadcrumbList JSON-LD', () => {
    const storesIndex = readRepoFile('deals-portal/src/pages/stores/index.astro');
    assert.match(storesIndex, /'@type':\s*'CollectionPage'/);
    assert.match(storesIndex, /'@type':\s*'BreadcrumbList'/);
    assert.match(storesIndex, /schemas=\{storesDirectorySchemas\}/);
  });

  it('blogRenderer demotes markdown H1 headings to H2 so templates keep exactly one H1', () => {
    const renderer = readRepoFile('deals-portal/src/lib/blogRenderer.ts');
    assert.match(renderer, /token\.depth === 1 \? 2 : token\.depth/);
  });

  it('sitemap.xml.ts and [store].astro share getStoreCatalogSnapshot and findCanonicalStoreBySlug to avoid redirect drift', () => {
    const sitemap = readRepoFile('deals-portal/src/pages/sitemap.xml.ts');
    const storePage = readRepoFile('deals-portal/src/pages/stores/[store].astro');
    const normalizer = readRepoFile('deals-portal/src/utils/dealNormalizer.ts');
    assert.match(normalizer, /export function findCanonicalStoreBySlug/);
    assert.match(normalizer, /export function getStoreCatalogSnapshot/);
    assert.match(sitemap, /getStoreCatalogSnapshot\(STORES_DATA,\s*COUPONS_DATA\)/);
    assert.match(storePage, /getStoreCatalogSnapshot\(STORES_DATA,\s*COUPONS_DATA\)/);
    assert.match(sitemap, /findCanonicalStoreBySlug\(cleanStores,\s*store\.slug\)/);
    assert.match(sitemap, /canonical\.slug !== store\.slug/);
    assert.match(storePage, /findCanonicalStoreBySlug\(cleanStoresSSR,\s*paramSlug\)/);
    assert.match(sitemap, /isIndexableStore\(store,\s*activeDealsByStore\.get\(store\.slug\)/);
    assert.match(storePage, /!storeIndexable\s*\?\s*'noindex, follow'/);
  });

  it('deploy workflow runs non-blocking IndexNow submission after smoke test succeeds', () => {
    const workflow = readRepoFile('.github/workflows/deploy-promoradar.yml');
    assert.match(workflow, /Submit sitemaps to IndexNow/);
    assert.match(workflow, /continue-on-error:\s*true/);
    assert.match(workflow, /node scripts\/submit_promoradar_indexnow\.cjs/);
  });
});
