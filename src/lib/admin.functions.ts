import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

/* ------------------------------------------------------------------ */
/* Shared                                                              */
/* ------------------------------------------------------------------ */

type Ctx = { supabase: any; userId: string };

async function isAdmin(ctx: Ctx): Promise<boolean> {
  const { data, error } = await ctx.supabase.rpc("has_role", { _user_id: ctx.userId, _role: "admin" });
  if (error) {
    console.error("has_role failed", error);
    return false;
  }
  return data === true;
}

async function requireAdmin(ctx: Ctx) {
  if (!(await isAdmin(ctx))) throw new Error("Forbidden: super admin only");
}

function slugify(s: string): string {
  return s
    .toLowerCase()
    .replace(/[₦&]/g, " ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 90);
}

async function bustCache() {
  const { invalidateCatalog } = await import("./catalog.server");
  invalidateCatalog();
}

/* ------------------------------------------------------------------ */
/* Access                                                              */
/* ------------------------------------------------------------------ */

/** Default super admin — automatically granted the admin role on sign-in. */
export const DEFAULT_ADMIN = { name: "Ikwu Onyeka", email: "jonathanjude22@gmail.com" } as const;

/** Who am I? The default admin account is auto-promoted the first time it signs in. */
export const getAdminStatus = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const claims = context.claims as { email?: string; user_metadata?: { full_name?: string } } | undefined;
    const email = claims?.email ?? null;
    let admin = await isAdmin(context);
    if (!admin && email && email.toLowerCase() === DEFAULT_ADMIN.email) {
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      const { error } = await supabaseAdmin.from("user_roles").insert({ user_id: context.userId, role: "admin" });
      if (error && !/duplicate/i.test(error.message)) console.error("auto-grant admin failed", error);
      admin = await isAdmin(context);
    }
    const name = claims?.user_metadata?.full_name ?? (email?.toLowerCase() === DEFAULT_ADMIN.email ? DEFAULT_ADMIN.name : null);
    return { isAdmin: admin, email, name, userId: context.userId };
  });

/* ------------------------------------------------------------------ */
/* Dashboard                                                           */
/* ------------------------------------------------------------------ */

export const getAdminOverview = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await requireAdmin(context);
    const sb = context.supabase;
    const [all, active, onSale, cats, models] = await Promise.all([
      sb.from("products").select("id", { count: "exact", head: true }),
      sb.from("products").select("id", { count: "exact", head: true }).eq("is_active", true),
      sb.from("products").select("id", { count: "exact", head: true }).not("sale_price", "is", null),
      sb.from("categories").select("id", { count: "exact", head: true }),
      sb.from("vehicle_models").select("id", { count: "exact", head: true }),
    ]);
    return {
      products: all.count ?? 0,
      active: active.count ?? 0,
      hidden: (all.count ?? 0) - (active.count ?? 0),
      onSale: onSale.count ?? 0,
      categories: cats.count ?? 0,
      models: models.count ?? 0,
    };
  });

/** Reference lists needed by the product form. */
export const getAdminMeta = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await requireAdmin(context);
    const sb = context.supabase;
    const [cats, tags, makes, models] = await Promise.all([
      sb.from("categories").select("id,name,slug").order("sort_order"),
      sb.from("recommendation_tags").select("id,name,slug").order("name"),
      sb.from("vehicle_makes").select("id,name,slug").order("sort_order"),
      sb.from("vehicle_models").select("id,make_id,name,slug,year_start,year_end").order("sort_order"),
    ]);
    return {
      categories: (cats.data ?? []) as { id: string; name: string; slug: string }[],
      tags: (tags.data ?? []) as { id: string; name: string; slug: string }[],
      makes: (makes.data ?? []) as { id: string; name: string; slug: string }[],
      models: (models.data ?? []) as { id: string; make_id: string; name: string; slug: string; year_start: number; year_end: number }[],
    };
  });

/* ------------------------------------------------------------------ */
/* Products                                                            */
/* ------------------------------------------------------------------ */

const listSchema = z.object({
  q: z.string().trim().max(120).optional(),
  categoryId: z.string().uuid().optional(),
  status: z.enum(["all", "active", "hidden"]).optional(),
  page: z.number().int().min(1).optional(),
});

export interface AdminProductRow {
  id: string;
  name: string;
  slug: string;
  price: number;
  sale_price: number | null;
  image: string | null;
  brand: string | null;
  stock_status: string;
  fitment_type: string;
  is_active: boolean;
  pickup_today_available: boolean;
  category_id: string | null;
  category_name: string | null;
  updated_at: string;
}

export const listAdminProducts = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => listSchema.parse(d ?? {}))
  .handler(async ({ context, data }) => {
    await requireAdmin(context);
    const size = 25;
    const page = data.page ?? 1;
    let q = context.supabase
      .from("products")
      .select("id,name,slug,price,sale_price,image,brand,stock_status,fitment_type,is_active,pickup_today_available,category_id,updated_at,categories(name)", { count: "exact" })
      .order("updated_at", { ascending: false })
      .range((page - 1) * size, page * size - 1);
    if (data.q) q = q.ilike("name", `%${data.q}%`);
    if (data.categoryId) q = q.eq("category_id", data.categoryId);
    if (data.status === "active") q = q.eq("is_active", true);
    if (data.status === "hidden") q = q.eq("is_active", false);
    const { data: rows, error, count } = await q;
    if (error) throw new Error(error.message);
    const items: AdminProductRow[] = (rows ?? []).map((r: any) => ({
      id: r.id,
      name: r.name,
      slug: r.slug,
      price: Number(r.price),
      sale_price: r.sale_price == null ? null : Number(r.sale_price),
      sale_ends_at: r.sale_ends_at ?? null,
      image: r.image,
      brand: r.brand,
      stock_status: r.stock_status,
      fitment_type: r.fitment_type,
      is_active: r.is_active,
      pickup_today_available: !!r.pickup_today_available,
      category_id: r.category_id,
      category_name: r.categories?.name ?? null,
      updated_at: r.updated_at,
    }));
    return { items, total: count ?? 0, page, pages: Math.max(1, Math.ceil((count ?? 0) / size)) };
  });

const compatSchema = z.object({
  make_id: z.string().uuid(),
  model_id: z.string().uuid().nullable(),
  year_start: z.number().int().min(1980).max(2035).nullable(),
  year_end: z.number().int().min(1980).max(2035).nullable(),
  note: z.string().max(200).nullable(),
});

const imageRef = z
  .string()
  .trim()
  .min(1)
  .max(1000)
  .refine((v) => /^(https?:\/\/|data:image\/|\/)/i.test(v), { message: "Must be an http(s) URL, data URL or a path starting with /" });

export const productInputSchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(3).max(200),
  slug: z.string().trim().max(120).optional(),
  description: z.string().max(5000).nullable(),
  price: z.number().min(0).max(100_000_000),
  sale_price: z.number().min(0).max(100_000_000).nullable(),
  sale_ends_at: z.string().datetime().nullable().optional(),
  seo_short_name: z.string().trim().max(60).nullable().optional(),
  image: imageRef.nullable(),
  images: z.array(imageRef).max(12),
  category_id: z.string().uuid().nullable(),
  brand: z.string().trim().max(80).nullable(),
  sku: z.string().trim().max(80).nullable(),
  stock_status: z.enum(["in_stock", "limited", "out_of_stock", "preorder"]),
  fitment_type: z.enum(["universal", "make_specific", "vehicle_specific"]),
  fitment_status: z.enum(["confirmed", "universal", "confirm_before_ordering"]).nullable(),
  fitment_notes: z.string().trim().max(400).nullable(),
  installation_available: z.boolean(),
  installation_price: z.number().min(0).max(10_000_000).nullable(),
  bundle_eligible: z.boolean(),
  product_priority: z.number().int().min(-100).max(100),
  pickup_today_available: z.boolean(),
  features: z.array(z.string().trim().max(200)).max(30),
  is_active: z.boolean(),
  tags: z.array(z.object({ tag_id: z.string().uuid(), priority: z.number().int().min(1).max(100) })).max(30),
  compatibility: z.array(compatSchema).max(60),
});
export type ProductInput = z.infer<typeof productInputSchema>;

export const getAdminProduct = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ context, data }): Promise<ProductInput> => {
    await requireAdmin(context);
    const sb = context.supabase;
    const [p, tags, compat] = await Promise.all([
      sb.from("products").select("*").eq("id", data.id).maybeSingle(),
      sb.from("product_recommendation_tags").select("tag_id,priority").eq("product_id", data.id),
      sb.from("product_vehicle_compatibility").select("make_id,model_id,year_start,year_end,note").eq("product_id", data.id),
    ]);
    if (p.error) throw new Error(p.error.message);
    if (!p.data) throw new Error("Product not found");
    const r: any = p.data;
    return {
      id: r.id,
      name: r.name,
      slug: r.slug,
      description: r.description,
      price: Number(r.price),
      sale_price: r.sale_price == null ? null : Number(r.sale_price),
      sale_ends_at: r.sale_ends_at ?? null,
      seo_short_name: r.seo_short_name ?? null,
      image: r.image,
      images: Array.isArray(r.images) ? (r.images as string[]) : [],
      category_id: r.category_id,
      brand: r.brand,
      sku: r.sku,
      stock_status: r.stock_status,
      fitment_type: r.fitment_type,
      fitment_status: r.fitment_status ?? null,
      fitment_notes: r.fitment_notes ?? null,
      installation_available: !!r.installation_available,
      installation_price: r.installation_price == null ? null : Number(r.installation_price),
      bundle_eligible: r.bundle_eligible !== false,
      product_priority: r.product_priority ?? 0,
      pickup_today_available: !!r.pickup_today_available,
      features: r.features ?? [],
      is_active: r.is_active,
      tags: (tags.data ?? []) as { tag_id: string; priority: number }[],
      compatibility: (compat.data ?? []) as ProductInput["compatibility"],
    };
  });

export const saveAdminProduct = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => productInputSchema.parse(d))
  .handler(async ({ context, data }) => {
    await requireAdmin(context);
    const sb = context.supabase;
    if (data.sale_price != null && data.sale_price >= data.price) throw new Error("Sale price must be lower than the regular price.");

    // Unique slug
    let slug = slugify(data.slug?.trim() || data.name);
    if (!slug) slug = `product-${Date.now()}`;
    {
      let q = sb.from("products").select("id,slug").ilike("slug", `${slug}%`);
      if (data.id) q = q.neq("id", data.id);
      const { data: taken } = await q;
      const set = new Set((taken ?? []).map((t: any) => t.slug));
      if (set.has(slug)) {
        let n = 2;
        while (set.has(`${slug}-${n}`)) n++;
        slug = `${slug}-${n}`;
      }
    }

    const row = {
      name: data.name,
      slug,
      description: data.description,
      price: data.price,
      sale_price: data.sale_price,
      sale_ends_at: data.sale_price == null ? null : data.sale_ends_at ?? null,
      seo_short_name: data.seo_short_name?.trim() || null,
      image: data.image ?? data.images[0] ?? null,
      images: data.images,
      category_id: data.category_id,
      brand: data.brand,
      sku: data.sku,
      source_url: null,
      source_name: "caraccessories.ng",
      stock_status: data.stock_status,
      fitment_type: data.fitment_type,
      fitment_status: data.fitment_status,
      fitment_notes: data.fitment_notes,
      installation_available: data.installation_available,
      installation_price: data.installation_available ? data.installation_price : null,
      bundle_eligible: data.bundle_eligible,
      product_priority: data.product_priority,
      pickup_today_available: data.pickup_today_available,
      features: data.features.filter(Boolean),
      is_active: data.is_active,
    };

    let id = data.id;
    if (id) {
      const { error } = await sb.from("products").update(row).eq("id", id);
      if (error) throw new Error(error.message);
    } else {
      const { data: ins, error } = await sb.from("products").insert(row).select("id").single();
      if (error) throw new Error(error.message);
      id = ins.id as string;
    }

    // Replace tags + compatibility
    const [dt, dc] = await Promise.all([
      sb.from("product_recommendation_tags").delete().eq("product_id", id),
      sb.from("product_vehicle_compatibility").delete().eq("product_id", id),
    ]);
    if (dt.error) throw new Error(dt.error.message);
    if (dc.error) throw new Error(dc.error.message);
    if (data.tags.length) {
      const seen = new Set<string>();
      const rows = data.tags.filter((t) => (seen.has(t.tag_id) ? false : (seen.add(t.tag_id), true))).map((t) => ({ product_id: id, ...t }));
      const { error } = await sb.from("product_recommendation_tags").insert(rows);
      if (error) throw new Error(error.message);
    }
    if (data.fitment_type !== "universal" && data.compatibility.length) {
      const { error } = await sb.from("product_vehicle_compatibility").insert(data.compatibility.map((c) => ({ product_id: id, ...c })));
      if (error) throw new Error(error.message);
    }
    await bustCache();
    return { id, slug };
  });

export const setProductActive = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ id: z.string().uuid(), is_active: z.boolean() }).parse(d))
  .handler(async ({ context, data }) => {
    await requireAdmin(context);
    const { error } = await context.supabase.from("products").update({ is_active: data.is_active }).eq("id", data.id);
    if (error) throw new Error(error.message);
    await bustCache();
    return { ok: true };
  });

export const deleteAdminProduct = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ context, data }) => {
    await requireAdmin(context);
    const sb = context.supabase;
    // Cart lines reference products; clear them first so the delete never fails.
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    await supabaseAdmin.from("cart_items").delete().eq("product_id", data.id);
    await Promise.all([
      sb.from("product_recommendation_tags").delete().eq("product_id", data.id),
      sb.from("product_vehicle_compatibility").delete().eq("product_id", data.id),
    ]);
    const { error } = await sb.from("products").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    await bustCache();
    return { ok: true };
  });

/* ------------------------------------------------------------------ */
/* Images                                                              */
/* ------------------------------------------------------------------ */

export const uploadProductImage = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) =>
    z
      .object({
        filename: z.string().max(200),
        contentType: z.enum(["image/jpeg", "image/png", "image/webp", "image/gif", "image/avif"]),
        base64: z.string().max(7_500_000), // ~5MB binary
      })
      .parse(d),
  )
  .handler(async ({ context, data }) => {
    await requireAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const ext = data.contentType.split("/")[1]!.replace("jpeg", "jpg");
    const base = slugify(data.filename.replace(/\.[a-z0-9]+$/i, "")) || "image";
    const path = `${new Date().toISOString().slice(0, 10)}/${base}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const bytes = Buffer.from(data.base64, "base64");
    const up = await supabaseAdmin.storage.from("product-images").upload(path, bytes, {
      contentType: data.contentType,
      cacheControl: "31536000",
      upsert: false,
    });
    if (up.error) throw new Error(up.error.message);
    const publicUrl = supabaseAdmin.storage.from("product-images").getPublicUrl(path).data.publicUrl;
    return { url: publicUrl, path };
  });

/* ------------------------------------------------------------------ */
/* Search insights                                                     */
/* ------------------------------------------------------------------ */

export interface SearchLogRow {
  id: string;
  query: string;
  make_slug: string | null;
  model_slug: string | null;
  year: number | null;
  budget: number | null;
  results_count: number;
  source: string | null;
  created_at: string;
}

export const getSearchInsights = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) =>
    z
      .object({
        days: z.number().int().min(1).max(365).optional(),
        from: z.string().datetime().optional(),
        to: z.string().datetime().optional(),
        q: z.string().trim().max(120).optional(),
      })
      .parse(d ?? {}),
  )
  .handler(async ({ context, data }) => {
    await requireAdmin(context);
    const sb = context.supabase;
    const days = data.days ?? 30;
    const since = data.from ?? new Date(Date.now() - days * 86_400_000).toISOString();
    let recentQ = sb
      .from("search_logs")
      .select("id,query,make_slug,model_slug,year,budget,results_count,source,created_at")
      .gte("created_at", since);
    if (data.to) recentQ = recentQ.lt("created_at", data.to);
    recentQ = recentQ
      .order("created_at", { ascending: false })
      .limit(2000);
    if (data.q) recentQ = recentQ.ilike("query", `%${data.q}%`);
    const [{ data: rows, error }, totalAll] = await Promise.all([recentQ, sb.from("search_logs").select("id", { count: "exact", head: true })]);
    if (error) throw new Error(error.message);
    const recent = (rows ?? []) as (SearchLogRow & { query_norm?: string })[];

    const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9₦ ]+/g, " ").replace(/\s+/g, " ").trim();
    const agg = new Map<string, { term: string; count: number; zero: number; last: string }>();
    const vehicles = new Map<string, number>();
    let zeroResults = 0;
    for (const r of recent) {
      const k = norm(r.query);
      if (!k) continue;
      const a = agg.get(k) ?? { term: r.query, count: 0, zero: 0, last: r.created_at };
      a.count++;
      if (r.results_count === 0) {
        a.zero++;
        zeroResults++;
      }
      if (r.created_at > a.last) a.last = r.created_at;
      agg.set(k, a);
      if (r.make_slug) {
        const vk = [r.make_slug, r.model_slug].filter(Boolean).join(" ");
        vehicles.set(vk, (vehicles.get(vk) ?? 0) + 1);
      }
    }
    const top = [...agg.values()].sort((a, b) => b.count - a.count).slice(0, 50);
    const noResults = [...agg.values()].filter((a) => a.zero > 0).sort((a, b) => b.zero - a.zero).slice(0, 30);
    const topVehicles = [...vehicles.entries()].map(([vehicle, count]) => ({ vehicle, count })).sort((a, b) => b.count - a.count).slice(0, 15);
    return {
      days,
      total: recent.length,
      unique: agg.size,
      zeroResults,
      allTime: totalAll.count ?? 0,
      top,
      noResults,
      topVehicles,
      recent: recent.slice(0, 100).map(({ query_norm: _q, ...r }) => ({ ...r, budget: r.budget == null ? null : Number(r.budget) })),
    };
  });

export const clearSearchLogs = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await requireAdmin(context);
    const { error } = await context.supabase.from("search_logs").delete().gte("created_at", "1970-01-01");
    if (error) throw new Error(error.message);
    return { ok: true };
  });
