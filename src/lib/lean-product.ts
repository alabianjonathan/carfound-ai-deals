import type { Product } from "./types";

/**
 * List-page product shapes: drop long descriptions, galleries, tags and display-only
 * fields so list HTML stays small on slow mobile networks.
 */
export function leanProduct<T extends Product>(p: T): T {
  const { updated_at: _updated, ...rest } = p;
  return {
    ...rest,
    description: null,
    images: [],
    tags: [],
    compatibility: p.compatibility.map((r) => ({ make_id: r.make_id, model_id: r.model_id, year_start: r.year_start, year_end: r.year_end, note: r.note })),
  } as unknown as T;
}

/** Card-only product (fit already decided on the server): name, price, image, stock and link data. */
export function cardProduct<T extends Product>(p: T): T {
  return { ...leanProduct(p), features: [], compatibility: [], fitment_notes: null };
}

/** Minimal card shape for list sections: only what ProductCard renders. */
export type CardItem = Pick<Product, "id" | "slug" | "name" | "price" | "sale_price" | "image" | "stock_status" | "fitment_type" | "pickup_today_available"> & { sale_ends_at?: string | null; installation_available?: boolean };

export function cardItem(p: Product): CardItem {
  const onSale = p.sale_price != null && !!p.sale_ends_at && Date.parse(p.sale_ends_at) > Date.now();
  return {
    id: p.id, slug: p.slug, name: p.name, price: p.price, image: p.image, stock_status: p.stock_status,
    fitment_type: p.fitment_type, pickup_today_available: p.pickup_today_available,
    // Old price only travels with a real, future sale end date.
    sale_price: onSale || (p.sale_price != null && !p.sale_ends_at) ? p.sale_price : null,
    ...(onSale ? { sale_ends_at: p.sale_ends_at ?? null } : {}),
    ...(p.installation_available ? { installation_available: true } : {}),
  };
}
