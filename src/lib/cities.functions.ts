import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import type { Category, Product } from "./types";
import type { CityMeta } from "./cities";

export interface CityData {
  meta: CityMeta;
  /** Popular in-stock products that can be delivered to this city. */
  products: Product[];
  /** Seat covers highlighted for this city (at least 5 when the catalogue allows). */
  seatCovers: Product[];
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

    // Categories this city buys most come first, so no two city pages open with the same grid.
    const rank = (p: Product) => {
      const i = meta.popular.indexOf(p.category_slug ?? "");
      return i === -1 ? meta.popular.length : i;
    };
    const byCity = [...ranked].sort((a, b) => rank(a) - rank(b));

    // One product per category first, so the grid shows the range rather than 12 seat covers.
    const seen = new Set<string>();
    const spread: Product[] = [];
    for (const p of byCity) {
      const key = p.category_slug ?? "other";
      if (seen.has(key)) continue;
      seen.add(key);
      spread.push(p);
    }
    const products = [...spread, ...byCity.filter((p) => !spread.includes(p))].slice(0, 12);

    // Seat covers get their own section on every city page, mixed across colours AND price points.
    const covers = ranked.filter((p) => p.category_slug === "seat-covers");
    const colorKey = (p: Product) => {
      const found = p.name.toLowerCase().match(/\b(black|grey|gray|ash|cream|beige|brown|coffee|red|white|blue|pink|apricot|orange)\b/g) ?? [];
      return found.length ? [...new Set(found)].sort().join("-") : "other";
    };
    // One cover per distinct colour combination first (so "Black & Cream" doesn't block pure Black).
    const colorSeen = new Set<string>();
    const byColor: Product[] = [];
    for (const p of covers) {
      const key = colorKey(p);
      if (colorSeen.has(key)) continue;
      colorSeen.add(key);
      byColor.push(p);
    }
    // Mix price points: alternate cheapest/priciest so budget and premium covers appear together.
    const byPrice = [...byColor].sort((a, b) => effectivePrice(a) - effectivePrice(b));
    const mixed: Product[] = [];
    let lo = 0;
    let hi = byPrice.length - 1;
    while (lo <= hi) {
      const cheap = byPrice[lo++];
      if (cheap) mixed.push(cheap);
      const pricey = byPrice[hi--];
      if (lo <= hi && pricey) mixed.push(pricey);
    }
    const seatCovers = [...mixed, ...covers.filter((p) => !byColor.includes(p))].slice(0, 6);

    const counts = new Map<string, number>();
    for (const p of available) if (p.category_slug) counts.set(p.category_slug, (counts.get(p.category_slug) ?? 0) + 1);
    const categories = cat.categories
      .map((c) => ({ category: c, count: counts.get(c.slug) ?? 0 }))
      .filter((c) => c.count > 0)
      .sort((a, b) => {
        const ra = meta.popular.indexOf(a.category.slug);
        const rb = meta.popular.indexOf(b.category.slug);
        if (ra !== rb) return (ra === -1 ? 99 : ra) - (rb === -1 ? 99 : rb);
        return b.count - a.count;
      });

    const prices = available.map((p) => effectivePrice(p));
    return { meta, products, seatCovers, categories, total: available.length, minPrice: prices.length ? Math.min(...prices) : 0 };
  });
