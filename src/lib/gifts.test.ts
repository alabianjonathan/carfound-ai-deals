import { test } from 'node:test';
import { strictEqual, deepStrictEqual } from 'node:assert/strict';
import { budgetMatches, giftChecks, filterGifts, packingSlipItems, giftWhatsAppMessage, canPurchase, buildGiftCombos } from './gifts';
import { giftSchema } from './gift-validation';
import type { Product } from './types';
const p = { name: 'Car Wash Cleaner', slug: 'wash', price: 25000, sale_price: 19000, category_slug: 'cleaning-products', fitment_type: 'universal', stock_status: 'in_stock', features: [], tags: [], compatibility: [] } as unknown as Product;
test('under 20000 excludes exactly 20000', () => { strictEqual(budgetMatches(19999, 'under20'), true); strictEqual(budgetMatches(20000, 'under20'), false); });
test('20000–50000 includes 20000 and excludes 50000', () => { strictEqual(budgetMatches(20000, '20to50'), true); strictEqual(budgetMatches(50000, '20to50'), false); });
test('50000–100000 includes 50000 and excludes 100000', () => { strictEqual(budgetMatches(50000, '50to100'), true); strictEqual(budgetMatches(100000, '50to100'), false); });
test('100000 and above includes 100000', () => strictEqual(budgetMatches(100000, '100plus'), true));
test('budget and New Car selection use current sale price together', () => strictEqual(filterGifts([p], { budget: 'under20', occasion: 'New Car', group: 'care' }).length, 1));
test('phone accessories require device checks even with universal vehicle fit', () => strictEqual(giftChecks({ ...p, name: 'USB Phone Charger' }), 'phone'));
test('recipient packing slip hides prices without changing purchaser totals', () => { const items = [{ name: 'Cleaner', quantity: 2, unitPrice: 19000 }]; deepStrictEqual(packingSlipItems(items, true), [{ name: 'Cleaner', quantity: 2 }]); strictEqual(items[0]?.unitPrice, 19000); });
test('WhatsApp help includes unknown car details and budget', () => strictEqual(giftWhatsAppMessage('under20', 'Birthday', null).includes('Car details: Not sure.'), true));
test('gift messages allow 250 characters but reject 251', () => { const g = { isGift: true, recipientName: '', recipientPhone: '', message: 'a'.repeat(250), hidePrices: true, contact: 'purchaser' }; strictEqual(giftSchema.safeParse(g).success, true); strictEqual(giftSchema.safeParse({ ...g, message: 'a'.repeat(251) }).success, false); });
test('out-of-stock products cannot be purchased', () => { strictEqual(canPurchase({ stock_status: 'out_of_stock' }), false); strictEqual(canPurchase({ stock_status: 'limited' }), true); });
test('Christmas excludes vehicle-specific interior gifts while New Car includes floor mats', () => { const mat = { ...p, name: 'Toyota Floor Mat', category_slug: 'car-floor-mats', fitment_type: 'vehicle_specific' as const }; strictEqual(filterGifts([mat], { budget: 'all', group: 'all', occasion: 'Christmas' }).length, 0); strictEqual(filterGifts([mat], { budget: 'all', group: 'all', occasion: 'New Car' }).length, 1); });
const item = (id: string, price: number, extra: Partial<Product> = {}): Product => ({ ...p, id, slug: id, price, sale_price: null, ...extra });
test('20000 gift budget combines different items totalling exactly 20000', () => {
  const combos = buildGiftCombos([item('a', 12000), item('b', 8000), item('c', 6000)], 20000);
  strictEqual(combos[0]?.total, 20000);
  deepStrictEqual(combos[0]?.products.map(p => p.id).sort(), ['a', 'b']);
});
test('all combos stay at or below 20000 and have at least two distinct items', () => {
  const combos = buildGiftCombos([item('a', 9000), item('b', 8000), item('c', 6000), item('d', 30000)], 20000);
  strictEqual(combos.length > 0, true);
  strictEqual(combos.every(c => c.total <= 20000 && c.products.length >= 2 && new Set(c.products.map(p => p.id)).size === c.products.length), true);
  strictEqual(combos[0]?.total, 17000);
});
test('combo totals use current sale prices without invented discounts', () => {
  strictEqual(buildGiftCombos([item('a', 15000, { sale_price: 12000 }), item('b', 8000)], 20000)[0]?.total, 20000);
});
test('combos exclude unavailable products and cannot fall back to a single item', () => {
  strictEqual(buildGiftCombos([item('a', 12000), item('b', 8000, { stock_status: 'out_of_stock' }), item('c', 8000, { stock_status: 'preorder' })], 20000).length, 0);
});
