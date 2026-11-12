import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import type { CartDTO } from "./types";
import { canPurchase } from './gifts';

const token = z.string().uuid();

async function loadCart(sessionToken: string): Promise<CartDTO> {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { getCatalog } = await import("./catalog.server");
  const { effectivePrice } = await import("./format");
  const { data: session } = await supabaseAdmin.from("shopping_sessions").select("id").eq("session_token", sessionToken).maybeSingle();
  if (!session) return { items: [], subtotal: 0, count: 0 };
  const { data: cart } = await supabaseAdmin.from("carts").select("id").eq("session_id", session.id).maybeSingle();
  if (!cart) return { items: [], subtotal: 0, count: 0 };
  const { data: rows } = await supabaseAdmin.from("cart_items").select("id,product_id,quantity").eq("cart_id", cart.id).order("created_at");
  const cat = await getCatalog();
  const items = (rows ?? [])
    .map((r) => {
      const product = cat.products.find((p) => p.id === r.product_id);
      return product ? { id: r.id, product, quantity: r.quantity } : null;
    })
    .filter((x): x is NonNullable<typeof x> => x != null);
  const subtotal = items.reduce((s, it) => s + effectivePrice(it.product) * it.quantity, 0);
  return { items, subtotal, count: items.reduce((s, it) => s + it.quantity, 0) };
}

async function ensureCart(sessionToken: string) {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  let { data: session } = await supabaseAdmin.from("shopping_sessions").select("id").eq("session_token", sessionToken).maybeSingle();
  if (!session) {
    const { data, error } = await supabaseAdmin.from("shopping_sessions").insert({ session_token: sessionToken }).select("id").single();
    if (error) throw new Error(error.message);
    session = data;
  }
  let { data: cart } = await supabaseAdmin.from("carts").select("id").eq("session_id", session.id).maybeSingle();
  if (!cart) {
    const { data, error } = await supabaseAdmin.from("carts").insert({ session_id: session.id }).select("id").single();
    if (error) throw new Error(error.message);
    cart = data;
  }
  return cart.id;
}

export const getCart = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => z.object({ sessionToken: token }).parse(d))
  .handler(async ({ data }) => loadCart(data.sessionToken));

export const addToCart = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) =>
    z.object({ sessionToken: token, items: z.array(z.object({ productId: z.string().uuid(), quantity: z.number().int().min(1).max(20) })).min(1).max(30) }).parse(d),
  )
  .handler(async ({ data }): Promise<CartDTO> => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const cartId = await ensureCart(data.sessionToken);
    for (const it of data.items) {
      const { data: available, error: stockError } = await supabaseAdmin.from('products').select('is_active,stock_status').eq('id', it.productId).maybeSingle();
      if (stockError || !available || !canPurchase(available)) throw new Error('This item is unavailable. Please update your cart.');
      const { data: existing } = await supabaseAdmin.from("cart_items").select("id,quantity").eq("cart_id", cartId).eq("product_id", it.productId).maybeSingle();
      if (existing) {
        await supabaseAdmin.from("cart_items").update({ quantity: Math.min(20, existing.quantity + it.quantity) }).eq("id", existing.id);
      } else {
        await supabaseAdmin.from("cart_items").insert({ cart_id: cartId, product_id: it.productId, quantity: it.quantity });
      }
    }
    return loadCart(data.sessionToken);
  });

export const updateCartItem = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => z.object({ sessionToken: token, itemId: z.string().uuid(), quantity: z.number().int().min(0).max(20) }).parse(d))
  .handler(async ({ data }): Promise<CartDTO> => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const cartId = await ensureCart(data.sessionToken);
    if (data.quantity === 0) await supabaseAdmin.from("cart_items").delete().eq("id", data.itemId).eq("cart_id", cartId);
    else await supabaseAdmin.from("cart_items").update({ quantity: data.quantity }).eq("id", data.itemId).eq("cart_id", cartId);
    return loadCart(data.sessionToken);
  });

export const clearCart = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => z.object({ sessionToken: token }).parse(d))
  .handler(async ({ data }): Promise<CartDTO> => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const cartId = await ensureCart(data.sessionToken);
    await supabaseAdmin.from("cart_items").delete().eq("cart_id", cartId);
    return loadCart(data.sessionToken);
  });

export const saveSessionVehicle = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) =>
    z.object({ sessionToken: token, makeId: z.string().uuid().nullable(), modelId: z.string().uuid().nullable(), year: z.number().int().nullable(), budget: z.number().nullable().optional(), useCase: z.string().max(40).nullable().optional() }).parse(d),
  )
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    await ensureCart(data.sessionToken);
    await supabaseAdmin
      .from("shopping_sessions")
      .update({ make_id: data.makeId, model_id: data.modelId, year: data.year, budget: data.budget ?? null, use_case: data.useCase ?? null })
      .eq("session_token", data.sessionToken);
    return { ok: true };
  });
