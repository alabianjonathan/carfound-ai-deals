import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GIFT_PAGE_PATH, normalizeGiftSearch, isFilteredGiftSearch } from './gift-search';

test('clean gift canonical and unused defaults never create filter parameters', () => {
  assert.equal(GIFT_PAGE_PATH, '/car-accessories-gifts');
  assert.deepEqual(normalizeGiftSearch({}), {});
  assert.deepEqual(normalizeGiftSearch({ budget: 'all', occasion: 'all', group: 'all' }), {});
  assert.equal(isFilteredGiftSearch(normalizeGiftSearch({ budget: 'all' })), false);
});
test('budget filters preserve 20000 and 150000 as unquoted numbers and remain nonindexable', () => {
  assert.deepEqual(normalizeGiftSearch({ budget: '20000' }), { budget: 20000 });
  assert.deepEqual(normalizeGiftSearch({ budget: 150000, occasion: 'Birthday' }), { budget: 150000, occasion: 'Birthday' });
  assert.equal(isFilteredGiftSearch(normalizeGiftSearch({ budget: 20000 })), true);
});
test('valid occasion and group filters are nonindexable; invalid values are removed', () => {
  assert.equal(isFilteredGiftSearch(normalizeGiftSearch({ occasion: 'Christmas' })), true);
  assert.equal(isFilteredGiftSearch(normalizeGiftSearch({ group: 'care' })), true);
  assert.deepEqual(normalizeGiftSearch({ budget: -1, group: 'invalid', occasion: 'invalid' }), {});
});