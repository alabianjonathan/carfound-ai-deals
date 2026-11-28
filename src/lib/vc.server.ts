import type { SitemapUrl } from "./sitemap-urls.server";

/** Retired category×vehicle URLs must never be submitted for indexing. */
export async function vehicleCategoryComboUrls(): Promise<SitemapUrl[]> {
  return [];
}
