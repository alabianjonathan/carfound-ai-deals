import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

/* ------------------------------------------------------------------ */
/* Shared                                                              */
/* ------------------------------------------------------------------ */

type Ctx = { supabase: any; userId: string };

async function requireAdmin(ctx: Ctx) {
  const { data, error } = await ctx.supabase.rpc("has_role", { _user_id: ctx.userId, _role: "admin" });
  if (error || data !== true) throw new Error("Forbidden: super admin only");
}

export function slugify(s: string): string {
  return s
    .toLowerCase()
    .replace(/[₦&]/g, " ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 120);
}

async function bustCache() {
  const { invalidateCatalog } = await import("./catalog.server");
  invalidateCatalog();
}

const idSchema = z.object({ id: z.string().uuid() });

/* ------------------------------------------------------------------ */
/* Categories                                                          */
/* ------------------------------------------------------------------ */

const categorySchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(2).max(80),
  slug: z.string().trim().max(80).optional(),
  description: z.string().max(1000).nullable().optional(),
  icon: z.string().max(40).nullable().optional(),
  sort_order: z.number().int().min(0).max(9999).optional(),
});
export type CategoryInput = z.infer<typeof categorySchema>;

export const listAdminCategories = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await requireAdmin(context);
    const sb = context.supabase;
    const [cats, prods] = await Promise.all([
      sb.from("categories").select("id,name,slug,description,icon,sort_order").order("sort_order"),
      sb.from("products").select("category_id"),
    ]);
    if (cats.error) throw new Error(cats.error.message);
    const counts = new Map<string, number>();
    for (const p of prods.data ?? []) if (p.category_id) counts.set(p.category_id, (counts.get(p.category_id) ?? 0) + 1);
    return (cats.data ?? []).map((c: any) => ({ ...c, product_count: counts.get(c.id) ?? 0 })) as {
      id: string; name: string; slug: string; description: string | null; icon: string | null; sort_order: number; product_count: number;
    }[];
  });

export const saveCategory = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => categorySchema.parse(d))
  .handler(async ({ context, data }) => {
    await requireAdmin(context);
    const row = { name: data.name, slug: slugify(data.slug?.trim() || data.name), description: data.description ?? null, icon: data.icon ?? null, sort_order: data.sort_order ?? 0 };
    const q = data.id ? context.supabase.from("categories").update(row).eq("id", data.id) : context.supabase.from("categories").insert(row);
    const { error } = await q;
    if (error) throw new Error(error.message);
    await bustCache();
    return { ok: true };
  });

export const deleteCategory = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => idSchema.parse(d))
  .handler(async ({ context, data }) => {
    await requireAdmin(context);
    const sb = context.supabase;
    const { count } = await sb.from("products").select("id", { count: "exact", head: true }).eq("category_id", data.id);
    if ((count ?? 0) > 0) throw new Error(`This category still has ${count} product(s). Move them first.`);
    const { error } = await sb.from("categories").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    await bustCache();
    return { ok: true };
  });

/* ------------------------------------------------------------------ */
/* Recommendation tags                                                 */
/* ------------------------------------------------------------------ */

const tagSchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(2).max(60),
  slug: z.string().trim().max(60).optional(),
  description: z.string().max(500).nullable().optional(),
});
export type TagInput = z.infer<typeof tagSchema>;

export const listAdminTags = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await requireAdmin(context);
    const sb = context.supabase;
    const [tags, links] = await Promise.all([sb.from("recommendation_tags").select("id,name,slug,description").order("name"), sb.from("product_recommendation_tags").select("tag_id")]);
    if (tags.error) throw new Error(tags.error.message);
    const counts = new Map<string, number>();
    for (const l of links.data ?? []) counts.set(l.tag_id, (counts.get(l.tag_id) ?? 0) + 1);
    return (tags.data ?? []).map((t: any) => ({ ...t, product_count: counts.get(t.id) ?? 0 })) as { id: string; name: string; slug: string; description: string | null; product_count: number }[];
  });

export const saveTag = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => tagSchema.parse(d))
  .handler(async ({ context, data }) => {
    await requireAdmin(context);
    const row = { name: data.name, slug: slugify(data.slug?.trim() || data.name), description: data.description ?? null };
    const q = data.id ? context.supabase.from("recommendation_tags").update(row).eq("id", data.id) : context.supabase.from("recommendation_tags").insert(row);
    const { error } = await q;
    if (error) throw new Error(error.message);
    await bustCache();
    return { ok: true };
  });

export const deleteTag = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => idSchema.parse(d))
  .handler(async ({ context, data }) => {
    await requireAdmin(context);
    const sb = context.supabase;
    await sb.from("product_recommendation_tags").delete().eq("tag_id", data.id);
    const { error } = await sb.from("recommendation_tags").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    await bustCache();
    return { ok: true };
  });

/* ------------------------------------------------------------------ */
/* Vehicles                                                            */
/* ------------------------------------------------------------------ */

const makeSchema = z.object({ id: z.string().uuid().optional(), name: z.string().trim().min(2).max(60), slug: z.string().trim().max(60).optional(), sort_order: z.number().int().min(0).max(9999).optional() });
const modelSchema = z.object({
  id: z.string().uuid().optional(),
  make_id: z.string().uuid(),
  name: z.string().trim().min(1).max(60),
  slug: z.string().trim().max(60).optional(),
  body_type: z.enum(["sedan", "suv", "hatchback", "minivan", "pickup", "coupe", "wagon", "bus"]),
  seats: z.number().int().min(2).max(20),
  year_start: z.number().int().min(1980).max(2035),
  year_end: z.number().int().min(1980).max(2035),
  is_featured: z.boolean(),
  sort_order: z.number().int().min(0).max(9999).optional(),
  /** Clean installation photo (no text/price overlay) for the model page header. */
  hero_installation_id: z.string().uuid().nullable().optional(),
});
export type MakeInput = z.infer<typeof makeSchema>;
export type ModelInput = z.infer<typeof modelSchema>;

export const listAdminVehicles = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await requireAdmin(context);
    const sb = context.supabase;
    const [makes, models, compat] = await Promise.all([
      sb.from("vehicle_makes").select("id,name,slug,sort_order").order("sort_order"),
      sb.from("vehicle_models").select("id,make_id,name,slug,body_type,seats,year_start,year_end,is_featured,sort_order,hero_installation_id").order("sort_order"),
      sb.from("product_vehicle_compatibility").select("make_id,model_id"),
    ]);
    if (makes.error) throw new Error(makes.error.message);
    if (models.error) throw new Error(models.error.message);
    const makeCounts = new Map<string, number>();
    const modelCounts = new Map<string, number>();
    for (const c of compat.data ?? []) {
      makeCounts.set(c.make_id, (makeCounts.get(c.make_id) ?? 0) + 1);
      if (c.model_id) modelCounts.set(c.model_id, (modelCounts.get(c.model_id) ?? 0) + 1);
    }
    return {
      makes: (makes.data ?? []).map((m: any) => ({ ...m, product_count: makeCounts.get(m.id) ?? 0 })) as (MakeInput & { id: string; slug: string; sort_order: number; product_count: number })[],
      models: (models.data ?? []).map((m: any) => ({ ...m, product_count: modelCounts.get(m.id) ?? 0 })) as (ModelInput & { id: string; slug: string; sort_order: number; product_count: number })[],
    };
  });

export const saveMake = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => makeSchema.parse(d))
  .handler(async ({ context, data }) => {
    await requireAdmin(context);
    const row = { name: data.name, slug: slugify(data.slug?.trim() || data.name), sort_order: data.sort_order ?? 0 };
    const { error } = await (data.id ? context.supabase.from("vehicle_makes").update(row).eq("id", data.id) : context.supabase.from("vehicle_makes").insert(row));
    if (error) throw new Error(error.message);
    await bustCache();
    return { ok: true };
  });

export const deleteMake = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => idSchema.parse(d))
  .handler(async ({ context, data }) => {
    await requireAdmin(context);
    const sb = context.supabase;
    const { count } = await sb.from("vehicle_models").select("id", { count: "exact", head: true }).eq("make_id", data.id);
    if ((count ?? 0) > 0) throw new Error(`Delete this make's ${count} model(s) first.`);
    await sb.from("product_vehicle_compatibility").delete().eq("make_id", data.id);
    const { error } = await sb.from("vehicle_makes").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    await bustCache();
    return { ok: true };
  });

export const saveModel = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => modelSchema.parse(d))
  .handler(async ({ context, data }) => {
    await requireAdmin(context);
    if (data.year_end < data.year_start) throw new Error("End year must be after start year.");
    const { id, ...rest } = data;
    const { hero_installation_id, ...base } = rest;
    const row = { ...base, hero_installation_id: hero_installation_id ?? null, slug: slugify(data.slug?.trim() || data.name), sort_order: data.sort_order ?? 0 };
    const { error } = await (id ? context.supabase.from("vehicle_models").update(row).eq("id", id) : context.supabase.from("vehicle_models").insert(row));
    if (error) throw new Error(error.message);
    await bustCache();
    return { ok: true };
  });

export const deleteModel = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => idSchema.parse(d))
  .handler(async ({ context, data }) => {
    await requireAdmin(context);
    const sb = context.supabase;
    await Promise.all([sb.from("product_vehicle_compatibility").delete().eq("model_id", data.id), sb.from("vehicle_years").delete().eq("model_id", data.id)]);
    const { error } = await sb.from("vehicle_models").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    await bustCache();
    return { ok: true };
  });

/* ------------------------------------------------------------------ */
/* Blog posts                                                          */
/* ------------------------------------------------------------------ */

export const postInputSchema = z.object({
  id: z.string().uuid().optional(),
  title: z.string().trim().min(3).max(160),
  slug: z.string().trim().max(160).optional(),
  excerpt: z.string().max(400).nullable(),
  content: z.string().max(100_000),
  cover_image: z.string().url().max(1000).nullable(),
  seo_title: z.string().max(70).nullable(),
  seo_description: z.string().max(170).nullable(),
  tags: z.array(z.string().trim().max(40)).max(15),
  status: z.enum(["draft", "published"]),
  author_name: z.string().max(80).nullable(),
});
export type PostInput = z.infer<typeof postInputSchema>;

export interface AdminPostRow {
  id: string;
  title: string;
  slug: string;
  status: string;
  published_at: string | null;
  updated_at: string;
  cover_image: string | null;
  author_name: string | null;
}

export const listAdminPosts = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ status: z.enum(["all", "draft", "published"]).optional(), q: z.string().max(120).optional() }).parse(d ?? {}))
  .handler(async ({ context, data }) => {
    await requireAdmin(context);
    let q = context.supabase.from("blog_posts").select("id,title,slug,status,published_at,updated_at,cover_image,author_name").order("updated_at", { ascending: false }).limit(200);
    if (data.status && data.status !== "all") q = q.eq("status", data.status);
    if (data.q) q = q.ilike("title", `%${data.q}%`);
    const { data: rows, error } = await q;
    if (error) throw new Error(error.message);
    return (rows ?? []) as AdminPostRow[];
  });

export const getAdminPost = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => idSchema.parse(d))
  .handler(async ({ context, data }): Promise<PostInput> => {
    await requireAdmin(context);
    const { data: r, error } = await context.supabase.from("blog_posts").select("*").eq("id", data.id).maybeSingle();
    if (error) throw new Error(error.message);
    if (!r) throw new Error("Post not found");
    return { id: r.id, title: r.title, slug: r.slug, excerpt: r.excerpt, content: r.content, cover_image: r.cover_image, seo_title: r.seo_title, seo_description: r.seo_description, tags: r.tags ?? [], status: r.status as PostInput["status"], author_name: r.author_name };
  });

export const savePost = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => postInputSchema.parse(d))
  .handler(async ({ context, data }) => {
    await requireAdmin(context);
    const sb = context.supabase;
    let slug = slugify(data.slug?.trim() || data.title) || `post-${Date.now()}`;
    {
      let q = sb.from("blog_posts").select("id,slug").ilike("slug", `${slug}%`);
      if (data.id) q = q.neq("id", data.id);
      const { data: taken } = await q;
      const set = new Set((taken ?? []).map((t: any) => t.slug));
      if (set.has(slug)) {
        let n = 2;
        while (set.has(`${slug}-${n}`)) n++;
        slug = `${slug}-${n}`;
      }
    }
    const existing = data.id ? (await sb.from("blog_posts").select("published_at").eq("id", data.id).maybeSingle()).data : null;
    const row = {
      title: data.title,
      slug,
      excerpt: data.excerpt,
      content: data.content,
      cover_image: data.cover_image,
      seo_title: data.seo_title,
      seo_description: data.seo_description,
      tags: data.tags.filter(Boolean),
      status: data.status,
      author_name: data.author_name,
      published_at: data.status === "published" ? (existing?.published_at ?? new Date().toISOString()) : existing?.published_at ?? null,
    };
    let id = data.id;
    if (id) {
      const { error } = await sb.from("blog_posts").update(row).eq("id", id);
      if (error) throw new Error(error.message);
    } else {
      const { data: ins, error } = await sb.from("blog_posts").insert(row).select("id").single();
      if (error) throw new Error(error.message);
      id = ins.id as string;
    }
    return { id, slug };
  });

export const deletePost = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => idSchema.parse(d))
  .handler(async ({ context, data }) => {
    await requireAdmin(context);
    const { error } = await context.supabase.from("blog_posts").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

/* ------------------------------------------------------------------ */
/* Site settings                                                       */
/* ------------------------------------------------------------------ */

export const getAdminSettings = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await requireAdmin(context);
    const { data, error } = await context.supabase.from("site_settings").select("key,value,label").order("key");
    if (error) throw new Error(error.message);
    return (data ?? []) as { key: string; value: string; label: string | null }[];
  });

export const saveSettings = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ values: z.record(z.string().max(60), z.string().max(4000)) }).parse(d))
  .handler(async ({ context, data }) => {
    await requireAdmin(context);
    const rows = Object.entries(data.values).map(([key, value]) => ({ key, value }));
    for (const r of rows) {
      const { error } = await context.supabase.from("site_settings").update({ value: r.value }).eq("key", r.key);
      if (error) throw new Error(error.message);
    }
    const { invalidateSettings } = await import("./blog.server");
    invalidateSettings();
    return { ok: true };
  });

/* ------------------------------------------------------------------ */
/* Dashboard                                                           */
/* ------------------------------------------------------------------ */

export const getDashboard = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await requireAdmin(context);
    const sb = context.supabase;
    const cnt = (t: string, f?: (q: any) => any) => {
      let q = (sb as any).from(t).select("id", { count: "exact", head: true });
      if (f) q = f(q);
      return q.then((r: any) => r.count ?? 0);
    };
    const [products, active, onSale, noPrice, categories, tags, makes, models, posts, published, recentProducts, recentPosts] = await Promise.all([
      cnt("products"),
      cnt("products", (q) => q.eq("is_active", true)),
      cnt("products", (q) => q.not("sale_price", "is", null)),
      cnt("products", (q) => q.lte("price", 0)),
      cnt("categories"),
      cnt("recommendation_tags"),
      cnt("vehicle_makes"),
      cnt("vehicle_models"),
      cnt("blog_posts"),
      cnt("blog_posts", (q) => q.eq("status", "published")),
      sb.from("products").select("id,name,image,price,is_active,updated_at").order("updated_at", { ascending: false }).limit(6),
      sb.from("blog_posts").select("id,title,status,updated_at").order("updated_at", { ascending: false }).limit(5),
    ]);
    return {
      products, active, hidden: products - active, onSale, noPrice, categories, tags, makes, models, posts, published, drafts: posts - published,
      recentProducts: (recentProducts.data ?? []) as { id: string; name: string; image: string | null; price: number; is_active: boolean; updated_at: string }[],
      recentPosts: (recentPosts.data ?? []) as { id: string; title: string; status: string; updated_at: string }[],
    };
  });
