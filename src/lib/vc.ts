import type { Category, Product, VehicleModel, VehicleSelection } from "./types";
import { effectivePrice, formatNaira } from "./format";

/**
 * Vehicle × category programmatic SEO engine — shared, browser-safe helpers.
 *
 * URLs: /{cat-prefix}/{make}-{model}[-{year}]  e.g. /car-floor-mats/lexus-rx350-2010
 * Category prefixes are short aliases; each maps to a real category slug.
 */

/**
 * URL prefix per category slug. The prefix always equals the parent category
 * slug so a vehicle page sits under its real category (e.g.
 * /car-electronics/toyota-camry). Short legacy prefixes live in
 * CATEGORY_ALIASES below and 301-redirect here.
 */
export const CATEGORY_PREFIX: Record<string, string> = {
  "car-floor-mats": "car-floor-mats",
  "seat-covers": "seat-covers",
  "steering-covers": "steering-covers",
  "car-electronics": "car-electronics",
  "emergency-kits": "emergency-kits",
  "safety-accessories": "safety-accessories",
  "air-fresheners": "air-fresheners",
  "phone-holders": "phone-holders",
  "car-care": "car-care",
  "cleaning-products": "cleaning-products",
  "car-organizers": "car-organizers",
  "interior-accessories": "interior-accessories",
  "exterior-accessories": "exterior-accessories",
  "comfort-accessories": "comfort-accessories",
};


/** Extra accepted prefixes (aliases) that 301-redirect to the canonical prefix. */
export const CATEGORY_ALIASES: Record<string, string> = {
  "floor-mats": "car-floor-mats",
  mats: "car-floor-mats",
  "car-mats": "car-floor-mats",
  "car-floor-mats": "car-floor-mats",
  "dash-cams": "car-electronics",
  "car-electronics": "car-electronics",
  safety: "safety-accessories",
  "safety-accessories": "safety-accessories",
  "emergency-kits": "emergency-kits",
  "seat-covers": "seat-covers",
  "steering-covers": "steering-covers",
  "air-fresheners": "air-fresheners",
  "phone-holders": "phone-holders",
  "car-care": "car-care",
  cleaning: "cleaning-products",
  "cleaning-products": "cleaning-products",
  organizers: "car-organizers",
  "car-organizers": "car-organizers",
  interior: "interior-accessories",
  "interior-accessories": "interior-accessories",
  exterior: "exterior-accessories",
  "exterior-accessories": "exterior-accessories",
  comfort: "comfort-accessories",
  "comfort-accessories": "comfort-accessories",
};

export function vcPath(categorySlug: string, vehicle: { makeSlug: string; modelSlug: string; year?: number | null }): string | null {
  const prefix = CATEGORY_PREFIX[categorySlug];
  if (!prefix) return null;
  return `/${prefix}/${vehicle.makeSlug}-${vehicle.modelSlug}${vehicle.year ? `-${vehicle.year}` : ""}`;
}

/** Split "lexus-rx350-2010" → { vehicleKey: "lexus-rx350", year: 2010 } */
export function parseVehicleParam(param: string): { vehicleKey: string; year: number | null } {
  const m = param.match(/^(.*)-((?:19|20)\d{2})$/);
  if (!m) return { vehicleKey: param, year: null };
  return { vehicleKey: m[1]!, year: Number(m[2]) };
}

/** True when at least one vehicle-specific product in this category bounds years (year pages add info). */
export function categoryHasYearBounds(products: Product[], modelId: string, makeId: string): boolean {
  return products.some((p) =>
    p.compatibility.some(
      (c) =>
        c.make_id === makeId &&
        (c.model_id == null || c.model_id === modelId) &&
        (c.year_start != null || c.year_end != null),
    ),
  );
}

/** Seat-cover pages may use stocked universal-fit covers; other categories require an exact fit. */
export function categorySupportsUniversalVehiclePage(categorySlug: string): boolean {
  return categorySlug === "seat-covers";
}

/** Does this product's stored compatibility cover make/model (and year, when given)? */
export function productFitsVehicle(p: Product, makeId: string, modelId: string, year: number | null): boolean {
  if (p.fitment_status === "confirm_before_ordering") return false;
  if (p.fitment_status === "universal" || p.fitment_type === "universal") return false;
  const rows = p.compatibility;
  if (rows.length === 0) return false;
  const makeRows = rows.filter((r) => r.make_id === makeId);
  if (makeRows.length === 0) return false;
  if (p.fitment_type === "make_specific") return true;
  const modelRows = makeRows.filter((r) => r.model_id == null || r.model_id === modelId);
  if (modelRows.length === 0) return false;
  if (year == null) return true;
  return modelRows.some((r) => (r.year_start == null || year >= r.year_start) && (r.year_end == null || year <= r.year_end));
}

/**
 * Years within the model range that actually have something to show — so year
 * chips and sitemap entries never point at a dead "no page" combination.
 */
export function eligibleYears(
  productsInCategory: Product[],
  opts: { makeId: string; modelId: string; yearStart: number; yearEnd: number; supportsUniversal: boolean },
): number[] {
  if (!categoryHasYearBounds(productsInCategory, opts.modelId, opts.makeId)) return [];
  const hasUniversal =
    opts.supportsUniversal &&
    productsInCategory.some((p) => p.fitment_status === "universal" || p.fitment_type === "universal");
  const years: number[] = [];
  for (let y = opts.yearEnd; y >= opts.yearStart; y--) {
    if (hasUniversal || productsInCategory.some((p) => productFitsVehicle(p, opts.makeId, opts.modelId, y))) years.push(y);
  }
  return years;
}

/** Practical benefit copy per category — factual, no unsupported safety claims. */
const WHY_SPECIFIC: Record<string, string[]> = {
  "car-floor-mats": [
    "Coverage shaped to the footwells of your exact model, not a one-size mat that slides around",
    "Raised edges and retention points stay in place and protect the original carpet",
    "Easier installation — no trimming or forcing a universal mat to fit",
    "Simple to remove, wash and refit when cleaning",
  ],
  "seat-covers": [
    "Cut for your seat shape and seating configuration (5-seater vs 7-seater)",
    "Headrests, seatbelts and controls remain accessible",
    "Neater, more factory-looking finish than loose universal covers",
  ],
  "car-electronics": [
    "Screen sizes and mounting points that suit your dashboard layout",
    "Cleaner installation with less visible wiring",
  ],
};

export interface VehicleCategoryData {
  category: Category;
  vehicle: VehicleSelection;
  model: VehicleModel;
  /** Vehicle/make-specific products in this category that fit. */
  specific: Product[];
  /** Universal-fit products in this category (shown after the specific ones). */
  universal: Product[];
  /** Other categories with products for this vehicle — for internal linking. */
  otherCategories: { category: Category; count: number; path: string }[];
  /** Other vehicles with products in this category — for internal linking. */
  otherVehicles: { label: string; path: string }[];
  /** Year-bounded fitment exists, so per-year pages add value. */
  hasYearBounds: boolean;
  /** Years we actually have products for — the only years linked as chips. */
  availableYears: number[];
}

export function vcTitle(d: VehicleCategoryData): string {
  const v = d.vehicle;
  const name = `${v.year ? `${v.year} ` : ""}${v.makeName} ${v.modelName}`;
  return `${name} ${d.category.name} in Nigeria | CarAccessories.ng`;
}

export function vcFaqs(d: VehicleCategoryData): { q: string; a: string }[] {
  const { category, vehicle: v, specific, universal } = d;
  const name = `${v.year ? `${v.year} ` : ""}${v.makeName} ${v.modelName}`;
  const all = [...specific, ...universal];
  const prices = all.map((p) => effectivePrice(p));
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  const faqs: { q: string; a: string }[] = [
    {
      q: `What ${category.name.toLowerCase()} fit a ${name}?`,
      a: specific.length
        ? `We list ${specific.length} ${v.makeName}-specific ${specific.length === 1 ? "option" : "options"}${universal.length ? ` plus ${universal.length} universal-fit ${universal.length === 1 ? "product" : "products"}` : ""} for the ${name}. Every fitment claim on this page comes from our compatibility database — if an item is not listed for your car, we say so.`
        : `We list ${universal.length} universal-fit ${category.name.toLowerCase()} for the ${name}. Because seat shapes and seating layouts vary, confirm your seat configuration with us before ordering.`,
    },
    {
      q: `How much are ${name} ${category.name.toLowerCase()} in Nigeria?`,
      a: `Prices on this page currently range from ${formatNaira(min)} to ${formatNaira(max)}. All prices are in Naira and confirmed on WhatsApp before you pay.`,
    },
    {
      q: `Can I pick up my order in Ikeja?`,
      a: `Yes. Order online and choose store pickup at Carfanzy Accessories, 98 Awolowo Way, Ikeja, Lagos. Home delivery is available within Lagos, and we waybill orders outside Lagos.`,
    },
    {
      q: `Can I confirm fitment before ordering?`,
      a: `Yes. Message us on WhatsApp with your ${v.makeName} ${v.modelName}${v.year ? ` ${v.year}` : ""} details and our team confirms fitment against the catalogue before you pay.`,
    },
  ];
  return faqs;
}

export function whySpecific(categorySlug: string): string[] {
  return WHY_SPECIFIC[categorySlug] ?? [];
}

/**
 * What a buyer should confirm before ordering, written per category.
 * Never reuse seat-cover wording (seat layout/sizing) outside seat covers.
 */
const CONFIRM_BEFORE_ORDERING: Record<string, string> = {
  "seat-covers": "confirm your seat layout and sizing before ordering",
  "car-floor-mats": "confirm your body style and footwell layout before ordering",
  "car-electronics":
    "confirm your vehicle year and trim, dashboard opening and screen size, and the wiring harness or connector type before ordering",
  "steering-covers": "confirm your steering wheel diameter before ordering",
  "phone-holders": "confirm your mounting position — vent, dashboard or windscreen — before ordering",
  "emergency-kits": "confirm boot space and the kit contents you need before ordering",
  "safety-accessories": "confirm the size and mounting point you need before ordering",
  "interior-accessories": "confirm your interior trim and 12V socket type before ordering",
  "exterior-accessories": "confirm your exact body style and year before ordering",
  "car-organizers": "confirm boot or seat-back dimensions before ordering",
  "comfort-accessories": "confirm dimensions and 12V power requirements before ordering",
};

/** Sentence fragment for "compare prices and …". */
export function confirmBeforeOrdering(categorySlug: string): string {
  return CONFIRM_BEFORE_ORDERING[categorySlug] ?? "confirm the details with us before ordering";
}

/** Description under the universal-fit section, per category. */
export function universalFitNote(categorySlug: string): string {
  switch (categorySlug) {
    case "seat-covers":
      return "Designed for most cars and SUVs — confirm your seat layout and sizing with us before ordering.";
    case "car-electronics":
      return "Fits most 12V vehicles — confirm dashboard space, screen dimensions, wiring or connector type, bulb and socket type and installation needs with us before ordering.";
    case "car-floor-mats":
      return "Designed for most cars and SUVs — confirm your footwell shape and mat sizes with us before ordering.";
    case "steering-covers":
      return "Fits most standard steering wheels — confirm your wheel diameter with us before ordering.";
    default:
      return `Designed to suit most vehicles — ${confirmBeforeOrdering(categorySlug)}.`;
  }
}

