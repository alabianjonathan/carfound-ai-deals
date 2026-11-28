import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import type { Category, FitVerdict, Product } from "./types";
import type { CollectionMeta } from "./collections";
import { renderLivePrices } from "./live-prices";

export interface CollectionData {
  meta: CollectionMeta;
  products: (Product & { fit: FitVerdict })[];
  total: number;
  categoryCounts: { category: Category; count: number }[];
  minPrice: number;
  maxPrice: number;
  specificCount: number;
}

export const getCollection = createServerFn({ method: "GET" })
  .inputValidator((d: unknown) => z.object({ slug: z.string().max(80) }).parse(d))
  .handler(async ({ data }): Promise<CollectionData | null> => {
    const { findCollection } = await import("./collections");
    const { getCatalog } = await import("./catalog.server");
    const { effectivePrice } = await import("./format");
    const meta = findCollection(data.slug);
    if (!meta) return null;
    const cat = await getCatalog();
    const spec = meta.spec;

    const tagPriority = (p: Product, slug: string) => p.tags.find((t) => t.slug === slug)?.priority ?? 999;
    const mustHave = (p: Product) => tagPriority(p, "must-have");
    const nameHas = (p: Product, kws: string[]) => {
      const n = p.name.toLowerCase();
      const idx = kws.findIndex((k) => n.includes(k));
      return idx === -1 ? 999 : idx;
    };

    let picked: (Product & { fit: FitVerdict })[] = [];

    if (spec.kind === "tpe-mats") {
      picked = cat.products
        .filter((p) => p.category_slug === "car-floor-mats" && /\btpe\b/i.test(p.name))
        .sort((a, b) => a.name.localeCompare(b.name))
        .map((p) => ({ ...p, fit: "unknown" as FitVerdict }));
    } else if (spec.kind === "leather-mats") {
      picked = cat.products
        .filter((p) => p.category_slug === "car-floor-mats" && /double/i.test(p.name) && !/\btpe\b/i.test(p.name))
        .sort((a, b) => a.name.localeCompare(b.name))
        .map((p) => ({ ...p, fit: "unknown" as FitVerdict }));
    } else if (spec.kind === "name") {
      const re = new RegExp(spec.pattern, "i");
      picked = cat.products
        .filter((p) => re.test(p.name))
        .sort((a, b) => a.name.localeCompare(b.name))
        .map((p) => ({ ...p, fit: (p.fitment_type === "universal" ? "universal" : "unknown") as FitVerdict }));
    } else if (spec.kind === "categories") {
      picked = cat.products
        .filter((p) => spec.categories.includes(p.category_slug ?? ""))
        .sort((a, b) => nameHas(a, spec.boost ?? []) - nameHas(b, spec.boost ?? []) || mustHave(a) - mustHave(b))
        .map((p) => ({ ...p, fit: p.fitment_type === "universal" ? "universal" : "unknown" }));
    } else if (spec.kind === "tag") {
      picked = cat.products
        .filter((p) => p.tags.some((t) => t.slug === spec.tag))
        .sort((a, b) => tagPriority(a, spec.tag) - tagPriority(b, spec.tag) || mustHave(a) - mustHave(b))
        // Spread categories so the top of the page isn't 20 seat covers.
        .filter((p, i, arr) => i < 6 || arr.findIndex((q) => q.category_id === p.category_id) === i || arr.filter((q, j) => j < i && q.category_id === p.category_id).length < 3)
        .map((p) => ({ ...p, fit: p.fitment_type === "universal" ? "universal" : "unknown" }));
    } else if (spec.kind === "budget") {
      picked = cat.products
        .filter((p) => effectivePrice(p) <= spec.max)
        .sort((a, b) => mustHave(a) - mustHave(b) || tagPriority(a, "new-car") - tagPriority(b, "new-car") || effectivePrice(a) - effectivePrice(b))
        .map((p) => ({ ...p, fit: p.fitment_type === "universal" ? "universal" : "unknown" }));
    } else if (spec.kind === "make") {
      const make = cat.makes.find((m) => m.slug === spec.makeSlug);
      if (!make) return null;
      const specific = cat.products
        .filter((p) => p.fitment_type !== "universal" && p.compatibility.some((c) => c.make_id === make.id))
        .sort((a, b) => mustHave(a) - mustHave(b) || effectivePrice(a) - effectivePrice(b))
        .map((p) => ({ ...p, fit: "fits" as FitVerdict }));
      const universal = cat.products
        .filter((p) => p.fitment_type === "universal" && mustHave(p) <= 60)
        .sort((a, b) => mustHave(a) - mustHave(b))
        .filter((p, i, arr) => arr.findIndex((q) => q.category_id === p.category_id) === i)
        .map((p) => ({ ...p, fit: "universal" as FitVerdict }));
      picked = [...specific, ...universal];
    } else if (spec.kind === "body") {
      const modelIds = new Set(cat.models.filter((m) => spec.bodyTypes.includes(m.body_type)).map((m) => m.id));
      const bodyKw = spec.bodyTypes.includes("sedan") ? ["five-seater", "5 seater", "universal", "full coverage"] : ["7 seater", "suv", "jeep", "land cruiser", "range rover", "full coverage", "cars and suvs"];
      const specific = cat.products
        .filter((p) => p.fitment_type !== "universal" && p.compatibility.some((c) => c.model_id && modelIds.has(c.model_id)))
        .sort((a, b) => nameHas(a, bodyKw) - nameHas(b, bodyKw) || mustHave(a) - mustHave(b) || effectivePrice(a) - effectivePrice(b))
        .map((p) => ({ ...p, fit: "fits" as FitVerdict }));
      const universal = cat.products
        .filter((p) => p.fitment_type === "universal" && (mustHave(p) <= 60 || nameHas(p, bodyKw) < 999))
        .sort((a, b) => mustHave(a) - mustHave(b) || nameHas(a, bodyKw) - nameHas(b, bodyKw))
        .filter((p, i, arr) => arr.filter((q, j) => j < i && q.category_id === p.category_id).length < 3)
        .map((p) => ({ ...p, fit: "universal" as FitVerdict }));
      picked = [...specific, ...universal];
    } else {
      const kwScore = (p: Product) => nameHas(p, spec.keywords);
      const inCat = (p: Product) => (spec.categories ?? []).includes(p.category_slug ?? "");
      const hasTag = (p: Product) => (spec.tags ?? []).some((t) => p.tags.some((x) => x.slug === t));
      picked = cat.products
        .filter((p) => kwScore(p) < 999 || inCat(p) || false)
        .sort((a, b) => kwScore(a) - kwScore(b) || (hasTag(a) ? 0 : 1) - (hasTag(b) ? 0 : 1) || mustHave(a) - mustHave(b))
        // Cap per category only to spread multi-category lists; a single-category
        // list (e.g. leather seat covers) must keep every match up to `limit`.
        .filter((p, i, arr) => new Set(arr.map((q) => q.category_id)).size <= 1 || arr.filter((q, j) => j < i && q.category_id === p.category_id).length < 5)
        .map((p) => ({ ...p, fit: p.fitment_type === "universal" ? "universal" : "unknown" }));
    }

    const total = picked.length;
    const products = picked.slice(0, meta.limit);
    const prices = products.map((p) => effectivePrice(p));
    const categoryCounts = cat.categories
      .map((category) => ({ category, count: picked.filter((p) => p.category_id === category.id).length }))
      .filter((c) => c.count > 0);
    return {
      meta: { ...meta, seoTitle: renderLivePrices(meta.seoTitle, cat.products), description: renderLivePrices(meta.description, cat.products), intro: renderLivePrices(meta.intro, cat.products) },
      products,
      total,
      categoryCounts,
      minPrice: prices.length ? Math.min(...prices) : 0,
      maxPrice: prices.length ? Math.max(...prices) : 0,
      specificCount: products.filter((p) => p.fit === "fits").length,
    };
  });
