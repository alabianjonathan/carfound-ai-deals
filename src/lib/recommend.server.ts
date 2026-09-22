import { effectivePrice } from "./format";
import { queryTermGroups } from "./search-synonyms";
import { fitVerdict, getCatalog, resolveVehicle, type CatalogSnapshot } from "./catalog.server";
import type {
  FitVerdict,
  Product,
  RecommendationGroup,
  RecommendationResult,
  RecommendedItem,
  UseCase,
  VehicleSelection,
} from "./types";

export type Goal =
  | "interior"
  | "safety"
  | "comfort"
  | "cleaning"
  | "technology"
  | "new-car"
  | "premium"
  | "budget";

export interface RecommendInput {
  vehicle: VehicleSelection | null;
  budget: number | null;
  useCase: UseCase | null;
  goals: Goal[];
  prompt?: string | null | undefined;
  limit?: number | undefined;
  /** For "new car" starter pack: force essentials-first ordering */
  starterPack?: boolean | undefined;
  /**
   * Category slugs the shopper explicitly asked for (e.g. "seat cover" → seat-covers).
   * When set, results are *options* from those categories (each within budget) rather than a bundle.
   */
  focus?: string[] | undefined;
  /** Exact products whose names match the shopper's words ("arm rest" → armrest products). */
  productIds?: string[] | undefined;
}

/** Keyword → category slug map used to detect an explicit product request in a prompt. */
const FOCUS_KEYWORDS: [RegExp, string][] = [
  [/seat\s?covers?/, "seat-covers"],
  [/(floor|foot|car)\s?mats?|\bmats?\b/, "car-floor-mats"],
  [/steering\s?(wheel\s?)?covers?/, "steering-covers"],
  [/air\s?fresh|perfume|scent/, "air-fresheners"],
  [/phone\s?(holder|mount)/, "phone-holders"],
  [/tissue|organi[sz]er|boot|trunk/, "car-organizers"],
  [/armrest|cushion|lumbar|fan\b/, "comfort-accessories"],
  [/jack\b|jump\s?start|jumper|tow|inflator|compressor|tyre|tire|puncture|spanner|tool\s?kit|emergency|first\s?aid/, "emergency-kits"],
  [/first\s?aid|extinguisher|c-?caution|triangle|blind\s?spot|anti-?theft|steering\s?lock/, "safety-accessories"],
  [/charger|dash\s?cam|camera|tracker|gps|stereo|headlight|headlamp|bulbs?|lamps?|fog\s?light|led|obd/, "car-electronics"],
  [/wash|clean|polish|wax|vacuum|shampoo/, "cleaning-products"],
  [/coolant/, "car-care"],
  [/car\s?cover|mud\s?flap|visor|chrome|bumper|door\s?edge|valve\s?cap|plate/, "exterior-accessories"],
  [/key\s?(fob|holder|cover)|sun\s?shade|steering\s?wheel\b(?!\s?cover)|formica/, "interior-accessories"],
];

/** Normalise so "arm rest" / "arm-rest" / "armrest" all compare equal. */
function squash(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "");
}

export function detectFocus(prompt: string): string[] {
  const p = prompt.toLowerCase();
  const out: string[] = [];
  const both = `${p} ${squash(p)}`;
  for (const [re, slug] of FOCUS_KEYWORDS) if (re.test(both) && !out.includes(slug)) out.push(slug);
  return out;
}

/**
 * Exact-product intent: when the shopper's own words appear in product names
 * ("arm rest", "tissue box", "ikeda", "jump starter") return only those products
 * instead of a general recommendation bundle. Everyday wording is expanded through the
 * shared synonym map, so "steering cover" also finds "Steering Wheel Cover".
 */
export function matchProductsByName(prompt: string, cat: CatalogSnapshot): string[] {
  // Ignore vehicle names so "camry arm rest" doesn't try to match "camry" as a product word.
  const vehicleWords = new Set<string>();
  for (const m of cat.makes) for (const w of m.name.toLowerCase().split(/\s+/)) vehicleWords.add(w);
  for (const m of cat.models) for (const w of m.name.toLowerCase().split(/[\s-]+/)) vehicleWords.add(w);

  const groups = queryTermGroups(prompt, vehicleWords);
  if (!groups.length) return [];

  const singular = (w: string) => w.replace(/(ies)$/, "y").replace(/(s)$/, "");
  const active = cat.products.filter((p) => p.stock_status !== "out_of_stock");
  const nameOf = (p: Product) => ({ plain: p.name.toLowerCase(), squashed: squash(p.name) });
  const has = (n: { plain: string; squashed: string }, t: string) =>
    n.plain.includes(singular(t)) || n.squashed.includes(squash(singular(t)));
  const hasGroup = (n: { plain: string; squashed: string }, g: string[]) => g.some((t) => has(n, t));

  // Products matching every group, e.g. "steering cover" → any steering-cover wording.
  const matches = active.filter((p) => {
    const n = nameOf(p);
    return groups.every((g) => hasGroup(n, g));
  });
  if (matches.length) return matches.map((p) => p.id);

  // Last resort: the single most specific group ("camry armrest" with no exact hit → armrests).
  if (groups.length > 1) {
    const best = [...groups].sort((a, b) => (b[0]?.length ?? 0) - (a[0]?.length ?? 0))[0]!;
    if ((best[0]?.length ?? 0) >= 5) {
      const ids = active.filter((p) => hasGroup(nameOf(p), best)).map((p) => p.id);
      if (ids.length) return ids;
    }
  }
  return [];
}


/** Products only made for 7-seat SUVs / minivans (e.g. "7 Seater SUV/Jeep ... Seat Cover"). */
export function isSevenSeaterOnly(p: Pick<Product, "name">): boolean {
  return /\b(7|seven)[\s-]?seater\b/i.test(p.name);
}

const SEVEN_SEATER_PROMPT = /\b(7|seven)[\s-]?seater|\bsuv\b|\bjeep\b|minivan|sienna|highlander|prado|land\s?cruiser|pilot|gx\s?460|lx\s?570|santa\s?fe/i;

/** Colour vocabulary → canonical colour. Synonyms collapse so "ash" == "grey", "coffee" == "brown". */
const COLOR_ALIASES: [RegExp, string][] = [
  [/\bblack\b/, "black"],
  [/\b(grey|gray|ash)\b/, "grey"],
  [/\b(beige|cream|ivory|tan)\b/, "beige"],
  [/\b(brown|coffee|chocolate)\b/, "brown"],
  [/\b(red|wine|maroon|burgundy)\b/, "red"],
  [/\bwhite\b/, "white"],
  [/\borange\b/, "orange"],
  [/\bblue\b/, "blue"],
  [/\bgreen\b/, "green"],
  [/\b(yellow|gold)\b/, "yellow"],
  [/\b(purple|pink)\b/, "purple"],
];

export function extractColors(text: string): Set<string> {
  const t = text.toLowerCase();
  const out = new Set<string>();
  for (const [re, c] of COLOR_ALIASES) if (re.test(t)) out.add(c);
  return out;
}

/**
 * How well a product's colour matches what the shopper asked for.
 *  exact   – product is *only* the requested colour(s) ("All Black", "Pure Black", "Red & Black" for "red and black")
 *  partial – product includes the requested colour(s) mixed with others ("Black & Beige" for "black")
 *  neutral – product name doesn't state a colour at all
 *  mismatch – product states colours but none requested
 */
export type ColorMatch = "exact" | "partial" | "neutral" | "mismatch";
export function colorMatch(p: Pick<Product, "name">, wanted: Set<string>): ColorMatch {
  if (wanted.size === 0) return "neutral";
  const have = extractColors(p.name);
  if (have.size === 0) return "neutral";
  const hasAll = [...wanted].every((c) => have.has(c));
  if (hasAll && have.size === wanted.size) return "exact";
  if (hasAll) return "partial";
  return [...wanted].some((c) => have.has(c)) ? "partial" : "mismatch";
}
const COLOR_BOOST: Record<ColorMatch, number> = { exact: 6, partial: 2, neutral: 0, mismatch: -3 };

const USE_CASE_WEIGHTS: Record<UseCase, Record<string, number>> = {
  personal: { "must-have": 1.0, interior: 0.7, comfort: 0.6, technology: 0.4, style: 0.3 },
  family: { family: 1.0, safety: 0.9, cleaning: 0.6, comfort: 0.6, "must-have": 0.6 },
  "ride-hailing": { "ride-hailing": 1.0, cleaning: 0.6, comfort: 0.6, technology: 0.5, "must-have": 0.5 },
  business: { business: 1.0, safety: 0.7, style: 0.5, "must-have": 0.5, interior: 0.3 },
  "new-car": { "new-car": 1.0, "must-have": 0.9, safety: 0.7, interior: 0.6, cleaning: 0.3 },
  "long-distance": { "long-distance": 1.0, safety: 0.9, comfort: 0.6, technology: 0.5, "must-have": 0.4 },
  luxury: { luxury: 1.0, style: 0.8, interior: 0.7, comfort: 0.3 },
  safety: { safety: 1.2, "must-have": 0.6, "long-distance": 0.3 },
};

const GOAL_WEIGHTS: Record<Goal, Record<string, number>> = {
  interior: { interior: 1.2, style: 0.4, comfort: 0.3 },
  safety: { safety: 1.3, "must-have": 0.4 },
  comfort: { comfort: 1.2, interior: 0.3 },
  cleaning: { cleaning: 1.3 },
  technology: { technology: 1.3 },
  "new-car": { "new-car": 1.2, "must-have": 0.8, safety: 0.5 },
  premium: { luxury: 1.2, style: 0.8, interior: 0.4 },
  budget: { budget: 1.0, "must-have": 0.8, safety: 0.4 },
};

const GROUP_BY_CATEGORY: Record<string, RecommendationGroup> = {
  "seat-covers": "Interior",
  "car-floor-mats": "Interior",
  "steering-covers": "Interior",
  "interior-accessories": "Interior",
  "car-organizers": "Interior",
  "safety-accessories": "Safety",
  "emergency-kits": "Safety",
  "comfort-accessories": "Comfort",
  "air-fresheners": "Comfort",
  "car-electronics": "Technology",
  "phone-holders": "Technology",
  "cleaning-products": "Cleaning",
  "car-care": "Cleaning",
  "exterior-accessories": "Style",
};

export const GROUP_ORDER: RecommendationGroup[] = [
  "Must Have",
  "Safety",
  "Interior",
  "Comfort",
  "Technology",
  "Cleaning",
  "Style",
];

/** Only one of each of these "single-purchase" categories should appear in a bundle. */
const SINGLE_CATEGORIES = new Set([
  "phone-holders",
  "car-organizers",
  "comfort-accessories",
  "exterior-accessories",
]);

/**
 * Categories where shoppers want to compare designs and prices side by side —
 * show up to 4 per bundle, each a different design/colour/material/price point.
 */
const VARIETY_CATEGORIES = new Set([
  "seat-covers",
  "car-floor-mats",
  "steering-covers",
  "air-fresheners",
  "car-electronics",
]);
const VARIETY_CAP = 4;
/** Minimum air fresheners in every general bundle (different brands/scents). */
const MIN_FRESHENERS = 3;

/**
 * FRSC-required kit for a new car, in the order it should appear. These are pinned to the
 * top of every "I just bought a car" starter pack, ahead of anything the scorer prefers.
 */
export const FRSC_STARTER_SLUGS = [
  "car-emergency-kit",
  "big-red-10-ton-hydraulic-jack",
  "1kg-fire-extinguisher-usable-in",
  "c-caution-warning-triangle-sign",
];

export function groupFor(p: Product): RecommendationGroup {
  if (FRSC_STARTER_SLUGS.includes(p.slug)) return "Must Have";
  const mh = p.tags.find((t) => t.slug === "must-have");
  if (mh && mh.priority <= 20) return "Must Have";
  return GROUP_BY_CATEGORY[p.category_slug ?? ""] ?? "Interior";
}

interface Scored {
  product: Product;
  score: number;
  fit: FitVerdict;
}

/**
 * "I just bought a car" ordering: FRSC-required emergency/safety gear first
 * (emergency kit, jack, fire extinguisher, C-caution sign), then the comfort basics.
 */
const NEW_CAR_CATEGORY_BONUS: Record<string, number> = {
  "emergency-kits": 3.5,
  "safety-accessories": 3.2,
  "seat-covers": 2.2,
  "car-floor-mats": 2.0,
  "air-fresheners": 1.8,
  "phone-holders": 1.6,
  "steering-covers": 1.2,
  "car-organizers": 1.0,
};

/**
 * What Nigerian car owners actually buy first, applied to every general (non-focus)
 * recommendation. Most cars here are pre-owned, so seat covers + mats (interior revival)
 * come before gadgets, and air fresheners are a near-universal purchase.
 */
const NG_CATEGORY_BASELINE: Record<string, number> = {
  "seat-covers": 3.0,
  "car-floor-mats": 2.6,
  "emergency-kits": 2.6,
  "air-fresheners": 2.3,
  "safety-accessories": 2.0,
  "steering-covers": 1.6,
  "phone-holders": 1.3,
  "car-organizers": 1.0,
  "car-care": 0.9,
  "cleaning-products": 0.8,
  "car-electronics": 0.9,
  "interior-accessories": 0.7,
  "comfort-accessories": 0.6,
  "exterior-accessories": 0.4,
};

/** Brands Nigerian owners ask for by name — Ikeda is the default air freshener recommendation. */
const PREFERRED_BRAND = /\bikeda\b/i;

/**
 * Jack policy: the BIG RED 10-ton hydraulic jack is the shop's recommended jack.
 * The 3-ton 12V electric jack kit stays sellable but should not be the jack we
 * put in front of shoppers first.
 */
const PREFERRED_JACK_SLUG = "big-red-10-ton-hydraulic-jack";
const ELECTRIC_JACK = /electric[\s-]?(car\s?)?jack|jack.*\b12\s?v\b/i;
/** Car brands we don't hold model-specific parts for — still count as "the shopper named a car". */
const OTHER_MAKE =
  /\b(nissan|ford|peugeot|volkswagen|vw|bmw|audi|mazda|mitsubishi|chevrolet|chevy|jeep|infiniti|subaru|suzuki|volvo|porsche|innoson|ivm|changan|gac|geely|chery|haval|jac|dodge|chrysler|gmc|cadillac|lincoln|isuzu|renault|fiat|skoda|opel|mini|tesla|jaguar|bentley|rolls[\s-]?royce|maserati|ferrari|lamborghini|tata|mahindra|daewoo|pontiac|buick|saab|citroen|seat|byd|mg)\b/;


export function scoreProducts(cat: CatalogSnapshot, input: RecommendInput): Scored[] {
  const weights: Record<string, number> = { "must-have": 0.5 };
  if (input.useCase) for (const [k, v] of Object.entries(USE_CASE_WEIGHTS[input.useCase])) weights[k] = (weights[k] ?? 0) + v;
  for (const g of input.goals) for (const [k, v] of Object.entries(GOAL_WEIGHTS[g])) weights[k] = (weights[k] ?? 0) + v;
  const newCar = !!input.starterPack || input.useCase === "new-car" || input.goals.includes("new-car");
  if (input.starterPack) {
    weights["new-car"] = (weights["new-car"] ?? 0) + 1.2;
    weights["must-have"] = (weights["must-have"] ?? 0) + 1.0;
    weights["safety"] = (weights["safety"] ?? 0) + 0.6;
  }

  const exact = input.productIds && input.productIds.length ? new Set(input.productIds) : null;
  const focus = exact ? null : input.focus && input.focus.length ? new Set(input.focus) : null;
  // Brand badges: a product whose name carries a car brand (e.g. "Lexus Red Badge"
  // steering cover) should only surface for drivers of that brand — a Camry owner
  // gets the Toyota variant, never the Lexus one.
  const promptLower = (input.prompt ?? "").toLowerCase();
  const makeWordsOf = (name: string) => name.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length >= 3);
  const makeWords = cat.makes.map((m) => ({ makeId: m.id, name: m.name, words: makeWordsOf(m.name) })).filter((m) => m.words.length > 0);
  const brandMention = (name: string) => {
    const n = ` ${name.toLowerCase().replace(/[^a-z0-9]+/g, " ")} `;
    const hits: string[] = [];
    for (const m of makeWords) if (m.words.every((w) => n.includes(` ${w} `))) hits.push(m.name);
    return hits;
  };
  // Shopper's brand: from the selected car, or — when the typed car isn't in our
  // model list (e.g. "Nissan Pathfinder 2016") — from the single brand named in the
  // prompt. Other brands' model-specific gear is then hidden and universal items fill in.
  const promptMakes = brandMention(input.prompt ?? "");
  const shopperMake = input.vehicle
    ? makeWords.find((m) => m.makeId === input.vehicle!.makeId)
    : promptMakes.length === 1
      ? makeWords.find((m) => m.name === promptMakes[0])
      : undefined;
  const promptYearM = promptLower.match(/\b(19[89]\d|20[0-2]\d)\b/);
  const v = input.vehicle
    ? { makeId: input.vehicle.makeId, modelId: input.vehicle.modelId, year: input.vehicle.year }
    : shopperMake
      ? { makeId: shopperMake.makeId, modelId: null, year: promptYearM ? Number(promptYearM[1]) : null }
      : null;
  // Did the shopper name a car at all? Selected vehicle, a known brand, or a brand we
  // don't stock model-specific parts for (Nissan, Ford, Peugeot…). Once a car is named,
  // other brands' model-specific items are hidden and universal items fill the slots.
  const carNamed = !!input.vehicle || promptMakes.length > 0 || OTHER_MAKE.test(promptLower);
  // 7-seater-only products are shown only when the shopper's car is a 7-seat SUV/minivan
  // (or they explicitly asked for a 7-seater / SUV without selecting a car).
  const model = input.vehicle ? cat.models.find((m) => m.id === input.vehicle!.modelId) : null;
  const sevenSeaterOk = model ? model.seats >= 7 : !!(input.prompt && SEVEN_SEATER_PROMPT.test(input.prompt));
  const wantedColors = input.prompt ? extractColors(input.prompt) : new Set<string>();

  const out: Scored[] = [];
  for (const p of cat.products) {
    if (exact && !exact.has(p.id)) continue;
    if (focus && !focus.has(p.category_slug ?? "")) continue;
    if (isSevenSeaterOnly(p) && !sevenSeaterOk) continue;
    const fit = fitVerdict(p, v);
    if (fit === "not_compatible") continue;
    // Model-specific items (e.g. custom Camry 2012–2017 covers) only appear once the
    // shopper's car is confirmed to fit — never as a generic suggestion.
    // Exception: foot mats. They are sold as model-specific listings, so with no car
    // named at all we still show one example per material type (TPE, double layer, leather);
    // the model is in the product name and the shopper is asked to confirm their car.
    if (!exact && p.fitment_type !== "universal" && p.compatibility.length > 0 && fit !== "fits") {
      const matBrowse = p.category_slug === "car-floor-mats" && !carNamed;
      if (!matBrowse) continue;
    }
    if (p.stock_status === "out_of_stock") continue;
    // Wrong-brand badge: never show "Lexus" gear to a Toyota (or Nissan) driver,
    // unless the shopper typed that brand themselves.
    const badges = brandMention(p.name);
    if (carNamed && !exact) {
      const wrong = badges.filter((b) => b !== shopperMake?.name && !promptLower.includes(b.toLowerCase()));
      if (wrong.length) continue;
    }
    let score = 0;
    // Right-brand badge: small boost so the Toyota variant surfaces for Toyota drivers.
    if (shopperMake && badges.includes(shopperMake.name)) score += 0.9;
    for (const t of p.tags) {
      const w = weights[t.slug];
      if (!w) continue;
      score += w * ((110 - t.priority) / 100);
    }
    // In focus mode every product of the requested type is a candidate, even if untagged.
    if (focus || exact) score += 3;
    // New-car shoppers: FRSC safety gear ranks above comfort/style items.
    if (newCar && !focus) score += NEW_CAR_CATEGORY_BONUS[p.category_slug ?? ""] ?? 0;
    // General requests ("I want car accessories"): rank by what Nigerian owners buy first.
    if (!focus) {
      score += NG_CATEGORY_BASELINE[p.category_slug ?? ""] ?? 0.3;
      if (PREFERRED_BRAND.test(p.name)) score += 1.5;
    }


    if (score <= 0) continue;
    // Colour intent: "black seat covers" → all-black first, black mixes next, other colours last
    // (dropped entirely when the shopper asked for a specific product type).
    const cm = colorMatch(p, wantedColors);
    if (cm === "mismatch" && (focus || exact)) continue;
    score += COLOR_BOOST[cm];
    if (fit === "fits") score += 0.8;
    if (input.budget != null) {
      const price = effectivePrice(p);
      if (price > input.budget) continue;
      // mild preference for items that leave room for others (bundle mode only)
      if (!focus && !exact && price > input.budget * 0.6) score -= 0.3;
    }
    if (input.goals.includes("budget") && effectivePrice(p) <= 30000) score += 0.4;
    // Recommend the BIG RED 10-ton hydraulic jack; keep the 12V electric jack below it.
    if (p.slug === PREFERRED_JACK_SLUG) score += 2.0;
    else if (ELECTRIC_JACK.test(p.name)) score -= 2.0;
    // Generic bundles: rotate which seat covers / mats / steering covers / fresheners /
    // electronics surface so repeat visits see variety in design and price.
    if (!focus && !exact && wantedColors.size === 0 && VARIETY_CATEGORIES.has(p.category_slug ?? "")) {
      score += Math.random() * (p.category_slug === "car-floor-mats" ? 2.5 : 0.8);
    }
    out.push({ product: p, score, fit });
  }
  return out.sort((a, b) => b.score - a.score);
}

/**
 * Greedy budget bundle: highest-scoring item per category first (so the bundle is
 * balanced), then fill remaining budget with next-best items. Never exceeds budget.
 */
/** "Crown ... Face Cream & Back Black" → "black+cream"; used to spread seat-cover colours. */
function colourSignature(name: string): string {
  // ignore accent colours ("with Orange Line", "Gold Stitching") so beige/black variants count as one
  const c = [...extractColors(name.replace(/\b(with|and)\s+\w+\s+(line|lines|stitch\w*|piping|trim)\b/gi, ""))].sort();
  return c.length ? c.join("+") : name.toLowerCase();
}

/**
 * Material/type of a foot mat — used to spread mat picks across TPE, TPE double-layer,
 * leather double-layer, rubber etc. instead of repeating one listing.
 */
function matTypeSignature(name: string): string {
  const n = name.toLowerCase();
  const tpe = /\btpe\b/.test(n);
  const leather = /leather/.test(n);
  const double = /double[\s-]?layer|carpet insert|vip/.test(n);
  if (tpe && double) return "tpe-double";
  if (tpe) return "tpe";
  if (leather && double) return "leather-double";
  if (leather) return "leather";
  if (double) return "double-layer";
  if (/rubber/.test(n)) return "rubber";
  if (/3d|5d|7d/.test(n)) return "3d-moulded";
  return "other:" + n.split(/ - | \| |\(/)[0]!.trim();
}

/** Brand key for an air freshener (brand column, else first word of the name). */
function freshenerBrand(p: Product): string {
  return (p.brand || p.name.split(/\s+/)[0] || "").trim().toLowerCase();
}


export function buildBundle(scored: Scored[], budget: number | null, limit: number, pinnedSlugs: string[] = []): Scored[] {
  const picked: Scored[] = [];
  const usedCategories = new Map<string, number>();
  const usedNames = new Set<string>();
  const usedColours = new Set<string>();
  const usedSteeringDesigns = new Set<string>();
  const usedMatTypes = new Set<string>();
  const usedFreshenerBrands = new Set<string>();
  let spent = 0;

  const canAdd = (s: Scored, pass: number) => {
    const price = effectivePrice(s.product);
    if (budget != null && spent + price > budget) return false;
    const cat = s.product.category_slug ?? "other";
    const count = usedCategories.get(cat) ?? 0;
    if (pass === 1 && count >= 1) return false;
    // Variety categories: up to 4 different designs/price points per bundle.
    const cap = VARIETY_CATEGORIES.has(cat) ? VARIETY_CAP : SINGLE_CATEGORIES.has(cat) ? 1 : 2;
    if (count >= cap) return false;
    if (cat === "seat-covers") {
      const sig = colourSignature(s.product.name);
      if (usedColours.has(sig)) return false;
      return true;
    }
    if (cat === "steering-covers") {
      const sig = colourSignature(s.product.name);
      if (usedSteeringDesigns.has(sig)) return false;
      return true;
    }
    if (cat === "car-floor-mats") {
      const sig = matTypeSignature(s.product.name);
      if (usedMatTypes.has(sig)) return false;
      return true;
    }
    if (cat === "air-fresheners") {
      // Every scent/brand is a real alternative; spread across brands first.
      if (usedNames.has(s.product.name.toLowerCase())) return false;
      const brand = freshenerBrand(s.product);
      if (pass < 2 && usedFreshenerBrands.has(brand) && usedFreshenerBrands.size < 3) return false;
      return true;
    }
    // avoid colour variants of the same product
    const base = s.product.name.split(/ - | \| |\(/)[0]!.trim().toLowerCase();
    if (usedNames.has(base)) return false;
    return true;
  };
  const add = (s: Scored, countCategory = true) => {
    picked.push(s);
    spent += effectivePrice(s.product);
    if (countCategory) {
      const cat = s.product.category_slug ?? "other";
      usedCategories.set(cat, (usedCategories.get(cat) ?? 0) + 1);
    }
    usedNames.add(s.product.name.split(/ - | \| |\(/)[0]!.trim().toLowerCase());
    usedNames.add(s.product.name.toLowerCase());
    if (s.product.category_slug === "seat-covers") usedColours.add(colourSignature(s.product.name));
    if (s.product.category_slug === "steering-covers") usedSteeringDesigns.add(colourSignature(s.product.name));
    if (s.product.category_slug === "car-floor-mats") usedMatTypes.add(matTypeSignature(s.product.name));
    if (s.product.category_slug === "air-fresheners") usedFreshenerBrands.add(freshenerBrand(s.product));
  };

  // Pinned items (e.g. FRSC kit) go first, in the given order, exempt from the
  // per-category cap so the emergency kit AND the jack can both appear.
  for (const slug of pinnedSlugs) {
    const s = scored.find((x) => x.product.slug === slug);
    if (!s || picked.length >= limit) continue;
    if (budget != null && spent + effectivePrice(s.product) > budget) continue;
    add(s, false);
  }
  // Pinned items already cover jacks/extinguishers; don't add a pricier duplicate of the same kind.
  const pinnedKinds = picked.map((s) => s.product.name.toLowerCase());
  const duplicatesPinned = (s: Scored) => {
    const n = s.product.name.toLowerCase();
    return pinnedKinds.some((k) => (/jack/.test(k) && /jack/.test(n)) || (/extinguisher/.test(k) && /extinguisher/.test(n)) || (/emergency kit/.test(k) && /emergency kit/.test(n)));
  };

  // Pass 1: one per category. Pass 1.5: extra designs of the variety categories
  // (seat covers, mats, steering covers, fresheners, electronics) so shoppers can
  // compare styles and prices — handed out round-robin so every variety category
  // (air fresheners included) gets its share. Pass 2: fill remaining slots/budget.
  for (const pass of [1, 1.5, 2]) {
    if (pass === 1.5) {
      // Air fresheners are a near-universal buy: always show at least 3 scents/brands.
      while (picked.length < limit && (usedCategories.get("air-fresheners") ?? 0) < MIN_FRESHENERS) {
        const s = scored.find((x) => x.product.category_slug === "air-fresheners" && !picked.includes(x) && canAdd(x, pass));
        if (!s) break;
        add(s);
      }
      let added = true;
      while (added && picked.length < limit) {
        added = false;
        for (const cat of VARIETY_CATEGORIES) {
          if (picked.length >= limit) break;
          const s = scored.find(
            (x) => x.product.category_slug === cat && !picked.includes(x) && !(pinnedSlugs.length && duplicatesPinned(x)) && canAdd(x, pass),
          );
          if (s) {
            add(s);
            added = true;
          }
        }
      }
      continue;
    }
    for (const s of scored) {
      // keep slots free for extra designs during pass 1
      if (picked.length >= (pass === 1 ? Math.max(1, limit - 8) : limit)) break;
      if (picked.includes(s)) continue;
      if (pinnedSlugs.length && duplicatesPinned(s)) continue;
      if (canAdd(s, pass)) add(s);
    }
  }
  return picked;
}

/**
 * Focus mode: the shopper asked for a specific product type ("75k seat cover").
 * Return the best options of that type — each individually within budget — rather than
 * a mixed bundle. Colour variants are allowed since they are real alternatives.
 */
export function pickOptions(scored: Scored[], limit: number, wantedColors: Set<string> = new Set()): Scored[] {
  // Prefer spreading across distinct base products first, then fill with variants.
  // When a colour was requested, every exact-colour product is shown before any mixed one.
  const picked: Scored[] = [];
  const bases = new Set<string>();
  const base = (s: Scored) => s.product.name.split(/ - | \| |\(/)[0]!.trim().toLowerCase();
  const tiers: ColorMatch[][] = wantedColors.size ? [["exact"], ["partial", "neutral"], ["mismatch"]] : [["exact", "partial", "neutral", "mismatch"]];
  for (const tier of tiers) {
    // Items confirmed to fit the shopper's car always come before universal ones.
    const pool = scored
      .filter((s) => tier.includes(colorMatch(s.product, wantedColors)))
      .sort((a, b) => Number(b.fit === "fits") - Number(a.fit === "fits"));
    const tierBases = new Set<string>();
    for (const s of pool) {
      if (picked.length >= limit) break;
      const b = base(s);
      if (s.fit !== "fits" && (tierBases.has(b) || bases.has(b))) continue;
      tierBases.add(b);
      picked.push(s);
    }
    for (const s of pool) {
      if (picked.length >= limit) break;
      if (!picked.includes(s)) picked.push(s);
    }
    for (const b of tierBases) bases.add(b);
  }
  return picked;
}

/** The fitment note (e.g. "9005 - High beam (halogen)") for the shopper's exact car, if any. */
export function fitNote(p: Product, vehicle: VehicleSelection | null): string | null {
  if (!vehicle) return null;
  const rows = p.compatibility.filter(
    (r) =>
      r.make_id === vehicle.makeId &&
      (r.model_id == null || r.model_id === vehicle.modelId) &&
      (vehicle.year == null || ((r.year_start == null || vehicle.year >= r.year_start) && (r.year_end == null || vehicle.year <= r.year_end))),
  );
  return rows.find((r) => r.note)?.note ?? null;
}

function templateReason(p: Product, input: RecommendInput, fit: FitVerdict): string {
  const bits: string[] = [];
  const vehicle = input.vehicle;
  if (fit === "fits" && vehicle) {
    const note = fitNote(p, vehicle);
    bits.push(`Made to fit the ${vehicle.makeName} ${vehicle.modelName}${note ? ` (${note})` : ""}`);
  } else if (p.fitment_type === "universal") {
    bits.push("Universal fit — works with virtually any car");
  }
  const slugs = new Set(p.tags.map((t) => t.slug));
  const uc = input.useCase;
  if (uc === "ride-hailing" && slugs.has("ride-hailing")) bits.push("popular with Uber/Bolt drivers for durability and passenger comfort");
  else if (uc === "family" && slugs.has("family")) bits.push("a practical pick for family cars");
  else if (uc === "long-distance" && slugs.has("long-distance")) bits.push("worth having before any long trip");
  else if (uc === "luxury" && slugs.has("luxury")) bits.push("gives the cabin a premium finish");
  else if ((uc === "safety" || input.goals.includes("safety")) && slugs.has("safety")) bits.push("an important safety item for Nigerian roads");
  else if ((uc === "new-car" || input.starterPack) && slugs.has("new-car")) bits.push("a new-car essential most owners buy first");
  else if (slugs.has("must-have")) bits.push("one of the most useful everyday accessories");
  else if (p.category_name) bits.push(`a solid ${p.category_name.toLowerCase()} pick`);
  if (p.sale_price != null && p.sale_price < p.price) bits.push("currently on sale");
  const s = bits.join(", ");
  return s.charAt(0).toUpperCase() + s.slice(1) + ".";
}

export async function recommend(input: RecommendInput): Promise<RecommendationResult> {
  const cat = await getCatalog();
  const focus = input.focus && input.focus.length ? input.focus : null;
  let exactIds = input.productIds && input.productIds.length ? input.productIds : null;
  let mode: RecommendationResult["mode"] = focus || exactIds ? "options" : "bundle";
  let scored = scoreProducts(cat, input);
  let focusMiss: string | null = null;
  if (exactIds && scored.length === 0) {
    // Named products exist but none fit / within budget → fall back to the category, then bundle.
    exactIds = null;
    input = { ...input, productIds: undefined };
    mode = focus ? "options" : "bundle";
    scored = scoreProducts(cat, input);
  }
  if (focus && !exactIds && scored.length === 0) {
    // Asked for a specific type but nothing of that type is within budget / fits:
    // say so honestly and fall back to a normal bundle.
    const names = focus.map((s) => cat.categories.find((c) => c.slug === s)?.name.toLowerCase() ?? s).join(" / ");
    const cheapest = cat.products
      .filter((p) => focus.includes(p.category_slug ?? "") && !isSevenSeaterOnly(p))
      .map((p) => effectivePrice(p))
      .sort((a, b) => a - b)[0];
    focusMiss =
      input.budget != null && cheapest != null && cheapest > input.budget
        ? `We don't have ${names} within ₦${input.budget.toLocaleString("en-NG")} — the cheapest starts at ₦${cheapest.toLocaleString("en-NG")}.`
        : `We don't currently have ${names} that match this request.`;
    mode = "bundle";
    scored = scoreProducts(cat, { ...input, focus: undefined });
  }
  const limit = input.limit ?? (mode === "options" ? 12 : input.budget != null ? 12 : 18);
  const wantedColors = input.prompt ? extractColors(input.prompt) : new Set<string>();
  const newCar = !!input.starterPack || input.useCase === "new-car" || input.goals.includes("new-car");
  const picked =
    mode === "options" ? pickOptions(scored, limit, wantedColors) : buildBundle(scored, input.budget, limit, newCar ? FRSC_STARTER_SLUGS : []);

  let items: RecommendedItem[] = picked.map((s) => ({
    product: s.product,
    fit: s.fit,
    reason: templateReason(s.product, input, s.fit),
    group: groupFor(s.product),
  }));

  let intro = "";
  if (items.length > 0) {
    try {
      const ai = await aiExplain(items, input, mode);
      if (ai) {
        intro = ai.intro;
        items = items.map((it) => ({ ...it, reason: ai.reasons[it.product.id] ?? it.reason }));
      }
    } catch (e) {
      console.error("AI explain failed, using template reasons", e);
    }
  }
  if (!intro) intro = defaultIntro(items, input, mode);
  if (focusMiss) intro = `${focusMiss} ${intro}`;

  const total = items.reduce((s, it) => s + effectivePrice(it.product), 0);
  const groups =
    mode === "options"
      ? [{ name: "Interior" as RecommendationGroup, items }]
      : GROUP_ORDER.map((name) => ({ name, items: items.filter((i) => i.group === name) })).filter((g) => g.items.length > 0);
  return {
    intro,
    items,
    groups,
    total,
    budget: input.budget,
    remaining: input.budget != null ? input.budget - total : null,
    vehicle: input.vehicle,
    useCase: input.useCase,
    noMatch: items.length === 0,
    mode,
  };
}

function defaultIntro(items: RecommendedItem[], input: RecommendInput, mode: RecommendationResult["mode"]): string {
  if (items.length === 0) {
    return "We couldn't find products in our catalogue that match this request yet. Try widening your budget or changing the goal — we only recommend items we actually stock.";
  }
  const v = input.vehicle ? `your ${[input.vehicle.year, input.vehicle.makeName, input.vehicle.modelName].filter(Boolean).join(" ")}` : "your car";
  const b = input.budget != null ? ` within ₦${input.budget.toLocaleString("en-NG")}` : "";
  if (mode === "options") {
    const type = items[0]?.product.category_name?.toLowerCase() ?? "options";
    const colors = input.prompt ? [...extractColors(input.prompt)] : [];
    const exact = colors.length ? items.filter((i) => colorMatch(i.product, new Set(colors)) === "exact").length : 0;
    const c = colors.length ? (exact > 0 ? ` — the first ${exact} are ${colors.join(" and ")} only, followed by ${colors.join("/")} mixes` : ` in ${colors.join(" and ")}`) : "";
    return `Here are ${items.length} ${type} from our catalogue${b} that suit ${v}${c}. Pick the one you like.`;
  }
  return `Here are ${items.length} accessories from our catalogue that suit ${v}${b}, prioritised by usefulness and fit.`;
}

/* ---------------------------- AI layer ---------------------------- */

const GATEWAY = "https://ai.gateway.lovable.dev/v1/chat/completions";

async function callAI(messages: { role: string; content: string }[], maxTokens = 900): Promise<string | null> {
  const key = process.env["LOVABLE_API_KEY"];
  if (!key) return null;
  const res = await fetch(GATEWAY, {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "google/gemini-3.1-flash-lite",
      messages,
      temperature: 0.3,
      max_tokens: maxTokens,
      response_format: { type: "json_object" },
    }),
  });
  if (!res.ok) {
    console.error("AI gateway error", res.status, await res.text());
    return null;
  }
  const json = (await res.json()) as { choices?: { message?: { content?: string } }[] };
  return json.choices?.[0]?.message?.content ?? null;
}

function parseJson<T>(text: string | null): T | null {
  if (!text) return null;
  const m = text.match(/\{[\s\S]*\}/);
  if (!m) return null;
  try {
    return JSON.parse(m[0]) as T;
  } catch {
    return null;
  }
}

async function aiExplain(
  items: RecommendedItem[],
  input: RecommendInput,
  mode: RecommendationResult["mode"] = "bundle",
): Promise<{ intro: string; reasons: Record<string, string> } | null> {
  const vehicle = input.vehicle
    ? [input.vehicle.year, input.vehicle.makeName, input.vehicle.modelName].filter(Boolean).join(" ")
    : "unspecified car";
  const list = items
    .map(
      (it, i) =>
        `${i + 1}. id=${it.product.id} | ${it.product.name} | ₦${effectivePrice(it.product).toLocaleString()} | ${it.product.category_name} | fit=${it.fit}${it.fit === "fits" ? ` | fit note: ${fitNote(it.product, input.vehicle) ?? "confirmed for this car"}` : ""}`,
    )
    .join("\n");
  const text = await callAI(
    [
      {
        role: "system",
        content:
          "You are the shopping assistant for CarAccessories.ng, a Nigerian car accessories store. You write short, honest, specific reasons. You must ONLY talk about the listed products. Never invent products, prices, stock or compatibility. Never claim a product fits a specific car unless fit=fits; for fit=universal say it is universal fit. When a fit note is given (e.g. a bulb socket and beam position, or a year range), mention it plainly so the shopper knows exactly which position it fits. If the shopper gave no year and the fit depends on year, tell them to confirm their year. Return JSON only: {\"intro\": string (max 2 sentences), \"reasons\": {\"<id>\": string (max 25 words)}}.",
      },
      {
        role: "user",
        content: `Shopper: ${vehicle}. Budget: ${input.budget != null ? "₦" + input.budget.toLocaleString() : "not set"}. Use case: ${input.useCase ?? "not set"}. Goals: ${input.goals.join(", ") || "none"}. Request: ${input.prompt ?? "none"}.${
          input.prompt && extractColors(input.prompt).size
            ? ` Requested colour(s): ${[...extractColors(input.prompt)].join(", ")}. The list is ordered so products in ONLY that colour come first, then mixes that include it — say so in the intro and note the colour in each reason.`
            : ""
        }\n\n${mode === "options" ? "The shopper asked for one specific product type, so these are ALTERNATIVE options (each individually within budget) — they are choosing one, not buying all. Help them compare." : "These products form one bundle that together stays within budget."}\n\nSelected products:\n${list}\n\nWrite the intro and one reason per product id.`,
      },
    ],
    1200,
  );
  const parsed = parseJson<{ intro?: string; reasons?: Record<string, string> }>(text);
  if (!parsed?.reasons) return null;
  const allowed = new Set(items.map((i) => i.product.id));
  const reasons: Record<string, string> = {};
  for (const [k, v] of Object.entries(parsed.reasons)) if (allowed.has(k) && typeof v === "string") reasons[k] = v.trim();
  return { intro: (parsed.intro ?? "").trim(), reasons };
}

export interface ParsedPrompt {
  vehicle: VehicleSelection | null;
  budget: number | null;
  useCase: UseCase | null;
  goals: Goal[];
  /** Category slugs explicitly requested in the prompt (e.g. "seat cover"). */
  focus: string[];
  productIds: string[];
}

/** Turn free text into structured shopping intent. AI first, regex fallback; vehicles must resolve to DB rows. */
export async function parsePrompt(prompt: string, hinted: { vehicle?: VehicleSelection | null | undefined; budget?: number | null | undefined; useCase?: UseCase | null | undefined; goals?: Goal[] | undefined } = {}): Promise<ParsedPrompt> {
  const cat = await getCatalog();
  const fallback = regexParse(prompt, cat);
  let ai: Partial<{ make: string; model: string; year: number; budget: number; useCase: UseCase; goals: Goal[] }> | null = null;
  try {
    const makesList = cat.makes.map((m) => `${m.name}: ${cat.models.filter((x) => x.make_id === m.id).map((x) => x.name).join(", ")}`).join("\n");
    const text = await callAI(
      [
        {
          role: "system",
          content: `Extract car-shopping intent from a Nigerian shopper's message. Known vehicles:\n${makesList}\n\nReturn JSON only with keys: make (exact name from list or null), model (exact name from list or null), year (int or null), budget (naira integer or null), useCase (one of personal,family,ride-hailing,business,new-car,long-distance,luxury,safety or null; "Bolt"/"Uber" => ride-hailing; "just bought" => new-car), goals (array from interior,safety,comfort,cleaning,technology,new-car,premium,budget).`,
        },
        { role: "user", content: prompt },
      ],
      300,
    );
    ai = parseJson(text);
  } catch (e) {
    console.error("AI parse failed", e);
  }
  const makeName = ai?.make ?? null;
  const modelName = ai?.model ?? null;
  let vehicle: VehicleSelection | null = null;
  if (makeName && modelName) {
    const make = cat.makes.find((m) => m.name.toLowerCase() === makeName.toLowerCase());
    const model = make && cat.models.find((m) => m.make_id === make.id && m.name.toLowerCase() === modelName.toLowerCase());
    if (make && model) vehicle = resolveVehicle(cat, { makeId: make.id, modelId: model.id, year: ai?.year ?? fallback.year ?? null });
  }
  if (!vehicle) vehicle = fallback.vehicle;
  const validUse = new Set<UseCase>(["personal", "family", "ride-hailing", "business", "new-car", "long-distance", "luxury", "safety"]);
  const validGoals = new Set<Goal>(["interior", "safety", "comfort", "cleaning", "technology", "new-car", "premium", "budget"]);
  const aiGoals = (ai?.goals ?? []).filter((g) => validGoals.has(g));
  return {
    vehicle: hinted.vehicle ?? vehicle,
    budget: hinted.budget ?? (typeof ai?.budget === "number" && ai.budget > 0 ? Math.round(ai.budget) : fallback.budget),
    useCase: hinted.useCase ?? (ai?.useCase && validUse.has(ai.useCase) ? ai.useCase : fallback.useCase),
    goals: hinted.goals && hinted.goals.length ? hinted.goals : aiGoals.length ? aiGoals : fallback.goals,
    // Explicit product-type requests are deterministic (keyword based) so they never hallucinate.
    focus: fallback.focus,
    productIds: fallback.productIds,
  };
}

function regexParse(prompt: string, cat: CatalogSnapshot): ParsedPrompt & { year: number | null } {
  const p = prompt.toLowerCase();
  const yearM = p.match(/\b(19[89]\d|20[0-2]\d)\b/);
  const year = yearM ? Number(yearM[1]) : null;
  const budgetM = p.match(/(?:₦|n|ngn)?\s?(\d{1,3}(?:,\d{3})+|\d{4,})(\s?k)?/);
  let budget: number | null = null;
  if (budgetM) {
    budget = Number(budgetM[1]!.replace(/,/g, ""));
    if (budgetM[2]) budget *= 1000;
    if (year && budget === year) budget = null;
  }
  const kM = p.match(/\b(\d{2,3})\s?k\b/);
  if (!budget && kM) budget = Number(kM[1]) * 1000;

  let vehicle: VehicleSelection | null = null;
  for (const make of cat.makes) {
    const makeHit = p.includes(make.name.toLowerCase()) || (make.slug === "mercedes-benz" && /\b(benz|mercedes)\b/.test(p));
    for (const model of cat.models.filter((m) => m.make_id === make.id)) {
      const variants = [model.name.toLowerCase(), model.name.toLowerCase().replace(/-/g, " "), model.name.toLowerCase().replace(/(\D)(\d)/, "$1 $2")];
      if (variants.some((v) => new RegExp(`(?<![a-z0-9])${v.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![a-z0-9])`).test(p))) {
        vehicle = resolveVehicle(cat, { makeId: make.id, modelId: model.id, year });
        break;
      }
    }
    if (vehicle) break;
    if (makeHit && !vehicle) {
      // make only: leave vehicle null (needs a model) but we still keep going
    }
  }
  let useCase: UseCase | null = null;
  if (/\b(uber|bolt|indrive|ride[- ]?hail)/.test(p)) useCase = "ride-hailing";
  else if (/just (bought|got)|new car/.test(p)) useCase = "new-car";
  else if (/\bfamily|kids|children/.test(p)) useCase = "family";
  else if (/long[- ]?distance|travel|trip|road/.test(p)) useCase = "long-distance";
  else if (/luxury|premium|classy|vip/.test(p)) useCase = "luxury";
  else if (/safety|safe/.test(p)) useCase = "safety";
  else if (/business|company|office/.test(p)) useCase = "business";
  const goals: Goal[] = [];
  if (/interior|inside|cabin|seat|mat/.test(p)) goals.push("interior");
  if (/safety|safe|emergency/.test(p)) goals.push("safety");
  if (/comfort/.test(p)) goals.push("comfort");
  if (/clean|wash|detail/.test(p)) goals.push("cleaning");
  if (/tech|charger|phone|led|light/.test(p)) goals.push("technology");
  if (/premium|luxury|look|style/.test(p)) goals.push("premium");
  if (/cheap|budget|affordable/.test(p)) goals.push("budget");
  // Only treat it as an exact-product search when the prompt is a specific request, not a general one.
  const general = /\b(accessories|everything|essentials|starter\s?pack|must[- ]?haves?|recommend|suggest|upgrade|setup)\b/.test(p);
  const productIds = general ? [] : matchProductsByName(prompt, cat);
  return { vehicle, budget, useCase, goals, year, focus: detectFocus(prompt), productIds };
}
