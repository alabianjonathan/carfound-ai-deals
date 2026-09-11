import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import type { Category, Product } from "./types";
import type { CityMeta } from "./cities";

export interface CityData {
  meta: CityMeta;
  /** Popular in-stock products that can be delivered to this city. */
  products: Product[];
  categories: { category: Category; count: number }[];
  total: number;
  minPrice: number;
}

export const getCity = createServerFn({ method: "GET" })
  .inputValidator((d: unknown) => z.object({ slug: z.string().max(80) }).parse(d))
  .handler(async ({ data }): Promise<CityData | null> => {
    const { findCity } = await import("./cities");
    const { getCatalog } = await import("./catalog.server");
    const { effectivePrice } = await import("./format");
    const meta = findCity(data.slug);
    if (!meta) return null;

    const cat = await getCatalog();
    const available = cat.products.filter((p) => p.stock_status !== "out_of_stock");
    const ranked = [...available].sort((a, b) => (b.product_priority ?? 0) - (a.product_priority ?? 0) || effectivePrice(a) - effectivePrice(b));

    // One product per category first, so the grid shows the range rather than 12 seat covers.
    const seen = new Set<string>();
    const spread: Product[] = [];
    for (const p of ranked) {
      const key = p.category_slug ?? "other";
      if (seen.has(key)) continue;
      seen.add(key);
      spread.push(p);
    }
    const products = [...spread, ...ranked.filter((p) => !spread.includes(p))].slice(0, 12);

    const counts = new Map<string, number>();
    for (const p of available) if (p.category_slug) counts.set(p.category_slug, (counts.get(p.category_slug) ?? 0) + 1);
    const categories = cat.categories
      .map((c) => ({ category: c, count: counts.get(c.slug) ?? 0 }))
      .filter((c) => c.count > 0)
      .sort((a, b) => b.count - a.count);

    const prices = available.map((p) => effectivePrice(p));
    return { meta, products, categories, total: available.length, minPrice: prices.length ? Math.min(...prices) : 0 };
  });
