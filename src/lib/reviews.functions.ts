import { createServerFn } from "@tanstack/react-start";

export const getLatestReviews = createServerFn({ method: "GET" }).handler(async () => {
  const { latestApprovedReviews } = await import("./reviews.server");
  return latestApprovedReviews();
});
