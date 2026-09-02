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

/** Who am I? Includes whether a super admin exists yet (first sign-in can claim it). */
export const getAdminStatus = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const admin = await isAdmin(context);
    let canClaim = false;
    if (!admin) {
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      const { count } = await supabaseAdmin.from("user_roles").select("id", { count: "exact", head: true }).eq("role", "admin");
      canClaim = (count ?? 0) === 0;
    }
    const email = (context.claims as { email?: string } | undefined)?.email ?? null;
    return { isAdmin: admin, canClaim, email, userId: context.userId };
  });

/** Bootstrap: the very first signed-in user can become super admin while no admin exists. */
export const claimSuperAdmin = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { count } = await supabaseAdmin.from("user_roles").select("id", { count: "exact", head: true }).eq("role", "admin");
    if ((count ?? 0) > 0) throw new Error("A super admin already exists.");
    const { error } = await supabaseAdmin.from("user_roles").insert({ user_id: context.userId, role: "admin" });
    if (error) throw new Error(error.message);
    return { ok: true };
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
      .select("id,name,slug,price,sale_price,image,brand,stock_status,fitment_type,is_active,category_id,updated_at,categories(name)", { count: "exact" })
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
      image: r.image,
      brand: r.brand,
      stock_status: r.stock_status,
      fitment_type: r.fitment_type,
      is_active: r.is_active,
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

export const productInputSchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(3).max(200),
  slug: z.string().trim().max(120).optional(),
  description: z.string().max(5000).nullable(),
  price: z.number().min(0).max(100_000_000),
  sale_price: z.number().min(0).max(100_000_000).nullable(),
  image: z.string().url().max(1000).nullable(),
  images: z.array(z.string().url().max(1000)).max(12),
  category_id: z.string().uuid().nullable(),
  brand: z.string().trim().max(80).nullable(),
  sku: z.string().trim().max(80).nullable(),
  source_url: z.string().url().max(1000).nullable(),
  source_name: z.string().trim().max(60),
  stock_status: z.enum(["in_stock", "limited", "out_of_stock", "preorder"]),
  fitment_type: z.enum(["universal", "make_specific", "vehicle_specific"]),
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
      image: r.image,
      images: Array.isArray(r.images) ? (r.images as string[]) : [],
      category_id: r.category_id,
      brand: r.brand,
      sku: r.sku,
      source_url: r.source_url,
      source_name: r.source_name,
      stock_status: r.stock_status,
      fitment_type: r.fitment_type,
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
      image: data.image ?? data.images[0] ?? null,
      images: data.images,
      category_id: data.category_id,
      brand: data.brand,
      sku: data.sku,
      source_url: data.source_url,
      source_name: data.source_name || "caraccessories.ng",
      stock_status: data.stock_status,
      fitment_type: data.fitment_type,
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

const TEN_YEARS = 60 * 60 * 24 * 365 * 10;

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
    const up = await supabaseAdmin.storage.from("product-images").upload(path, bytes, { contentType: data.contentType, upsert: false });
    if (up.error) throw new Error(up.error.message);
    const signed = await supabaseAdmin.storage.from("product-images").createSignedUrl(path, TEN_YEARS);
    if (signed.error || !signed.data) throw new Error(signed.error?.message ?? "Could not create image URL");
    return { url: signed.data.signedUrl, path };
  });
