import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import type { FitVerdict, Product } from "./types";
import type { SeatColorMeta } from "./seat-colors";

export interface SeatColorData {
  meta: SeatColorMeta;
  products: (Product & { fit: FitVerdict })[];
  total: number;
  minPrice: number;
  maxPrice: number;
  installations: { id: string; title: string; cover: string; alt: string }[];
}

export interface SeatColorHubEntry {
  meta: SeatColorMeta;
  count: number;
  image: string | null;
  minPrice: number;
}

async function seatCovers() {
  const { getCatalog } = await import("./catalog.server");
  const cat = await getCatalog();
  return cat.products.filter((p) => p.category_slug === "seat-covers");
}

export const getSeatColor = createServerFn({ method: "GET" })
  .inputValidator((d: unknown) => z.object({ slug: z.string().max(80) }).parse(d))
  .handler(async ({ data }): Promise<SeatColorData | null> => {
    const { findSeatColor, matchesSeatColor } = await import("./seat-colors");
    const { effectivePrice } = await import("./format");
    const meta = findSeatColor(data.slug);
    if (!meta) return null;
    const all = await seatCovers();
    const picked = all
      .filter((p) => matchesSeatColor(p.name, meta))
      .sort((a, b) => effectivePrice(a) - effectivePrice(b))
      .map((p) => ({ ...p, fit: (p.fitment_type === "universal" ? "universal" : "unknown") as FitVerdict }));
    const prices = picked.map((p) => effectivePrice(p));
    const { SEAT_COLOR_GUIDES } = await import("./seat-color-guides");
    const keyword = SEAT_COLOR_GUIDES[meta.slug]?.installKeyword;
    let installations: { id: string; title: string; cover: string; alt: string }[] = [];
    if (keyword) {
      const { publicClient } = await import("./catalog.server");
      const r = await publicClient().from("installations").select("id,title,cover_small,cover_image,cover_alt")
        .eq("is_visible", true).ilike("category", "Seat covers%").ilike("title", `%${keyword}%`).order("display_order").limit(3);
      installations = (r.data ?? []).flatMap((x) => { const cover = x.cover_small ?? x.cover_image; return cover && x.cover_alt ? [{ id: x.id, title: x.title ?? x.cover_alt, cover, alt: x.cover_alt }] : []; });
    }
    return {
      meta,
      installations,
      products: picked,
      total: picked.length,
      minPrice: prices.length ? Math.min(...prices) : 0,
      maxPrice: prices.length ? Math.max(...prices) : 0,
    };
  });

export const getSeatColorHub = createServerFn({ method: "GET" }).handler(async (): Promise<SeatColorHubEntry[]> => {
  const { SEAT_COLORS, matchesSeatColor } = await import("./seat-colors");
  const { effectivePrice } = await import("./format");
  const all = await seatCovers();
  return SEAT_COLORS.map((meta) => {
    const items = all.filter((p) => matchesSeatColor(p.name, meta));
    const prices = items.map((p) => effectivePrice(p));
    return {
      meta,
      count: items.length,
      image: items.find((p) => p.image)?.image ?? null,
      minPrice: prices.length ? Math.min(...prices) : 0,
    };
  }).filter((e) => e.count > 0);
});
