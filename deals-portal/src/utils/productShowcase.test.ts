import assert from 'node:assert/strict';
import { test } from 'node:test';
import { isBrandSafeProduct, selectDiverseProducts } from './productShowcase';

test('caps the number of products selected from one store', () => {
  const products = [
    { id: 'a1', storeSlug: 'store-a', title: 'A1' },
    { id: 'a2', storeSlug: 'store-a', title: 'A2' },
    { id: 'a3', storeSlug: 'store-a', title: 'A3' },
    { id: 'b1', storeSlug: 'store-b', title: 'B1' },
    { id: 'c1', storeSlug: 'store-c', title: 'C1' }
  ];

  const selected = selectDiverseProducts(products, 5, 2);
  assert.deepEqual(selected.map(product => product.id), ['a1', 'a2', 'b1', 'c1']);
  assert.ok(selected.filter(product => product.storeSlug === 'store-a').length <= 2);
});

test('excludes weapon or concealed-carry products', () => {
  const products = [
    { id: 'holster', storeSlug: 'other-store', title: 'Concealed carry holster' },
    { id: 'tactical', storeSlug: 'another-store', title: 'Tactical bag' },
    { id: 'crossbow', storeSlug: 'another-store', title: 'Compact crossbow' },
    { id: 'safe', storeSlug: 'safe-store', title: 'Outdoor travel mug' }
  ];

  assert.equal(isBrandSafeProduct(products[0]), false);
  assert.equal(isBrandSafeProduct(products[2]), false);
  assert.deepEqual(selectDiverseProducts(products).map(product => product.id), ['safe']);
});
