import type { Product } from "@/lib/types";

export const SITE_URL = "https://caraccessories.ng";

export function naira(n: number): string {
  return `₦${n.toLocaleString("en-NG")}`;
}

/** Compact, serializable shape of a product for MCP callers. */
export function productSummary(p: Product) {
  return {
    name: p.name,
    slug: p.slug,
    url: `${SITE_URL}/${p.slug}`,
    price: p.sale_price ?? p.price,
    price_display: naira(p.sale_price ?? p.price),
    was_price: p.sale_price ? p.price : null,
    currency: "NGN",
    category: p.category_name,
    brand: p.brand,
    stock_status: p.stock_status,
    fitment_type: p.fitment_type,
    image: p.image,
  };
}

export function productDetail(p: Product) {
  return {
    ...productSummary(p),
    description: p.description,
    features: p.features,
    sku: p.sku,
    images: p.images,
    fits: p.compatibility.map((c) => ({
      make: c.make_name ?? null,
      model: c.model_name ?? null,
      year_start: c.year_start,
      year_end: c.year_end,
      note: c.note,
    })),
  };
}

export function textResult(value: unknown) {
  return { content: [{ type: "text" as const, text: JSON.stringify(value, null, 2) }] };
}

export function errorResult(message: string) {
  return { content: [{ type: "text" as const, text: message }], isError: true as const };
}
