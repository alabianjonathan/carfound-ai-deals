import type { Product, VehicleSelection } from './types';
import { effectivePrice } from './format';
import { clientFit } from './fit';

export const GIFT_BUDGETS = [
  { value: 'all', label: 'All budgets' },
  { value: 'under20', label: 'Under ₦20,000' },
  { value: '20to50', label: '₦20,000–₦50,000' },
  { value: '50to100', label: '₦50,000–₦100,000' },
  { value: '100plus', label: '₦100,000 and above' },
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