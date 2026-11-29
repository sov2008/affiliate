const assert = require('node:assert/strict');
const { test } = require('node:test');
const { assertCatalogOffersVerified } = require('./promoradar_catalog_sync.cjs');
const { getDeterministicFallback } = require('./humanized_copywriter.cjs');
const { runAwinSyncCycle } = require('./awin_promoradar_sync.cjs');
const { runExpansionBatch } = require('./awin_continuous_expander.cjs');
const { ingestCjAdvertisers } = require('./cj_continuous_expander.cjs');

test('allows source-backed deals without fabricated metrics or placeholder codes', () => {
  assert.doesNotThrow(() => assertCatalogOffersVerified([
    { id: 'net_12345', code: 'REAL-CODE', expiryDate: '2026-12-31' }
  ]));
});

test('blocks unverified IDs, placeholder codes, and unsupported success rates', () => {
  assert.throws(
    () => assertCatalogOffersVerified([
      { id: 'deal_store_verified', code: 'ACTIVATE DEAL', successRate: '98%' }
    ]),
    /lack network-source IDs.*unsupported success-rate figures.*placeholder codes/
  );
});

test('fallback deal copy uses offer facts without inventing product claims', () => {
  const copy = getDeterministicFallback({
    brand: 'Example Store',
    category: 'Hosting',
    discountBadge: '20% OFF',
    code: 'REAL20',
    rawTitle: '20% off Example Store hosting',
    rawDesc: 'Limited-time partner offer'
  });

  assert.match(copy.title, /20% off Example Store hosting/i);
  assert.match(copy.description, /REAL20/);
  assert.match(copy.description, /20% OFF/);
  assert.doesNotMatch(copy.description, /99\.9%|military-grade|money-back|guaranteed|free SSL/i);
  assert.ok(copy.description.length <= 140);
});

test('advertiser-only Awin and CJ feeds cannot add coupon records', async () => {
  assert.equal(runExpansionBatch(), 0);
  assert.equal(ingestCjAdvertisers(), 0);
  assert.deepEqual(await runAwinSyncCycle(), { newlyOnboarded: 0 });
});
