import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Coupon } from '../data/couponsData';
import {
  getCanonicalStoreSlug,
  getOfferExpiryTimestamp,
  getStoreDealsBySlug,
  isIndexableStore,
  isOfferActive,
  isJunkTestOffer,
  isRealPromoCode,
  resolveMerchantIdentity,
  type UniqueCleanStore
} from './dealNormalizer';

const makeDeal = (id: string, storeName: string, storeSlug: string, title: string): Coupon => ({
  id,
  storeSlug,
  storeName,
  storeCategory: 'Retail',
  discountBadge: '',
  title,
  description: '',
  code: '',
  isExclusive: false,
  isVerified: false,
  expiryDate: '',
  affiliateUrl: ''
});

test('groups each clean store deal once using the existing brand and slug matches', () => {
  const stores: UniqueCleanStore[] = [{
    canonicalBrand: 'Acme',
    domain: 'acme.com',
    slug: 'acme',
    originalSlug: 'legacy-acme',
    category: 'Retail',
    shortDesc: '',
    name: 'Acme'
  }];
  const deals = [
    makeDeal('brand-and-slug', 'Acme', 'acme', 'Acme offer'),
    makeDeal('legacy-slug', 'Different name', 'legacy-acme', 'Legacy offer'),
    makeDeal('current-slug', 'Different name', 'acme', 'Current slug offer'),
    makeDeal('junk', 'Acme', 'acme', 'Test campaign')
  ];

  const expected = deals.filter(deal => {
    if (isJunkTestOffer(deal.storeName, deal.title)) return false;
    const identity = resolveMerchantIdentity(deal);
    return getCanonicalStoreSlug(identity.brand) === 'acme'
      || deal.storeSlug === 'legacy-acme'
      || deal.storeSlug === 'acme';
  });

  assert.deepEqual(getStoreDealsBySlug(stores, deals).get('acme'), expected);
});

test('accepts only active offers with valid expiry dates unless explicitly evergreen', () => {
  const now = new Date('2026-02-01T23:59:59.999Z');
  assert.equal(isOfferActive({ expiryDate: '2026-02-01' }, now), true);
  assert.equal(isOfferActive({ expiryDate: '2026-02-02T00:00:00.000Z' }, now), true);
  assert.equal(isOfferActive({ expiryDate: '2026-02-01' }, new Date(now.getTime() + 1)), false);
  assert.equal(isOfferActive({ expiryDate: '2026-02-30' }, now), false);
  assert.equal(isOfferActive({ expiryDate: '2026-02-02Tinvalid' }, now), false);
  assert.equal(isOfferActive({ expiryDate: '' }, now), false);
  assert.equal(isOfferActive({ expiryDate: '', isEvergreen: true }, now), true);
  assert.equal(isOfferActive({ expiryDate: '2026-02-02', status: 'pending' }, now), false);
  assert.equal(getOfferExpiryTimestamp('2026-02-30'), null);
});

test('recognizes pseudo-codes as offers rather than copyable promo codes', () => {
  for (const code of ['  ', 'НЕ НУЖЕН', 'НЕ ТРЕБУЕТСЯ', 'NO CODE', 'NOT REQUIRED', 'NONE', 'AUTO', 'N/A']) {
    assert.equal(isRealPromoCode(code), false, `${JSON.stringify(code)} should not be a promo code`);
  }
  assert.equal(isRealPromoCode('SAVE20'), true);
});

test('indexes stores with a real code or at least two active offers', () => {
  const store: UniqueCleanStore = {
    canonicalBrand: 'Acme',
    domain: 'acme.com',
    slug: 'acme',
    originalSlug: 'acme',
    category: 'Retail',
    shortDesc: '',
    name: 'Acme'
  };
  const oneGenericDeal = makeDeal('generic', 'Acme', 'acme', 'Acme offer');
  const oneCodeOffer = { ...oneGenericDeal, id: 'code', code: 'SAVE20' };
  const secondGenericDeal = { ...oneGenericDeal, id: 'generic-2' };

  assert.equal(isIndexableStore(store, [oneGenericDeal]), false);
  assert.equal(isIndexableStore(store, [oneCodeOffer]), true);
  assert.equal(isIndexableStore(store, [oneGenericDeal, secondGenericDeal]), true);
  assert.equal(isIndexableStore(store, []), false);
});
