import { z } from 'zod';
export const giftSchema = z.object({
  isGift: z.boolean(), recipientName: z.string().trim().max(120), recipientPhone: z.string().trim().max(30),
  message: z.string().max(250), hidePrices: z.boolean(), contact: z.enum(['purchaser', 'recipient']),
}).refine(g => !g.isGift || g.contact !== 'recipient' || g.recipientPhone.length >= 7, { message: 'Add the recipient’s phone number for delivery coordination.' });
export const corporateSchema = z.object({
  name: z.string().trim().min(2).max(120), contact: z.string().trim().min(7).max(200),
  quantity: z.number().int().min(1).max(10000), budgetPerRecipient: z.number().positive().max(100000000),
  requiredDate: z.string().date(), message: z.string().trim().max(2000),
});
export const orderSchema = z.object({
  sessionToken: z.string().uuid(), requestKey: z.string().uuid(),
  purchaser: z.object({ firstName: z.string().trim().min(1).max(120), lastName: z.string().trim().min(1).max(120), email: z.string().email().max(200), phone: z.string().trim().min(7).max(30), referral: z.string().max(200) }),
  delivery: z.object({ method: z.enum(['pickup', 'delivery', 'waybill']), address: z.string().trim().max(400), city: z.string().trim().max(120), state: z.string().trim().max(120), instructions: z.string().max(2000) })
    .refine(d => d.method === 'pickup' || Boolean(d.address && d.city && d.state), { message: 'Complete your delivery address.' })
    .refine(d => d.method !== 'delivery' || d.state.toLowerCase() === 'lagos', { message: 'Home delivery is within Lagos only.' })
    .refine(d => d.method !== 'waybill' || d.state.toLowerCase() !== 'lagos', { message: 'Choose home delivery for Lagos.' }),
  gift: giftSchema,
});