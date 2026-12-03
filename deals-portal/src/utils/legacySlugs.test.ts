import test from 'node:test';
import assert from 'node:assert/strict';
import { isLegacyRemovedSlug } from './legacySlugs';

test('identifies raw feed and removed RU/BY/KZ store slugs', () => {
  for (const slug of ['default-payout', 'merchant-program-terms', 'brand-cpa-12', 'mark-formelle', 'brand-kz', 'brand-ru', 'brand-by']) {
    assert.equal(isLegacyRemovedSlug(slug), true, slug);
  }
});

test('keeps ordinary merchant slugs', () => {
  for (const slug of ['expressvpn', 'trip-com', 'mark-formel']) {
    assert.equal(isLegacyRemovedSlug(slug), false, slug);
  }
});
