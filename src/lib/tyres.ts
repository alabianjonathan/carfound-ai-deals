import type { TyreFitment, TyreListing, TyreSnapshot, TyreTier } from "./tyres.functions";
import { formatNaira } from "./format";
import { SITE_URL } from "./seo";

export const TYRE_WHATSAPP = "2348167386753";

export const TIER_LABEL: Record<TyreTier, string> = {
  premium: "Premium",
  mid: "Mid-range",
  budget: "Budget",
  tokunbo: "Tokunbo",
};

export const TIER_ORDER: TyreTier[] = ["premium", "mid", "budget", "tokunbo"];

/** Product-style name for a single tyre listing. */
export function tyreName(t: TyreListing) {
  return `${t.brandName} ${t.size}${t.tier === "tokunbo" ? " Tokunbo" : ""} Tyre`;
}

/** Tyre landing pages use the clean slug, e.g. /car-tyres/michelin. Old "-tyres" addresses 301 here. */
export function tyreUrlSlug(slug: string) {
  return slug;
}

/** Read a /car-tyres/{slug} address back to its underlying brand, size or make slug. */
export function baseTyreSlug(param: string) {
  return param.trim().toLowerCase().replace(/-tyres$/, "");
}

/** A single tyre lives at /car-tyres/{brand}-tyres/{size}. */
export function findListing(snap: TyreSnapshot, brandSlug: string, sizeSlug: string) {
  const b = baseTyreSlug(brandSlug);
  return snap.listings.find((t) => t.brandSlug === b && t.sizeSlug === sizeSlug) ?? null;
}

/** "225/65 R17" → "225-65-r17"; also accepts loose user input like "225 65 17" or "225/65R17". */
export function tyreSizeSlug(input: string): string | null {
  const m = input.trim().toLowerCase().match(/(\d{3})\s*[/\-\s]?\s*(\d{2})\s*[/\-\s]?\s*r?\s*(\d{2})/);
  if (!m) return null;
  return `${m[1]}-${m[2]}-r${m[3]}`;
}

export function priceRange(t: TyreListing) {
  return t.priceTo && t.priceTo > t.priceFrom ? `${formatNaira(t.priceFrom)} – ${formatNaira(t.priceTo)}` : formatNaira(t.priceFrom);
}

export function quoteHref(text: string) {
  return `https://wa.me/${TYRE_WHATSAPP}?text=${encodeURIComponent(text)}`;
}

export function tyreQuoteHref(t: TyreListing, vehicle?: string) {
  return quoteHref(
    `Hello CarAccessories.ng, I'd like today's price for ${t.brandName} ${t.size}${t.condition === "tokunbo" ? " (tokunbo)" : ""}${vehicle ? ` for my ${vehicle}` : ""}. How many do you have in stock?\n${SITE_URL}/car-tyres/${tyreUrlSlug(t.brandSlug)}/${t.sizeSlug}`,
  );
}

export function sortListings(items: TyreListing[]) {
  return [...items].sort((a, b) => TIER_ORDER.indexOf(a.tier) - TIER_ORDER.indexOf(b.tier) || a.priceFrom - b.priceFrom || a.brandName.localeCompare(b.brandName));
}

/** Cheapest listing in a set — used for "from ₦x" copy. */
export function cheapest(items: TyreListing[]) {
  return items.reduce<TyreListing | null>((min, t) => (!min || t.priceFrom < min.priceFrom ? t : min), null);
}

export interface TyreModel {
  makeSlug: string;
  makeName: string;
  modelSlug: string;
  modelName: string;
  yearStart: number;
  yearEnd: number;
  sizes: { size: string; slug: string; isDefault: boolean }[];
}

export function groupModels(fitments: TyreFitment[]): TyreModel[] {
  const map = new Map<string, TyreModel>();
  for (const f of fitments) {
    const key = `${f.makeSlug}/${f.modelSlug}`;
    let m = map.get(key);
    if (!m) {
      m = { makeSlug: f.makeSlug, makeName: f.makeName, modelSlug: f.modelSlug, modelName: f.modelName, yearStart: f.yearStart, yearEnd: f.yearEnd, sizes: [] };
      map.set(key, m);
    }
    m.yearStart = Math.min(m.yearStart, f.yearStart);
    m.yearEnd = Math.max(m.yearEnd, f.yearEnd);
    if (!m.sizes.some((s) => s.slug === f.sizeSlug)) m.sizes.push({ size: f.size, slug: f.sizeSlug, isDefault: f.isDefault });
  }
  return [...map.values()].sort((a, b) => a.makeName.localeCompare(b.makeName) || a.modelName.localeCompare(b.modelName));
}

export function makesFrom(fitments: TyreFitment[]) {
  const map = new Map<string, { slug: string; name: string; models: number }>();
  for (const m of groupModels(fitments)) {
    const e = map.get(m.makeSlug) ?? { slug: m.makeSlug, name: m.makeName, models: 0 };
    e.models += 1;
    map.set(m.makeSlug, e);
  }
  return [...map.values()].sort((a, b) => b.models - a.models || a.name.localeCompare(b.name));
}

/** Sizes that fit a model, honouring the selected year when given. */
export function sizesForModel(fitments: TyreFitment[], makeSlug: string, modelSlug: string, year?: number | null) {
  return fitments
    .filter((f) => f.makeSlug === makeSlug && f.modelSlug === modelSlug && (year == null || (year >= f.yearStart && year <= f.yearEnd)))
    .sort((a, b) => Number(b.isDefault) - Number(a.isDefault) || a.sortOrder - b.sortOrder);
}

/** What kind of page a /car-tyres/{slug} address is. */
export function resolveTyreSlug(snap: TyreSnapshot, param: string) {
  const slug = baseTyreSlug(param);
  const size = snap.sizes.find((s) => s.slug === slug);
  if (size) return { kind: "size" as const, size };
  const brand = snap.brands.find((b) => b.slug === slug);
  if (brand) return { kind: "brand" as const, brand };
  const make = makesFrom(snap.fitments).find((m) => m.slug === slug);
  if (make) return { kind: "make" as const, make };
  return null;
}
