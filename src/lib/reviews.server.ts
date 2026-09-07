import { publicClient } from "./catalog.server";
import type { ProductReview, ReviewSummary } from "./types";

/** Approved reviews for one product, newest first, plus the aggregate rating used in Product markup. */
export async function approvedReviews(productId: string): Promise<{ reviews: ProductReview[]; summary: ReviewSummary }> {
  const { data } = await publicClient()
    .from("product_reviews")
    .select("id, author_name, rating, title, body, created_at")
    .eq("product_id", productId)
    .eq("status", "approved")
    .order("created_at", { ascending: false })
    .limit(50);
  const reviews: ProductReview[] = (data ?? []).map((r) => ({
    id: r.id,
    author_name: r.author_name,
    rating: r.rating,
    title: r.title,
    body: r.body,
    created_at: r.created_at,
  }));
  const count = reviews.length;
  const average = count ? Math.round((reviews.reduce((s, r) => s + r.rating, 0) / count) * 10) / 10 : 0;
  return { reviews, summary: { count, average } };
}
