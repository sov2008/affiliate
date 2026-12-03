import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getStoreAllowedRegions, isDealAllowedInRegion } from './regionFilter';

test('blocks Kazakhstan-specific merchants from every region, including Worldwide', () => {
  for (const slug of ['ya-man-kz', 'doctorslon-kz', 'brand-kz']) {
    const regions = getStoreAllowedRegions(slug);
    assert.deepEqual(regions, []);
    assert.equal(isDealAllowedInRegion(regions, 'GLOBAL'), false);
    assert.equal(isDealAllowedInRegion(regions, 'ALL'), false);
  }
});

test('keeps global stores available in worldwide and compatible regions', () => {
  const regions = getStoreAllowedRegions('example-global');
  assert.equal(isDealAllowedInRegion(regions, 'GLOBAL'), true);
  assert.equal(isDealAllowedInRegion(regions, 'US'), true);
});
