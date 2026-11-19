import { giftBudgetLimit, GIFT_OCCASIONS } from './gifts';

export const GIFT_PAGE_PATH = '/car-accessories-gifts';
export type GiftSearch = { budget?: number; occasion?: string; group?: string };
/** Numeric URL values avoid quoted-string redirects; absent defaults stay absent. */
export function normalizeGiftSearch(input: Record<string, unknown>): GiftSearch {
  const amount = typeof input['budget'] === 'string' || typeof input['budget'] === 'number' ? giftBudgetLimit(String(input['budget'])) : null;
  const occasion = GIFT_OCCASIONS.find(value => value === input['occasion']);
  const group = ['care', 'everyday', 'interior'].find(value => value === input['group']);
  return { ...(amount ? { budget: amount } : {}), ...(occasion ? { occasion } : {}), ...(group ? { group } : {}) };
}
export function isFilteredGiftSearch(search: GiftSearch) {
  return Boolean(search.budget || search.occasion || search.group);
}