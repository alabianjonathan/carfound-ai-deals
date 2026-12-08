import { queryOptions } from "@tanstack/react-query";
import { getLatestReviews } from "./reviews.functions";
export const latestReviewsQuery = queryOptions({ queryKey: ["latest-approved-reviews"], queryFn: () => getLatestReviews(), staleTime: 60_000 });
export const GOOGLE_REVIEWS_URL = "https://search.google.com/local/reviews?placeid=ChIJKx4X-V-POxARCcYLWceiiJo";