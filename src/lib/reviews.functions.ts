import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { reviewSchema } from "./review-validation";

/** Public review submission. Stored as pending until an admin approves it. */
export const submitReview = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => reviewSchema.parse(d))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: product, error: productError } = await supabaseAdmin.from("products").select("id").eq("id", data.productId).eq("is_active", true).maybeSingle();
    if (productError || !product) throw new Error("This product is unavailable for reviews.");
    let photoPath: string | null = null;
    if (data.photo) {
      const bytes = Uint8Array.from(atob(data.photo), c => c.charCodeAt(0));
      const signature = new TextDecoder().decode(bytes.slice(0, 12));
      if (bytes.length > 1024 * 1024 || !signature.startsWith("RIFF") || signature.slice(8) !== "WEBP") throw new Error("Use a WebP photo under 1 MB.");
      photoPath = `${data.productId}/${crypto.randomUUID()}.webp`;
      const { error: uploadError } = await supabaseAdmin.storage.from("review-photos").upload(photoPath, bytes, { contentType: "image/webp", upsert: false });
      if (uploadError) throw new Error("Your photo could not be saved.");
    }
    const { error } = await supabaseAdmin.from("product_reviews").insert({
      product_id: data.productId,
      author_name: data.authorName,
      author_email: data.authorEmail || null,
      rating: data.rating,
      title: data.title || null,
      body: data.body,
      car_model: data.carModel,
      photo_path: photoPath,
      status: "pending",
    });
    if (error) {
      if (photoPath) await supabaseAdmin.storage.from("review-photos").remove([photoPath]);
      console.error("review insert failed", error);
      throw new Error("Could not save your review. Please try again.");
    }
    return { ok: true };
  });

/* --------------------------- admin moderation --------------------------- */

async function requireAdmin(ctx: { supabase: any; userId: string }) {
  const { data } = await ctx.supabase.rpc("has_role", { _user_id: ctx.userId, _role: "admin" });
  if (data !== true) throw new Error("Forbidden: super admin only");
}

export const listReviews = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ status: z.enum(["pending", "approved", "rejected", "all"]).optional() }).parse(d ?? {}))
  .handler(async ({ data, context }) => {
    await requireAdmin(context);
    let q = context.supabase
      .from("product_reviews")
      .select("id, product_id, author_name, author_email, rating, title, body, car_model, photo_path, status, created_at, products(name, slug)")
      .order("created_at", { ascending: false })
      .limit(200);
    if (data.status && data.status !== "all") q = q.eq("status", data.status);
    const { data: rows, error } = await q;
    if (error) throw new Error(error.message);
    return Promise.all((rows ?? []).map(async r => ({ ...r, photo_url: r.photo_path ? (await context.supabase.storage.from("review-photos").createSignedUrl(r.photo_path, 3600)).data?.signedUrl ?? null : null })));
  });

export const setReviewStatus = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ id: z.string().uuid(), status: z.enum(["pending", "approved", "rejected"]) }).parse(d))
  .handler(async ({ data, context }) => {
    await requireAdmin(context);
    const { error } = await context.supabase.from("product_reviews").update({ status: data.status }).eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const deleteReview = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    await requireAdmin(context);
    const { data: review } = await context.supabase.from("product_reviews").select("photo_path").eq("id", data.id).maybeSingle();
    const { error } = await context.supabase.from("product_reviews").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    if (review?.photo_path) {
      const { error: photoError } = await context.supabase.storage.from("review-photos").remove([review.photo_path]);
      if (photoError) throw new Error("Review removed, but its photo could not be deleted. Please try again.");
    }
    return { ok: true };
  });

export const getLatestReviews = createServerFn({ method: "GET" }).handler(async () => {
  const { latestApprovedReviews } = await import("./reviews.server");
  return latestApprovedReviews();
});
