import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Coupon } from '../data/couponsData';
import {
  getCanonicalStoreSlug,
  getStoreDealsBySlug,
  isJunkTestOffer,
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
