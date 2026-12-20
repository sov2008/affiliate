const assert = require('node:assert/strict');
const { test } = require('node:test');
const {
  isRealWebsiteUrl,
  isSyntheticOrCorruptedStore,
  filterValidCatalogEntries
} = require('./lib/catalogHygiene.cjs');

test('isRealWebsiteUrl rejects synthetic, parked, tracker, and placeholder hosts', () => {
  const badUrls = [
    '',
    'not-a-url',
    'https://cheapvuelos-program-term-with-performance-incentives-us.com',
    'https://hopegoo-default-commission-terms-v2.com',
    'https://base-4.com',
    'https://22-base-to-25.com',
    'https://pricerunner-item.com',
    'https://domains.atom.com/lured/abc',
    'https://www.awin1.com/cread.php?awinmid=1',
    'https://www.tkqlhce.com/click-123',
    'https://example.com'
  ];
  for (const url of badUrls) {
    assert.equal(isRealWebsiteUrl(url), false, `Expected rejected URL: ${url}`);
  }

  const goodUrls = [
    'https://nordvpn.com',
    'https://www.hostinger.com/web-hosting',
    'https://www.adidas.com',
    'https://diecastmodelswholesale.com',
    'https://www.12-travel.de',
    'https://50-ml.it/',
    'https://www.5sens.co'
  ];
  for (const url of goodUrls) {
    assert.equal(isRealWebsiteUrl(url), true, `Expected valid URL: ${url}`);
  }
});

test('isSyntheticOrCorruptedStore rejects known garbage and preserves legitimate stores and aliases', () => {
  const garbageStores = [
    { slug: 'base-4', name: 'Base 4', websiteUrl: 'https://base-4.com' },
    { slug: '22-base-to-25', name: '22 Base to 25', websiteUrl: 'https://22-base-to-25.com' },
    { slug: 'cj-partner-123', name: 'CJ Partner 123', websiteUrl: 'https://cj-partner-123.com' },
    { slug: 'hopegoo-default-commission-terms-v2', name: 'HopeGoo Default Commission Terms v2', websiteUrl: 'https://hopegoo.com' },
    { slug: 'cheapvuelos', name: 'CheapVuelos', websiteUrl: 'https://cheapvuelos-program-term-with-performance-incentives-us.com' },
    { slug: 'alioune-demo', name: 'Alioune Demo', websiteUrl: 'https://alioune.com' },
    { slug: 'beautylove-de-insolvent', name: 'BeautyLove DE Insolvent', websiteUrl: 'https://beautylove.de' },
    { slug: 'biba-fashion-10', name: 'BIBA Fashion', websiteUrl: 'https://biba-fashion-10.com' },
    { slug: '15-updf-ai-pdf-editor', name: '15% - UPDF: AI PDF Editor', websiteUrl: 'https://15-updf-ai-pdf-editor.com' },
    { slug: 'wowangel-5-8', name: 'Wowangel | 5-8%', websiteUrl: 'https://wowangel-5-8.com' }
  ];
  for (const store of garbageStores) {
    assert.equal(isSyntheticOrCorruptedStore(store), true, `Expected rejected store: ${store.slug}`);
  }

  const validStores = [
    { slug: 'nordvpn', name: 'NordVPN', websiteUrl: 'https://nordvpn.com' },
    { slug: 'hostinger', name: 'Hostinger', websiteUrl: 'https://www.hostinger.com' },
    { slug: 'diecast1', name: 'Diecast Models Wholesale', websiteUrl: 'https://diecastmodelswholesale.com' },
    { slug: 'oyo-vacation-homes-eu-default-new', name: 'OYO Vacation Homes', websiteUrl: 'https://www.belvilla.com' },
    { slug: 'wargaming', name: 'Wargaming', websiteUrl: 'https://worldoftanks.eu' },
    // Regression: real merchant websiteUrl with stale synthetic cleanDomain
    { slug: 'surfshark', name: 'Surfshark VPN', websiteUrl: 'https://surfshark.com', cleanDomain: 'surfshark-standard-program-terms-t-c.com' },
    { slug: 'dhgate', name: 'DHgate', websiteUrl: 'https://www.dhgate.com', cleanDomain: 'dhgate-2-50-cpa-product-commissioning-default-july-2026.com' },
    { slug: 'corel', name: 'Corel', websiteUrl: 'https://www.corel.com', cleanDomain: '10-corel-commission-structure.com' },
    // Regression: real brands with -affiliate-program / numeric slugs & real merchant URLs
    { slug: 'nutricost-affiliate-program-us', name: 'Nutricost Affiliate Program (US)', websiteUrl: 'https://www.nutricost.com/' },
    { slug: 'stylevana-affiliate-program', name: 'Stylevana Affiliate Program', websiteUrl: 'https://www.stylevana.com' },
    { slug: '5-sens', name: '5 Sens', websiteUrl: 'https://www.5sens.co' },
    { slug: 'bond-no-9', name: 'Bond No. 9', websiteUrl: 'https://www.bondno9.com' },
    { slug: '12-travel', name: '12-Travel', websiteUrl: 'https://www.12-travel.de' },
    { slug: '50-ml', name: '50-ml', websiteUrl: 'https://50-ml.it/' },
    { slug: 'sportsevents365', name: 'Sports Events 365', websiteUrl: 'https://www.sportsevents365.com' }
  ];
  for (const store of validStores) {
    assert.equal(isSyntheticOrCorruptedStore(store), false, `Expected valid store: ${store.slug}`);
  }
});

test('filterValidCatalogEntries drops rejected stores and orphaned coupons', () => {
  const stores = [
    { slug: 'nordvpn', name: 'NordVPN', websiteUrl: 'https://nordvpn.com' },
    { slug: 'base-4', name: 'Base 4', websiteUrl: 'https://base-4.com' },
    { slug: 'cj-partner-123', name: 'CJ Partner 123', websiteUrl: 'https://example-shop.com' },
    { slug: 'hopegoo-default-commission-terms-v2', name: 'HopeGoo', websiteUrl: 'https://hopegoo.com' }
  ];
  const coupons = [
    { id: 'c1', storeSlug: 'nordvpn', title: 'Save on NordVPN' },
    { id: 'c2', storeSlug: 'base-4', title: 'Bad coupon' },
    { id: 'c3', storeSlug: 'cj-partner-123', title: 'Bad CJ coupon' },
    { id: 'c4', storeSlug: 'non-existent-store', title: 'Orphan coupon' }
  ];

  const result = filterValidCatalogEntries(stores, coupons);
  assert.equal(result.stores.length, 1);
  assert.equal(result.stores[0].slug, 'nordvpn');
  assert.equal(result.coupons.length, 1);
  assert.equal(result.coupons[0].id, 'c1');
  assert.equal(result.droppedStores, 3);
  assert.equal(result.droppedCoupons, 3);
  assert.ok(result.sampleReasons.length > 0);
});

