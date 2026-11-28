import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { corporateSchema, orderSchema } from './gift-validation';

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
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    const reference = `GIFT-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
    const { error } = await supabaseAdmin.from('corporate_gift_enquiries').insert({ reference, name: data.name, contact: data.contact, quantity: data.quantity, budget_per_recipient: data.budgetPerRecipient, required_date: data.requiredDate, message: data.message || null });
    if (error) throw new Error('Your enquiry could not be saved. Please try again.');
    return { reference };
  });
export const saveOrderRequest = createServerFn({ method: 'POST' })
  .inputValidator((value: unknown) => orderSchema.parse(value))
  .handler(async ({ data }): Promise<SavedOrder> => {
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    const { data: session, error: sessionError } = await supabaseAdmin.from('shopping_sessions').select('id').eq('session_token', data.sessionToken).maybeSingle();
    if (sessionError || !session) throw new Error('Your shopping session is unavailable. Please refresh your cart.');
    const columns = 'reference,purchaser,delivery,gift,items,subtotal,created_at';
    const { data: previous, error: previousError } = await supabaseAdmin.from('order_requests').select(columns).eq('request_key', data.requestKey).eq('session_id', session.id).maybeSingle();
    if (previousError) throw new Error('Unable to check your order request.');
    if (previous) return previous as unknown as SavedOrder;
    const { data: cart, error: cartError } = await supabaseAdmin.from('carts').select('id').eq('session_id', session.id).single();
    if (cartError || !cart) throw new Error('Your cart is unavailable.');
    const { data: rows, error: rowsError } = await supabaseAdmin.from('cart_items').select('product_id,quantity').eq('cart_id', cart.id);
    if (rowsError || !rows?.length) throw new Error('Add an accessory before submitting your order.');
    // Read current stock/prices directly at checkout, not the catalogue cache.
    const { data: products, error: productsError } = await supabaseAdmin.from('products').select('id,name,slug,price,sale_price,sale_ends_at,is_active,stock_status').in('id', rows.map(r => r.product_id));
    if (productsError || !products) throw new Error('Unable to check current prices and stock.');
    const { effectivePrice } = await import('./format');
    const items = rows.map(r => {
      const p = products.find(p => p.id === r.product_id);
      if (!p || !p.is_active || p.stock_status === 'out_of_stock') throw new Error('An item is no longer available. Please update your cart.');
      return { productId: p.id, name: p.name, slug: p.slug, quantity: r.quantity, unitPrice: effectivePrice(p) };
    });
    const subtotal = items.reduce((sum, i) => sum + i.quantity * i.unitPrice, 0);
    const reference = `ORD-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
    const { data: saved, error } = await supabaseAdmin.from('order_requests').insert({ reference, request_key: data.requestKey, session_id: session.id, purchaser: data.purchaser, delivery: data.delivery, gift: data.gift.isGift ? data.gift : null, items, subtotal }).select(columns).single();
    if (error || !saved) throw new Error('Your order could not be saved. Please try again.');
    return saved as unknown as SavedOrder;
  });
export const getOrderRequest = createServerFn({ method: 'POST' })
  .inputValidator((value: unknown) => z.object({ sessionToken: z.string().uuid(), reference: z.string().max(40) }).parse(value))
  .handler(async ({ data }): Promise<SavedOrder | null> => {
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    const { data: session } = await supabaseAdmin.from('shopping_sessions').select('id').eq('session_token', data.sessionToken).maybeSingle();
    if (!session) return null;
    const { data: order, error } = await supabaseAdmin.from('order_requests').select('reference,purchaser,delivery,gift,items,subtotal,created_at').eq('session_id', session.id).eq('reference', data.reference).maybeSingle();
    if (error) throw new Error('Unable to retrieve your order request.');
    return order as unknown as SavedOrder | null;
  });
export const listGiftRequests = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const { data: allowed, error: roleError } = await context.supabase.rpc('has_role', { _user_id: context.userId, _role: 'admin' });
  if (roleError || !allowed) throw new Error('Forbidden');
  const [orders, enquiries] = await Promise.all([
    context.supabase.from('order_requests').select('*').order('created_at', { ascending: false }).limit(200),
    context.supabase.from('corporate_gift_enquiries').select('*').order('created_at', { ascending: false }).limit(200),
  ]);
  if (orders.error || enquiries.error) throw new Error('Unable to load requests.');
  return { orders: (orders.data ?? []) as unknown as (SavedOrder & { id: string; status: string })[], enquiries: enquiries.data ?? [] };
});