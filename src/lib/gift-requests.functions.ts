import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { corporateSchema } from './gift-validation';

export type SavedOrder = {
  reference: string; purchaser: { firstName: string; lastName: string; email: string; phone: string; referral: string };
  delivery: { method: string; address: string; city: string; state: string; instructions: string };
  gift: import('./gifts').GiftDetails | null;
  items: { productId: string; name: string; slug: string; quantity: number; unitPrice: number }[];
  subtotal: number; created_at: string;
};
export const getGiftCatalog = createServerFn({ method: 'GET' }).handler(async () => {
  const { getCatalog } = await import('./catalog.server');
  const { giftGroup } = await import('./gifts');
  const cat = await getCatalog();
  return { products: cat.products.filter(p => giftGroup(p) != null), makes: cat.makes, models: cat.models };
});
export const createCorporateGiftEnquiry = createServerFn({ method: 'POST' })
  .inputValidator((value: unknown) => corporateSchema.parse(value))
  .handler(async ({ data }) => {
    const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Lagos' }).format(new Date());
    if (data.requiredDate < today) throw new Error('Choose today or a future required date. Availability will be confirmed separately.');
    const reference = `GIFT-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
    return { reference };
  });
