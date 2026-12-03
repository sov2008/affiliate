const assert = require('node:assert/strict');
const { test } = require('node:test');
const {
  getExpiryTimestamp,
  isStoreBanned,
  isCatalogOfferActive,
  validateCatalog,
  validateDeal
} = require('./catalog_validator.cjs');

const futureExpiry = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
const validStore = { websiteUrl: 'https://example.com' };

function makeDeal(overrides = {}) {
  return {
    id: 'net_test_offer',
    title: 'Example offer',
    description: 'Save on your next order.',
    code: 'SAVE20',
    expiryDate: futureExpiry,
    affiliateUrl: 'https://example.com/deal',
    ...overrides
  };
}

test('normalizes pseudo-codes into non-code deals', () => {
  const deal = makeDeal({ type: 'coupon', code: ' НЕ НУЖЕН ' });
  assert.deepEqual(validateDeal(deal, validStore), { valid: true });
  assert.equal(deal.type, 'deal');
  assert.equal(deal.code, '');
});

test('blocks removed merchants in store and feed records', () => {
  const store = {
    slug: '945-industries',
    name: '945 Industries',
    websiteUrl: 'https://www.945industries.com'
  };
  const deal = makeDeal({ storeSlug: '945industries', storeName: '945 Industries' });

  assert.equal(isStoreBanned(store).reason, 'blocked_merchant');
  assert.equal(validateDeal(deal, store).reason, 'rule8_store_blocked_merchant');
  const result = validateCatalog([store], [deal], { storeDomainsMap: {} });
  assert.equal(result.validStores.length, 0);
  assert.equal(result.validDeals.length, 0);
});

test('rejects missing, invalid, expired, and inactive offer dates or statuses', () => {
  assert.equal(validateDeal(makeDeal({ expiryDate: '' }), validStore).reason, 'rule2_invalid_expiry_date');
  assert.equal(validateDeal(makeDeal({ expiryDate: '2026-02-30' }), validStore).reason, 'rule2_invalid_expiry_date');
  assert.equal(validateDeal(makeDeal({ expiryDate: '2020-01-01' }), validStore).reason, 'rule2_expired_deal');
  assert.equal(validateDeal(makeDeal({ status: 'pending' }), validStore).reason, 'rule2_inactive_status');
  assert.equal(validateDeal(makeDeal({ expiryDate: '', isEvergreen: true }), validStore).valid, true);
  assert.equal(isCatalogOfferActive({ expiryDate: '', isEvergreen: true }), true);
  assert.equal(getExpiryTimestamp('not-a-date'), null);
});

test('warns and normalizes a conflicting explicit percentage in the title', () => {
  const deal = makeDeal({ discountBadge: '15% OFF', title: 'Get 17% off selected items' });
  const originalWarn = console.warn;
  const warnings = [];
  console.warn = message => warnings.push(String(message));

  try {
    assert.equal(validateDeal(deal, validStore).valid, true);
  } finally {
    console.warn = originalWarn;
  }

  assert.equal(deal.discountBadge, '17% OFF');
  assert.match(warnings[0], /discount mismatch/);
});

test('normalizes conflicting explicit currency discounts', () => {
  const deal = makeDeal({ discountBadge: '$15 OFF', title: 'Save $17 today' });
  const originalWarn = console.warn;
  console.warn = () => {};
  try {
    assert.equal(validateDeal(deal, validStore).valid, true);
  } finally {
    console.warn = originalWarn;
  }
  assert.equal(deal.discountBadge, '$17 OFF');
});
