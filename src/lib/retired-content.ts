import { PRODUCT_SLUG_REDIRECTS } from "./product-redirects";

/** Retired detail URLs redirect and must not be submitted or linked as products. */
export const RETIRED_TYRE_PRODUCTS = new Set([
  "12v-portable-tyre-inflator",
  "adexin-tyre-polish",
  "caltucus-aluminium-tyre-valve-caps-4pcs",
  "digital-lcd-tyre-pressure-gauge",
  "kashemano-70pc-tubeless-tyre-repair-kit",
]);

export const RETIRED_TYRE_ARTICLES = new Set([
  "5-best-car-tyres-in-nigeria-prices-and-why-we-rate-them",
  "how-to-use-a-portable-tyre-inflator",
  "tokunbo-tyres-prices-in-nigeria-how-to-buy-quality-used-tyres",
  "tyre-prices-in-nigeria-by-size",
]);

export function indexableProductEntries<T extends { slug: string }>(entries: T[]): T[] {
  return entries.filter((entry) => !RETIRED_TYRE_PRODUCTS.has(entry.slug) && !PRODUCT_SLUG_REDIRECTS[entry.slug]);
}

export function indexableBlogEntries<T extends { slug: string }>(entries: T[]): T[] {
  return entries.filter((entry) => !RETIRED_TYRE_ARTICLES.has(entry.slug));
}