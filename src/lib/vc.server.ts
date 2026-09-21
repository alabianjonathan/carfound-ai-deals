import { vcPath, categorySupportsUniversalVehiclePage, eligibleYears } from "./vc";
import type { SitemapUrl } from "./sitemap-urls.server";

/** All indexable vehicle × category combo URLs for the sitemap (server-side). */
export async function vehicleCategoryComboUrls(): Promise<SitemapUrl[]> {
  const { getCatalog } = await import("./catalog.server");
  const cat = await getCatalog();
  const urls: SitemapUrl[] = [];
  for (const category of cat.categories) {
    const inCategory = cat.products.filter((p) => p.category_slug === category.slug);
    for (const model of cat.models) {
      const make = cat.makes.find((x) => x.id === model.make_id);
      if (!make) continue;
      const specificCount = inCategory.filter(
        (p) => p.fitment_type !== "universal" && p.compatibility.some((r) => r.make_id === make.id && (r.model_id == null || r.model_id === model.id)),
      ).length;
      const hasUniversal = categorySupportsUniversalVehiclePage(category.slug) && inCategory.some((p) => p.fitment_status === "universal" || p.fitment_type === "universal");
      if (specificCount === 0 && !hasUniversal) continue;
      const base = vcPath(category.slug, { makeSlug: make.slug, modelSlug: model.slug });
      if (!base) continue;
      urls.push({ loc: base, priority: model.is_featured ? "0.8" : "0.6", changefreq: "weekly" });
      // Year pages only for years that actually have products — no dead-end URLs.
      if (model.is_featured) {
        const years = eligibleYears(inCategory, {
          makeId: make.id,
          modelId: model.id,
          yearStart: Math.max(model.year_start, model.year_end - 11),
          yearEnd: model.year_end,
          supportsUniversal: categorySupportsUniversalVehiclePage(category.slug),
        });
        for (const y of years) urls.push({ loc: `${base}-${y}`, priority: "0.5", changefreq: "monthly" });
      }
    }
  }
  return urls;
}
