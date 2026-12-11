import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import type { Category, FitVerdict, Product, ProductReview, ReviewSummary, VehicleMake, VehicleModel, VehicleSelection } from "./types";
import { sevenSeaterVisible } from "./fit";
import { modelIsIndexable, modelSpecificProducts } from "./vehicle-consolidation";
import { cardItem, cardProduct, leanProduct, type CardItem } from "./lean-product";

export const getVehicleData = createServerFn({ method: "GET" }).handler(
  async (): Promise<{ makes: VehicleMake[]; models: VehicleModel[] }> => {
    const { getCatalog } = await import("./catalog.server");
    const cat = await getCatalog();
    return { makes: cat.makes, models: cat.models };
  },
);

export const getCategories = createServerFn({ method: "GET" }).handler(async (): Promise<Category[]> => {
  const { getCatalog } = await import("./catalog.server");
  return (await getCatalog()).categories;
});

const listSchema = z.object({
  category: z.string().max(80).optional(),
  q: z.string().max(120).optional(),
  makeSlug: z.string().max(60).optional(),
  modelSlug: z.string().max(60).optional(),
  year: z.number().int().min(1980).max(2030).optional(),
  sort: z.enum(["relevance", "price_asc", "price_desc", "name"]).optional(),
  maxPrice: z.number().optional(),
  pickupToday: z.boolean().optional(),
  /** When set, the server filters by fit/seven-seater rules and returns one page of card-only products. */
  page: z.number().int().min(1).max(500).optional(),
  pageSize: z.number().int().min(1).max(48).optional(),
  vehicleMakeId: z.string().max(60).optional(),
  vehicleModelId: z.string().max(60).optional(),
  vehicleYear: z.number().int().min(1950).max(2035).optional(),
  /** "{make}-{model}" from a model page's category tile. */
  vehicleSlug: z.string().max(120).optional(),
});

export interface ProductListResult {
  products: (Product & { fit: FitVerdict })[];
  categories: Category[];
  total: number;
  vehicle: VehicleSelection | null;
  /** Present on paginated calls. */
  page?: number;
  pages?: number;
  /** Lowest current price across the whole unfiltered listing (SEO titles). */
  minPrice?: number;
}

export const listProducts = createServerFn({ method: "GET" })
  .inputValidator((d: unknown) => listSchema.parse(d ?? {}))
  .handler(async ({ data }): Promise<ProductListResult> => {
    const { getCatalog, fitVerdict, resolveVehicle } = await import("./catalog.server");
    const { effectivePrice } = await import("./format");
    const cat = await getCatalog();
    const fromSlug = data.vehicleSlug ? cat.makes.filter((mk) => data.vehicleSlug!.startsWith(mk.slug + "-")).map((mk) => resolveVehicle(cat, { makeSlug: mk.slug, modelSlug: data.vehicleSlug!.slice(mk.slug.length + 1), year: null })).find(Boolean) ?? null : null;
    const vehicle = fromSlug ?? (data.makeSlug && data.modelSlug ? resolveVehicle(cat, { makeSlug: data.makeSlug, modelSlug: data.modelSlug, year: data.year ?? null }) : null);
    const v = vehicle ? { makeId: vehicle.makeId, modelId: vehicle.modelId, year: vehicle.year } : null;
    const q = data.q?.trim().toLowerCase();
    const { smartSearch } = await import("./smart-search");
    const base = q ? smartSearch(cat.products, q, cat.makes, cat.models) : cat.products;
    let products = base
      .filter((p) => !data.category || p.category_slug === data.category)
      .filter((p) => data.maxPrice == null || effectivePrice(p) <= data.maxPrice)
      .filter((p) => !data.pickupToday || p.pickup_today_available)
      .map((p) => ({ ...p, fit: fitVerdict(p, v) }))
      .filter((p) => p.fit !== "not_compatible");
    const sort = data.sort ?? "relevance";
    if (sort === "price_asc") products = products.sort((a, b) => effectivePrice(a) - effectivePrice(b));
    else if (sort === "price_desc") products = products.sort((a, b) => effectivePrice(b) - effectivePrice(a));
    else if (sort === "name") products = products.sort((a, b) => a.name.localeCompare(b.name));
    else products = products.sort((a, b) => (a.fit === b.fit ? 0 : a.fit === "fits" ? -1 : b.fit === "fits" ? 1 : 0));
    if (data.pageSize) {
      const prices = products.map((p) => effectivePrice(p)).filter((n) => n > 0);
      const minPrice = prices.length ? Math.min(...prices) : 0;
      const shopper = data.vehicleMakeId ? { makeId: data.vehicleMakeId, modelId: data.vehicleModelId ?? null, year: data.vehicleYear ?? null } : null;
      const visible = products
        .filter((p) => sevenSeaterVisible(p, !!shopper || !!v, data.q))
        .map((p) => (shopper ? { ...p, fit: fitVerdict(p, shopper) } : p))
        .filter((p) => p.fit !== "not_compatible");
      const pages = Math.max(1, Math.ceil(visible.length / data.pageSize));
      const page = Math.min(Math.max(1, data.page ?? 1), pages);
      const slice = visible.slice((page - 1) * data.pageSize, page * data.pageSize).map(cardProduct);
      return { products: slice, categories: cat.categories, total: visible.length, vehicle, page, pages, minPrice };
    }
    return { products: products.map(leanProduct), categories: cat.categories, total: products.length, vehicle };
  });

export interface ProductDetailResult {
  product: Product;
  related: Product[];
  fitsVehicles: { makeName: string; modelName: string | null; years: string | null; note: string | null }[];
  reviews: ProductReview[];
  reviewSummary: ReviewSummary;
}

export const getProduct = createServerFn({ method: "GET" })
  .inputValidator((d: unknown) => z.object({ slug: z.string().max(200) }).parse(d))
  .handler(async ({ data }): Promise<ProductDetailResult | null> => {
    const { getCatalog } = await import("./catalog.server");
    const cat = await getCatalog();
    const product = cat.products.find((p) => p.slug === data.slug);
    if (!product) return null;
    const related = cat.products
      .filter((p) => p.id !== product.id && p.category_id === product.category_id)
      .slice(0, 8)
      .map((p) => ({ ...leanProduct(p), features: [], fitment_notes: null }));
    const fitsVehicles = product.compatibility.map((c) => ({
      makeName: c.make_name ?? "",
      modelName: c.model_name ?? null,
      years: c.year_start || c.year_end ? `${c.year_start ?? ""}${c.year_start && c.year_end && c.year_start !== c.year_end ? "–" + c.year_end : ""}` : null,
      note: c.note,
    }));
    const { approvedReviews } = await import("./reviews.server");
    const { reviews, summary } = await approvedReviews(product.id);
    return { product, related, fitsVehicles, reviews, reviewSummary: summary };
  });


export const checkFit = createServerFn({ method: "GET" })
  .inputValidator((d: unknown) =>
    z.object({ productId: z.string().uuid(), makeId: z.string().uuid(), modelId: z.string().uuid().nullable(), year: z.number().int().nullable() }).parse(d),
  )
  .handler(async ({ data }): Promise<{ verdict: FitVerdict; note: string | null }> => {
    const { getCatalog, fitVerdict } = await import("./catalog.server");
    const cat = await getCatalog();
    const product = cat.products.find((p) => p.id === data.productId);
    if (!product) return { verdict: "unknown", note: null };
    const verdict = fitVerdict(product, { makeId: data.makeId, modelId: data.modelId, year: data.year });
    const row = product.compatibility.find((c) => c.make_id === data.makeId && (c.model_id == null || c.model_id === data.modelId));
    return { verdict, note: row?.note ?? null };
  });

export interface ModelPageData {
  vehicle: VehicleSelection;
  model: Pick<VehicleModel, "id" | "seats" | "year_start" | "year_end">;
  modelSpecificCount: number;
  specificCount: number;
  universalCount: number;
  /** Vehicle-specific cards shown on the page (max MODEL_SPECIFIC_LIMIT). */
  specific: CardItem[];
  /** One row of universal-fit add-ons (max MODEL_ADDON_LIMIT). */
  addons: CardItem[];
  tiles: { slug: string; name: string; count: number }[];
  installations: { id: string; title: string; cover: string; alt: string; url: string }[];
  /** Admin-chosen clean header photo; no automatic fallback to screenshots with price overlays. */
  hero: { cover: string; alt: string } | null;
  /** Remaining vehicle-specific products beyond the shown cards, linked as text so every one is reachable. */
  allSpecific: { slug: string; name: string }[];
  faqs: { q: string; a: string }[];
}

export const MODEL_SPECIFIC_LIMIT = 12;
export const MODEL_ADDON_LIMIT = 8;

export const getVehiclePage = createServerFn({ method: "GET" })
  .inputValidator((d: unknown) => z.object({ makeSlug: z.string().max(60), modelSlug: z.string().max(60), year: z.number().int().nullable().optional() }).parse(d))
  .handler(async ({ data }): Promise<ModelPageData | null> => {
    const { getCatalog, resolveVehicle, productsForVehicle, publicClient } = await import("./catalog.server");
    const { vehicleFaqs } = await import("./vehicle-faqs");
    const cat = await getCatalog();
    const vehicle = resolveVehicle(cat, { makeSlug: data.makeSlug, modelSlug: data.modelSlug, year: data.year ?? null });
    if (!vehicle) return null;
    const model = cat.models.find((m) => m.id === vehicle.modelId);
    if (!model) return null;
    const all = productsForVehicle(cat, vehicle);
    const specific = all.filter((x) => x.fit === "fits").map((x) => x.product);
    const universal = all.filter((x) => x.fit === "universal").map((x) => x.product);
    const categoryCounts = cat.categories
      .map((category) => ({ category, count: all.filter((x) => x.product.category_id === category.id).length }))
      .filter((c) => c.count > 0);
    const mustHave = (p: Product) => Math.min(999, ...p.tags.filter((t) => t.slug === "must-have").map((t) => t.priority));
    // One add-on per category first, so the row mixes holders, triangles, fresheners, jump starters, etc.
    const ranked = [...universal].sort((a, b) => mustHave(a) - mustHave(b));
    const addons = ranked.filter((p, i, arr) => arr.findIndex((q) => q.category_id === p.category_id) === i)
      .concat(ranked.filter((p, i, arr) => arr.findIndex((q) => q.category_id === p.category_id) !== i))
      .slice(0, MODEL_ADDON_LIMIT);
    const modelName = model.name.replace(/[%_,()]/g, "");
    const sb = publicClient();
    const [inst, heroRow] = await Promise.all([
      sb.from("installations").select("id,title,cover_small,cover_image,cover_alt,source_url")
        .eq("is_visible", true).ilike("vehicle_model", `%${modelName}%`).order("display_order").limit(3),
      model.hero_installation_id ? sb.from("installations").select("cover_image,cover_small,cover_alt").eq("is_visible", true).eq("id", model.hero_installation_id).maybeSingle() : Promise.resolve({ data: null }),
    ]);
    const h = heroRow.data;
    const heroCover = h ? h.cover_image ?? h.cover_small : null;
    const hero = h && heroCover && h.cover_alt ? { cover: heroCover, alt: h.cover_alt } : null;
    const installations = (inst.data ?? []).flatMap((r) => { const cover = r.cover_small ?? r.cover_image; return cover && r.cover_alt ? [{ id: r.id, title: r.title ?? r.cover_alt, cover, alt: r.cover_alt, url: r.source_url }] : []; });
    return {
      vehicle,
      model: { id: model.id, seats: model.seats, year_start: model.year_start, year_end: model.year_end },
      modelSpecificCount: modelSpecificProducts(cat.products, vehicle.makeId, vehicle.modelId).length,
      specificCount: specific.length,
      universalCount: universal.length,
      specific: specific.slice(0, MODEL_SPECIFIC_LIMIT).map(cardItem),
      addons: addons.map(cardItem),
      tiles: categoryCounts.map(({ category, count }) => ({ slug: category.slug, name: category.name, count })),
      installations,
      hero,
      allSpecific: specific.slice(MODEL_SPECIFIC_LIMIT).map((p) => ({ slug: p.slug, name: p.name })),
      faqs: vehicleFaqs({ vehicle, seats: model.seats, specific, universal, categories: categoryCounts.map(({ category, count }) => ({ name: category.name, slug: category.slug, count })) }),
    };
  });

function slimProduct<T extends { description: string | null; images: string[]; features: string[]; compatibility: unknown[]; fitment_notes?: string | null }>(p: T): T {
  return { ...p, description: null, images: [], features: [], compatibility: [], fitment_notes: null };
}

/** Homepage carousels show at most this many products, and no product appears in two sections. */
const HOME_SECTION_LIMIT = 8;

export const getHomeData = createServerFn({ method: "GET" }).handler(async () => {
  const { getCatalog } = await import("./catalog.server");
  const cat = await getCatalog();
  const tagPriority = (p: (typeof cat.products)[number]) => Math.min(...p.tags.filter((t) => t.slug === "must-have").map((t) => t.priority));
  // Rank by recommendation priority (most recommended first), then pick the top
  // product per category so different categories are represented, filling any
  // remaining slots with the next best products.
  const mustHaves = cat.products
    .filter((p) => p.tags.some((t) => t.slug === "must-have" && t.priority <= 40))
    .sort((a, b) => tagPriority(a) - tagPriority(b));
  const featured = mustHaves
    .filter((p, i, arr) => arr.findIndex((q) => q.category_id === p.category_id) === i)
    .concat(mustHaves.filter((p, i, arr) => arr.findIndex((q) => q.category_id === p.category_id) !== i))
    .slice(0, HOME_SECTION_LIMIT);
  const featuredModels = cat.models
    .filter((m) => m.is_featured && modelIsIndexable(cat.products, m.make_id, m.id))
    .map((m) => ({ ...m, makeName: cat.makes.find((x) => x.id === m.make_id)!.name, makeSlug: cat.makes.find((x) => x.id === m.make_id)!.slug }));
  // Most-viewed seat covers: ranked by recommendation priority (lower = more
  // recommended/popular). 7-seater sets are excluded from the generic list.
  const { isSevenSeaterOnly } = await import("./fit");
  const seatPriority = (p: (typeof cat.products)[number]) => (p.tags.length ? Math.min(...p.tags.map((t) => t.priority)) : 999);
  const seatCovers = cat.products
    .filter((p) => p.category_slug === "seat-covers" && !isSevenSeaterOnly(p))
    .sort((a, b) => seatPriority(a) - seatPriority(b) || (a.sale_price != null ? -1 : 0) - (b.sale_price != null ? -1 : 0))
    .filter((p) => !featured.some((f) => f.id === p.id))
    .slice(0, HOME_SECTION_LIMIT);
  // Road safety line-up, pinned in the order the assistant recommends them
  // (FRSC essentials first, then breakdown/recovery gear, then visibility & security).
  const SAFETY_ORDER = [
    "car-emergency-kit",
    "big-red-10-ton-hydraulic-jack",
    "high-power-jump-starter-kit-power-bank",
    "c-caution-warning-triangle-sign",
    "1kg-fire-extinguisher-usable-in",
    "towing-belt-tow-rope-with-safety-hooks",
    "steering-wheel-seat-belt-lock",
    "4-way-universal-cross-wheel-spanner",
    "crest-31-piece-tool-kit-set",
    "c-tone-waterproof-car-first-aid-kit",
  ];
  const roadSafety = SAFETY_ORDER.map((s) => cat.products.find((p) => p.slug === s)).filter((p): p is (typeof cat.products)[number] => Boolean(p))
    .filter((p) => !featured.some((f) => f.id === p.id) && !seatCovers.some((f) => f.id === p.id))
    .slice(0, HOME_SECTION_LIMIT);
  const { getSettings } = await import("./blog.server");
  const settings = await getSettings().catch(() => ({}) as Record<string, string>);
  return {
    settings,
    indexableModelIds: cat.models.filter((m) => modelIsIndexable(cat.products, m.make_id, m.id)).map((m) => m.id),
    categories: cat.categories,
    // Cards only need summary fields; dropping descriptions/fitment lists keeps
    // the homepage payload small for slow mobile networks.
    featured: featured.map(slimProduct),
    featuredModels: featuredModels.slice(0, 12),
    seatCovers: seatCovers.map(slimProduct),
    roadSafety: roadSafety.map(slimProduct),
    // Same rule as the default /shop listing (7-seater-only covers hidden until a vehicle is chosen)
    // so the homepage and shop never disagree on the catalogue size.
    productCount: cat.products.filter((p) => sevenSeaterVisible(p, false)).length,
  };
});

/** Resolve `/toyota-camry-accessories`-style slugs (make slugs may contain hyphens). */
export const getVehiclePageBySlug = createServerFn({ method: "GET" })
  .inputValidator((d: unknown) => z.object({ slug: z.string().max(120), year: z.number().int().nullable().optional() }).parse(d))
  .handler(async ({ data }): Promise<ModelPageData | null> => {
    const { getCatalog } = await import("./catalog.server");
    const cat = await getCatalog();
    const m = data.slug.match(/^(.+)-accessories$/);
    if (!m) return null;
    const rest = m[1]!;
    for (const make of cat.makes) {
      if (rest.startsWith(make.slug + "-")) {
        const modelSlug = rest.slice(make.slug.length + 1);
        if (cat.models.some((x) => x.make_id === make.id && x.slug === modelSlug)) {
          return getVehiclePage({ data: { makeSlug: make.slug, modelSlug, year: data.year ?? null } });
        }
      }
    }
    return null;
  });

export const getAllVehicles = createServerFn({ method: "GET" }).handler(async () => {
  const { getCatalog } = await import("./catalog.server");
  const cat = await getCatalog();
  return cat.makes.map((make) => ({
    ...make,
    models: cat.models.filter((m) => m.make_id === make.id).map((m) => ({ ...m, productCount: modelSpecificProducts(cat.products, make.id, m.id).length })),
  }));
});

export interface InfoCategory { name: string; slug: string; count: number; minPrice: number; maxPrice: number }
export interface InfoProduct { name: string; slug: string; price: number; image: string | null; category: string; inStock: boolean }

/** Plain-text /info page: live category price ranges, fitted makes and one cheapest product per category. */
export const getInfoData = createServerFn({ method: "GET" }).handler(async () => {
  const { getCatalog } = await import("./catalog.server");
  const { effectivePrice } = await import("./format");
  const cat = await getCatalog();
  const live = cat.products.filter((p) => p.stock_status !== "out_of_stock");
  const categories: InfoCategory[] = [];
  const products: InfoProduct[] = [];
  for (const c of [...cat.categories].sort((a, b) => a.sort_order - b.sort_order)) {
    const items = live.filter((p) => p.category_id === c.id);
    if (!items.length) continue;
    const prices = items.map((p) => effectivePrice(p));
    categories.push({ name: c.name, slug: c.slug, count: items.length, minPrice: Math.min(...prices), maxPrice: Math.max(...prices) });
    const cheapest = items.reduce((a, b) => (effectivePrice(b) < effectivePrice(a) ? b : a));
    products.push({ name: cheapest.name, slug: cheapest.slug, price: effectivePrice(cheapest), image: cheapest.image, category: c.name, inStock: true });
  }
  const fittedMakeIds = new Set(cat.products.flatMap((p) => p.compatibility.map((x) => x.make_id)));
  const makes = cat.makes.filter((m) => fittedMakeIds.has(m.id)).map((m) => m.name).sort();
  return { categories, products, makes };
});
