import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import type { Category, FitVerdict, Product, ProductReview, ReviewSummary, VehicleMake, VehicleModel, VehicleSelection } from "./types";
import { sevenSeaterVisible } from "./fit";
import { modelIsIndexable, modelSpecificProducts } from "./vehicle-consolidation";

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
});

export interface ProductListResult {
  products: (Product & { fit: FitVerdict })[];
  categories: Category[];
  total: number;
  vehicle: VehicleSelection | null;
}

export const listProducts = createServerFn({ method: "GET" })
  .inputValidator((d: unknown) => listSchema.parse(d ?? {}))
  .handler(async ({ data }): Promise<ProductListResult> => {
    const { getCatalog, fitVerdict, resolveVehicle } = await import("./catalog.server");
    const { effectivePrice } = await import("./format");
    const cat = await getCatalog();
    const vehicle = data.makeSlug && data.modelSlug ? resolveVehicle(cat, { makeSlug: data.makeSlug, modelSlug: data.modelSlug, year: data.year ?? null }) : null;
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
    return { products, categories: cat.categories, total: products.length, vehicle };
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
      .slice(0, 8);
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

export interface VehiclePageData {
  vehicle: VehicleSelection;
  model: VehicleModel;
  specific: Product[];
  modelSpecificCount: number;
  universal: Product[];
  essentials: Product[];
  popular: Product[];
  relatedModels: (VehicleModel & { makeName: string; makeSlug: string })[];
  categoryCounts: { category: Category; count: number }[];
}

export const getVehiclePage = createServerFn({ method: "GET" })
  .inputValidator((d: unknown) => z.object({ makeSlug: z.string().max(60), modelSlug: z.string().max(60), year: z.number().int().nullable().optional() }).parse(d))
  .handler(async ({ data }): Promise<VehiclePageData | null> => {
    const { getCatalog, resolveVehicle, productsForVehicle } = await import("./catalog.server");
    const cat = await getCatalog();
    const vehicle = resolveVehicle(cat, { makeSlug: data.makeSlug, modelSlug: data.modelSlug, year: data.year ?? null });
    if (!vehicle) return null;
    const model = cat.models.find((m) => m.id === vehicle.modelId);
    if (!model) return null;
    const all = productsForVehicle(cat, vehicle);
    const specific = all.filter((x) => x.fit === "fits").map((x) => x.product);
    const universal = all.filter((x) => x.fit === "universal").map((x) => x.product);
    const byTag = (slug: string, n: number) =>
      all
        .map((x) => ({ p: x.product, t: x.product.tags.find((t) => t.slug === slug) }))
        .filter((x) => x.t)
        .sort((a, b) => a.t!.priority - b.t!.priority)
        .map((x) => x.p)
        .filter((p, i, arr) => arr.findIndex((q) => q.category_id === p.category_id) === i || i < 2)
        .slice(0, n);
    const essentials = byTag("must-have", 6);
    const popular = byTag(model.seats >= 7 ? "family" : "interior", 6);
    const relatedModels = cat.models
      .filter((m) => m.id !== model.id && (m.make_id === model.make_id || m.body_type === model.body_type))
      .filter((m) => m.is_featured && modelIsIndexable(cat.products, m.make_id, m.id))
      .slice(0, 8)
      .map((m) => {
        const mk = cat.makes.find((x) => x.id === m.make_id);
        return mk ? { ...m, makeName: mk.name, makeSlug: mk.slug } : null;
      }).filter((m): m is NonNullable<typeof m> => m != null);
    const categoryCounts = cat.categories
      .map((category) => ({ category, count: all.filter((x) => x.product.category_id === category.id).length }))
      .filter((c) => c.count > 0);
    return { vehicle, model, specific, modelSpecificCount: modelSpecificProducts(cat.products, vehicle.makeId, vehicle.modelId).length, universal, essentials, popular, relatedModels, categoryCounts };
  });

function slimProduct<T extends { description: string | null; images: string[]; features: string[]; compatibility: unknown[]; fitment_notes?: string | null }>(p: T): T {
  return { ...p, description: null, images: [], features: [], compatibility: [], fitment_notes: null };
}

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
    .slice(0, 10);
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
    .slice(0, 10);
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
  const roadSafety = SAFETY_ORDER.map((s) => cat.products.find((p) => p.slug === s)).filter((p): p is (typeof cat.products)[number] => Boolean(p));
  const { getSettings } = await import("./blog.server");
  const settings = await getSettings().catch(() => ({}) as Record<string, string>);
  return {
    settings,
    makes: cat.makes,
    models: cat.models,
    indexableModelIds: cat.models.filter((m) => modelIsIndexable(cat.products, m.make_id, m.id)).map((m) => m.id),
    categories: cat.categories,
    // Cards only need summary fields; dropping descriptions/fitment lists keeps
    // the homepage payload small for slow mobile networks.
    featured: featured.map(slimProduct),
    featuredModels,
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
  .handler(async ({ data }): Promise<VehiclePageData | null> => {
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
