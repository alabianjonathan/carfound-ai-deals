import { publicClient } from "./catalog.server";
import type { ProductReview, ReviewSummary } from "./types";

/** Approved reviews for one product, newest first, plus the aggregate rating used in Product markup. */
export async function approvedReviews(productId: string): Promise<{ reviews: ProductReview[]; summary: ReviewSummary }> {
  const { data, error } = await publicClient()
    .from("product_reviews")
    .select("id, author_name, rating, title, body, car_model, photo_path, created_at")
    .eq("product_id", productId)
    .eq("status", "approved")
    .order("created_at", { ascending: false })
    .limit(50);
  if (error) throw new Error("Could not load approved reviews.");
  const reviews: ProductReview[] = await Promise.all((data ?? []).map(async (r) => ({
    id: r.id,
    author_name: r.author_name,
    rating: r.rating,
    title: r.title,
    body: r.body,
    car_model: r.car_model,
    photo_url: await approvedPhoto(r.photo_path),
    created_at: r.created_at,
  })));
  const count = reviews.length;
  const average = count ? Math.round((reviews.reduce((s, r) => s + r.rating, 0) / count) * 10) / 10 : 0;
  return { reviews, summary: { count, average } };
}

// Paths come only from approved rows read through public RLS, never caller input.
async function approvedPhoto(path: string | null) {
  if (!path) return null;
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await supabaseAdmin.storage.from("review-photos").createSignedUrl(path, 3600);
  if (error) throw new Error("Could not load review photo.");
  return data?.signedUrl ?? null;
}

export async function latestApprovedReviews() {
  const { data, error } = await publicClient().from("product_reviews")
    .select("id, author_name, rating, title, body, car_model, photo_path, created_at, products(name,slug)")
    .eq("status", "approved").order("created_at", { ascending: false }).limit(6);
  if (error) throw new Error("Could not load approved reviews.");
  return Promise.all((data ?? []).map(async ({ photo_path, ...r }) => ({ ...r, photo_url: await approvedPhoto(photo_path) })));
}
