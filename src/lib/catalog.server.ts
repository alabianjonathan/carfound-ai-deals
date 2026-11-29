import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { indexableProductEntries } from "./retired-content";
import type { Database } from "@/integrations/supabase/types";
import type {
  Category,
  Compatibility,
  FitmentStatus,
  FitVerdict,
  Product,
  VehicleMake,
  VehicleModel,
  VehicleSelection,
} from "./types";

let _client: SupabaseClient<Database> | undefined;

/** Publishable-key client: respects the public read-only RLS policies. */
export function publicClient(): SupabaseClient<Database> {
  if (_client) return _client;
  const url = process.env["SUPABASE_URL"];
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !key) throw new Error("Catalog client misconfigured: SUPABASE_URL / SUPABASE_PUBLISHABLE_KEY missing");
  _client = createClient<Database>(url, key, {
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const h = new Headers(init?.headers);
        if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`) h.delete("Authorization");
        h.set("apikey", key);
        return fetch(input, { ...init, headers: h });
      },
    },
  });
  return _client;
}

export interface CatalogSnapshot {
  categories: Category[];
  makes: VehicleMake[];
  models: VehicleModel[];
  products: Product[];
  loadedAt: number;
}

let snapshot: CatalogSnapshot | null = null;
/**
 * When a background refresh started. Promises must never be shared between
 * requests: the Worker drops a promise once the request that created it ends,
 * so another visitor awaiting it would hang forever (blank screen).
 */
let refreshingSince = 0;
/** Fresh window: serve from memory with no database reads. */
const TTL_MS = 5 * 60_000;
/** After TTL, keep serving the old snapshot instantly while one background refresh runs. */
const STALE_MS = 30 * 60_000;
/** A refresh cut off with its request never reports back; allow another after this. */
const REFRESH_GUARD_MS = 30_000;

/** Drop the cached snapshot so the next read reflects admin edits immediately. */
export function invalidateCatalog(): void {
  snapshot = null;
}

export async function getCatalog(): Promise<CatalogSnapshot> {
  const now = Date.now();
  const age = snapshot ? now - snapshot.loadedAt : Infinity;
  if (snapshot && age < TTL_MS) return snapshot;
  if (snapshot && age < STALE_MS) {
    // Stale-while-revalidate: visitors never wait for (or multiply) catalogue reloads.
    if (now - refreshingSince > REFRESH_GUARD_MS) {
      refreshingSince = now;
      void refresh(snapshot)
        .catch(() => {})
        .finally(() => (refreshingSince = 0));
    }
    return snapshot;
  }
  // No usable snapshot: this request loads its own copy rather than awaiting another request's promise.
  return refresh(snapshot);
}

async function refresh(previous: CatalogSnapshot | null): Promise<CatalogSnapshot> {
  try {
    return await loadCatalogWithRetry();
  } catch (error) {
    // Stale-while-error: a brief database hiccup must not 500 whole pages.
    console.error("[catalog] load failed", error);
    if (previous) return previous;
    throw error;
  }
}

/**
 * Upstream Cloudflare/PostgREST timeouts (522/504) are usually momentary, and a
 * cold isolate has no stale snapshot to fall back on — so retry briefly before
 * letting the failure surface.
 */
async function loadCatalogWithRetry(attempts = 3): Promise<CatalogSnapshot> {
  let lastError: unknown;
  for (let i = 0; i < attempts; i++) {
    try {
      return await loadCatalog();
    } catch (error) {
      lastError = error;
      if (i < attempts - 1) await new Promise((r) => setTimeout(r, 250 * (i + 1)));
    }
  }
  throw lastError;
}

async function loadCatalog(): Promise<CatalogSnapshot> {
  const sb = publicClient();
  const [cats, makes, models, prods, compat, ptags, tags] = await Promise.all([
    sb.from("categories").select("id,name,slug,description,icon,sort_order").order("sort_order"),
    sb.from("vehicle_makes").select("id,name,slug").order("sort_order"),
    sb
      .from("vehicle_models")
      .select("id,make_id,name,slug,body_type,seats,year_start,year_end,is_featured,hero_installation_id")
      .order("sort_order"),
    sb
      .from("products")
      .select(
        "id,name,slug,description,price,sale_price,sale_ends_at,image,images,category_id,brand,sku,stock_status,fitment_type,fitment_status,fitment_notes,installation_available,installation_price,seo_short_name,bundle_eligible,product_priority,pickup_today_available,features,updated_at",
      )
      .eq("is_active", true)
      .order("name"),
    sb.from("product_vehicle_compatibility").select("product_id,make_id,model_id,year_start,year_end,note"),
    sb.from("product_recommendation_tags").select("product_id,tag_id,priority"),
    sb.from("recommendation_tags").select("id,slug"),
  ]);
  const firstError = [cats, makes, models, prods, compat, ptags, tags].find((r) => r.error)?.error;
  if (firstError) throw new Error(`Catalog load failed: ${firstError.message}`);

  const catById = new Map((cats.data ?? []).map((c) => [c.id, c]));
  const makeById = new Map((makes.data ?? []).map((m) => [m.id, m]));
  const modelById = new Map((models.data ?? []).map((m) => [m.id, m]));
  const tagById = new Map((tags.data ?? []).map((t) => [t.id, t.slug]));

  const compatByProduct = new Map<string, Compatibility[]>();
  for (const c of compat.data ?? []) {
    const arr = compatByProduct.get(c.product_id) ?? [];
    arr.push({
      make_id: c.make_id,
      model_id: c.model_id,
      year_start: c.year_start,
      year_end: c.year_end,
      note: c.note,
      make_name: makeById.get(c.make_id)?.name,
      model_name: c.model_id ? modelById.get(c.model_id)?.name : undefined,
    });
    compatByProduct.set(c.product_id, arr);
  }
  const tagsByProduct = new Map<string, { slug: string; priority: number }[]>();
  for (const t of ptags.data ?? []) {
    const slug = tagById.get(t.tag_id);
    if (!slug) continue;
    const arr = tagsByProduct.get(t.product_id) ?? [];
    arr.push({ slug, priority: t.priority });
    tagsByProduct.set(t.product_id, arr);
  }

  const products: Product[] = (prods.data ?? []).map((p) => {
    const cat = p.category_id ? catById.get(p.category_id) : undefined;
    return {
      id: p.id,
      name: p.name,
      slug: p.slug,
      description: p.description,
      price: Number(p.price),
      sale_price: p.sale_price == null ? null : Number(p.sale_price),
      sale_ends_at: p.sale_ends_at,
      image: p.image,
      images: Array.isArray(p.images) ? (p.images as string[]) : [],
      category_id: p.category_id,
      category_name: cat?.name ?? null,
      category_slug: cat?.slug ?? null,
      brand: p.brand,
      sku: p.sku,
      stock_status: p.stock_status as Product["stock_status"],
      fitment_type: p.fitment_type as Product["fitment_type"],
      fitment_status: (p.fitment_status ?? null) as FitmentStatus | null,
      fitment_notes: p.fitment_notes ?? null,
      installation_available: !!p.installation_available,
      installation_price: p.installation_price == null ? null : Number(p.installation_price),
      bundle_eligible: p.bundle_eligible !== false,
      product_priority: p.product_priority ?? 0,
      pickup_today_available: p.pickup_today_available,
      features: p.features ?? [],
      updated_at: p.updated_at,
      compatibility: compatByProduct.get(p.id) ?? [],
      tags: tagsByProduct.get(p.id) ?? [],
    };
  });

  snapshot = {
    categories: cats.data ?? [],
    makes: makes.data ?? [],
    models: models.data ?? [],
    products: indexableProductEntries(products),
    loadedAt: Date.now(),
  };
  return snapshot;
}

/** Deterministic fit verdict — only ever derived from stored compatibility rows. */
export function fitVerdict(
  product: Product,
  vehicle: { makeId: string; modelId: string | null; year: number | null } | null,
): FitVerdict {
  if (!vehicle) return "unknown";
  // Admin override wins, but it can only ever weaken a claim — never invent a confirmed fit.
  if (product.fitment_status === "confirm_before_ordering") return "unknown";
  if (product.fitment_status === "universal") return "universal";
  if (product.fitment_type === "universal") return "universal";
  const rows = product.compatibility;
  if (rows.length === 0) return "unknown";
  const makeRows = rows.filter((r) => r.make_id === vehicle.makeId);
  if (makeRows.length === 0) return "not_compatible";
  if (product.fitment_type === "make_specific") return "fits";
  // vehicle_specific
  if (!vehicle.modelId) {
    // Same make but model unknown; make-level rows count as fit, model rows need a model.
    return makeRows.some((r) => r.model_id == null) ? "fits" : "unknown";
  }
  const modelRows = makeRows.filter((r) => r.model_id == null || r.model_id === vehicle.modelId);
  if (modelRows.length === 0) return "not_compatible";
  if (vehicle.year == null) return "fits";
  const yearOk = modelRows.some(
    (r) =>
      (r.year_start == null || vehicle.year! >= r.year_start) &&
      (r.year_end == null || vehicle.year! <= r.year_end),
  );
  return yearOk ? "fits" : "not_compatible";
}

export function resolveVehicle(
  cat: CatalogSnapshot,
  input: { makeSlug?: string | null; modelSlug?: string | null; makeId?: string | null; modelId?: string | null; year?: number | null },
): VehicleSelection | null {
  const make = cat.makes.find((m) => m.id === input.makeId || m.slug === input.makeSlug);
  if (!make) return null;
  const model = cat.models.find(
    (m) => m.make_id === make.id && (m.id === input.modelId || m.slug === input.modelSlug),
  );
  if (!model) return null;
  return {
    makeId: make.id,
    makeName: make.name,
    makeSlug: make.slug,
    modelId: model.id,
    modelName: model.name,
    modelSlug: model.slug,
    year: input.year ?? null,
  };
}

/** Products that fit (or are universal for) a vehicle, sorted: specific fits first. */
export function productsForVehicle(cat: CatalogSnapshot, vehicle: VehicleSelection) {
  const v = { makeId: vehicle.makeId, modelId: vehicle.modelId, year: vehicle.year };
  return cat.products
    .map((p) => ({ product: p, fit: fitVerdict(p, v) }))
    .filter((x) => x.fit === "fits" || x.fit === "universal")
    .sort((a, b) => (a.fit === b.fit ? 0 : a.fit === "fits" ? -1 : 1));
}
