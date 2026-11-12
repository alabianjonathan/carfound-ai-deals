import type { Product, VehicleSelection } from './types';
import { effectivePrice } from './format';
import { clientFit } from './fit';

export const GIFT_BUDGETS = [
  { value: 'all', label: 'All budgets' },
  { value: '20000', label: 'Up to ₦20,000' },
  { value: '50000', label: 'Up to ₦50,000' },
  { value: '100000', label: 'Up to ₦100,000' },
  { value: '150000', label: 'Up to ₦150,000' },
  { value: '200000', label: 'Up to ₦200,000' },
] as const;
export const GIFT_OCCASIONS = ['Birthday', 'New Car', 'Christmas'] as const;
export type GiftDetails = { isGift: boolean; recipientName: string; recipientPhone: string; message: string; hidePrices: boolean; contact: 'purchaser' | 'recipient' };
export const EMPTY_GIFT: GiftDetails = { isGift: false, recipientName: '', recipientPhone: '', message: '', hidePrices: false, contact: 'purchaser' };
export function budgetMatches(price: number, budget: string) {
  switch (budget) {
    case 'under20': return price < 20000;
    case '20to50': return price >= 20000 && price < 50000;
    case '50to100': return price >= 50000 && price < 100000;
    case '100plus': return price >= 100000;
    default: return true;
  }
}
export function giftGroup(p: Product): 'care' | 'everyday' | 'interior' | null {
  if (/cleaning|car-care/.test(p.category_slug ?? '') || /wash|microfi[br]re|cleaner|polish|wax/i.test(p.name)) return 'care';
  if (/air-fresheners|phone-holders|car-organizers/.test(p.category_slug ?? '') || /phone holder|charger|organizer|organiser|air freshener/i.test(p.name)) return 'everyday';
  if (/seat-covers|car-floor-mats|steering-wheel-covers|dashboard-covers/.test(p.category_slug ?? '') || /steering.*cover|dashboard.*cover/i.test(p.name)) return 'interior';
  return null;
}
export function giftChecks(p: Product) {
  if (/charger|charging|phone holder|carplay|android|bluetooth/i.test(`${p.name} ${p.features.join(' ')}`)) return 'phone';
  if (p.fitment_type !== 'universal' || /seat cover|floor mat|steering.*cover|dashboard.*cover/i.test(p.name)) return 'vehicle';
  return 'simple';
}
export function giftGuidance(p: Product, vehicle: VehicleSelection | null = null): string {
  const purpose = giftGroup(p) === 'care' ? 'For routine car care.' : giftGroup(p) === 'everyday' ? 'For everyday drives.' : 'For a refreshed interior.';
  const checks = giftChecks(p);
  if (checks === 'phone') return `${purpose} Check phone size, connector and charging requirements on the product page.`;
  if (checks === 'vehicle') {
    const fit = vehicle?.year != null ? clientFit(p, vehicle) : 'unknown';
    return `${purpose} ${fit === 'fits' ? 'Catalogue fitment matches the selected car; check listed fitment notes.' : 'Confirm fit before ordering.'}`;
  }
  return `${purpose} ${p.fitment_type === 'universal' ? 'Catalogue lists universal fit; check the product’s usage requirements.' : 'Confirm fit before ordering.'}`;
}
export function filterGifts(products: Product[], options: { budget: string; occasion: string; group: string; vehicle?: VehicleSelection | null; simple?: boolean }) {
  return products.filter(p => giftGroup(p) != null && budgetMatches(effectivePrice(p), options.budget))
    .filter(p => options.group === 'all' || giftGroup(p) === options.group)
    .filter(p => options.occasion !== 'New Car' || giftGroup(p) !== 'interior' || p.tags.some(t => t.slug === 'new-car') || /floor mat/i.test(p.name))
    .filter(p => options.occasion !== 'Birthday' || giftGroup(p) !== 'interior' || /seat cover|steering.*cover/i.test(p.name))
    .filter(p => options.occasion !== 'Christmas' || giftGroup(p) !== 'interior' || p.fitment_type === 'universal')
    .filter(p => !options.vehicle || clientFit(p, options.vehicle) !== 'not_compatible')
    .sort((a, b) => {
      const stock = Number(b.stock_status !== 'out_of_stock') - Number(a.stock_status !== 'out_of_stock');
      const simplicity = options.simple ? Number(giftChecks(a) !== 'simple') - Number(giftChecks(b) !== 'simple') : 0;
      const fit = options.vehicle ? Number(clientFit(b, options.vehicle) === 'fits') - Number(clientFit(a, options.vehicle) === 'fits') : 0;
      return stock || simplicity || fit || effectivePrice(a) - effectivePrice(b) || a.slug.localeCompare(b.slug);
    });
}
export function giftWhatsAppMessage(budget: string, occasion: string, vehicle: VehicleSelection | null) {
  const label = GIFT_BUDGETS.find(b => b.value === budget)?.label ?? 'Not sure';
  return `Hi, I’m looking for a car accessories gift. My budget is ${label}. The occasion is ${occasion || 'Not sure'}. Car details: ${vehicle ? `${vehicle.makeName} ${vehicle.modelName} ${vehicle.year ?? 'year not sure'}` : 'Not sure'}. Please help me choose.`;
}
export function packingSlipItems<T extends { name: string; quantity: number; unitPrice: number }>(items: T[], hidePrices: boolean) {
  return items.map(i => hidePrices ? { name: i.name, quantity: i.quantity } : { name: i.name, quantity: i.quantity, unitPrice: i.unitPrice });
}
export function canPurchase(product: { is_active?: boolean; stock_status: string }) {
  return product.is_active !== false && product.stock_status !== 'out_of_stock';
}

export type GiftCombo = { id: string; products: Product[]; total: number; budget: number; name: string };
export function giftBudgetLimit(value: string): number | null {
  const legacy: Record<string, number> = { under20: 20000, '20to50': 50000, '50to100': 100000, '100plus': 200000 };
  if (legacy[value]) return legacy[value];
  const amount = Number(value);
  return Number.isFinite(amount) && amount > 0 && amount <= 1000000 ? amount : null;
}

export function giftItemKind(p: Product): string {
  const text = `${p.category_slug ?? ''} ${p.name}`;
  if (/air.?freshener|fragrance|perfume/i.test(text)) return 'air-freshener';
  if (/floor.?mat|foot.?mat|car.?mat/i.test(text)) return 'floor-mat';
  if (/seat.?cover/i.test(text)) return 'seat-cover';
  if (/steering.*cover/i.test(text)) return 'steering-cover';
  if (/dashboard.*cover/i.test(text)) return 'dashboard-cover';
  if (/phone.?holder/i.test(text)) return 'phone-holder';
  return p.id;
}

/** Revalidate each replacement against the whole visible selection, not just its price. */
export function swapGiftCombo(combo: GiftCombo, outgoingId: string, replacement: Product, otherProducts: Product[] = [], vehicle: VehicleSelection | null = null): GiftCombo | null {
  if (!combo.products.some(p => p.id === outgoingId) || replacement.id === outgoingId || !giftGroup(replacement) || !canPurchase(replacement) || replacement.stock_status === 'preorder' || effectivePrice(replacement) <= 0) return null;
  if (otherProducts.some(p => p.id === replacement.id) || (vehicle && clientFit(replacement, vehicle) === 'not_compatible')) return null;
  const products = combo.products.map(p => p.id === outgoingId ? replacement : p);
  if (new Set(products.map(p => p.id)).size !== products.length || new Set(products.map(giftItemKind)).size !== products.length) return null;
  if ((combo.budget === 150000 || combo.budget === 200000) && products.filter(p => giftItemKind(p) === 'seat-cover').length !== 1) return null;
  const total = products.reduce((sum, p) => sum + effectivePrice(p), 0);
  if (!Number.isFinite(total) || total > combo.budget) return null;
  const groups = new Set(products.map(giftGroup));
  const first = products[0];
  if (!first) return null;
  const name = combo.budget === 150000 || combo.budget === 200000 ? 'Seat cover gift combo' : groups.size !== 1 ? 'Everyday car gift combo' : giftGroup(first) === 'care' ? 'Car care gift combo' : giftGroup(first) === 'interior' ? 'Interior upgrade combo' : 'Daily drive gift combo';
  return { ...combo, products, total, name };
}

/** No repeated products across results, or alternative versions of an accessory inside a combo. */
export function buildGiftCombos(products: Product[], budget: number, limit = 6): GiftCombo[] {
  if (!Number.isFinite(budget) || budget <= 0) return [];
  const seen = new Set<string>();
  const eligible = products.filter(p => {
    if (seen.has(p.id) || !canPurchase(p) || p.stock_status === 'preorder' || effectivePrice(p) <= 0 || effectivePrice(p) >= budget) return false;
    seen.add(p.id); return true;
  });
  const requiresSeatCover = budget === 150000 || budget === 200000;
  const rank = (a: GiftCombo, b: GiftCombo) => b.total - a.total || b.products.length - a.products.length || a.id.localeCompare(b.id);
  const results: GiftCombo[] = [];
  const used = new Set<string>();
  while (results.length < limit) {
    const available = eligible.filter(p => !used.has(p.id));
    const covers = available.filter(p => giftItemKind(p) === 'seat-cover');
    if (requiresSeatCover && covers.length === 0) break;
    const extras = requiresSeatCover ? available.filter(p => giftItemKind(p) !== 'seat-cover') : available;
    const candidates = extras.length <= 40 ? extras : Array.from({ length: 40 }, (_, i) => extras[Math.floor(i * (extras.length - 1) / 39)]).filter((p): p is Product => p != null);
    const best: { value: GiftCombo | null } = { value: null };
    const visit = (start: number, selected: Product[], total: number) => {
      if (selected.length >= 2) {
        const first = selected[0];
        if (!first) return;
        const groups = new Set(selected.map(giftGroup));
        const name = requiresSeatCover ? 'Seat cover gift combo' : groups.size !== 1 ? 'Everyday car gift combo' : giftGroup(first) === 'care' ? 'Car care gift combo' : giftGroup(first) === 'interior' ? 'Interior upgrade combo' : 'Daily drive gift combo';
        const combo = { id: selected.map(p => p.id).sort().join(':'), products: selected, total, budget, name };
        if (!best.value || rank(combo, best.value) < 0) best.value = combo;
      }
      if (selected.length === 4) return;
      for (let i = start; i < candidates.length; i++) {
        const p = candidates[i];
        if (!p || selected.some(other => giftItemKind(other) === giftItemKind(p))) continue;
        const next = total + effectivePrice(p);
        if (next <= budget) visit(i + 1, [...selected, p], next);
      }
    };
    if (requiresSeatCover) covers.forEach(p => visit(0, [p], effectivePrice(p)));
    else visit(0, [], 0);
    const chosen = best.value;
    if (!chosen) break;
    results.push(chosen);
    chosen.products.forEach(p => used.add(p.id));
  }
  return results;
}