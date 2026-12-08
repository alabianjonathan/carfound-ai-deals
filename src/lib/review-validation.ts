import { z } from "zod";

export const reviewSchema = z.object({
  productId: z.string().uuid(), authorName: z.string().trim().min(2).max(60),
  authorEmail: z.string().trim().email().max(120).optional().or(z.literal("")),
  rating: z.number().int().min(1).max(5), title: z.string().trim().max(120).optional(),
  carModel: z.string().trim().min(2).max(100), body: z.string().trim().min(5).max(1500),
  photo: z.string().max(1_400_000).regex(/^[A-Za-z0-9+/]+={0,2}$/).optional(),
});

export function reviewRequestHref(phone: string, name: string, items: { name: string; slug: string }[]) {
  let digits = phone.replace(/[^0-9]/g, "");
  if (/^0\d{10}$/.test(digits)) digits = `234${digits.slice(1)}`;
  if (!/^\d{10,15}$/.test(digits) || !items.length) return null;
  const links = items.filter(i => /^[a-z0-9-]+$/.test(i.slug)).map(i => `${i.name.slice(0, 200)}: https://caraccessories.ng/product/${i.slug}#leave-review`);
  if (!links.length) return null;
  return `https://wa.me/${digits}?text=${encodeURIComponent(`Hi ${name.slice(0, 60)}, thank you for shopping with Carfanzy Accessories. How are your accessories working in your car? Please share your honest review and, if you like, a photo using the links below. Your feedback helps other drivers choose.\n\n${links.join("\n\n")}`)}`;
}