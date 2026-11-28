import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { CATEGORY_ALIASES, parseVehicleParam, vcPath, categoryHasYearBounds, categorySupportsUniversalVehiclePage, eligibleYears, type VehicleCategoryData } from "./vc";
import type { CatalogSnapshot } from "./catalog.server";
import { modelIsIndexable } from "./vehicle-consolidation";

/**
 * Vehicle × category SEO pages: /car-floor-mats/lexus-rx350-2010 etc.
 * A page is only indexable when at least one vehicle-specific product in the
 * category actually fits — empty combinations are notFound, never thin pages.
 */

const inputSchema = z.object({
  prefix: z.string().max(40),
  vehicleParam: z.string().max(120),
});

function buildData(
  cat: CatalogSnapshot,
  categorySlug: string,
  vehicleParam: string,
): VehicleCategoryData | null {
  const category = cat.categories.find((c) => c.slug === categorySlug);
  if (!category) return null;
  const { vehicleKey, year } = parseVehicleParam(vehicleParam);
  // Resolve "toyota-camry" → make + model (make slugs may contain hyphens).
  let make = null as CatalogSnapshot["makes"][number] | null;
  let model = null as CatalogSnapshot["models"][number] | null;
  for (const mk of cat.makes) {
    if (vehicleKey.startsWith(mk.slug + "-")) {
      const modelSlug = vehicleKey.slice(mk.slug.length + 1);
      const m = cat.models.find((x) => x.make_id === mk.id && x.slug === modelSlug);
      if (m) {
        make = mk;
        model = m;
        break;
      }
    }
  }
  if (!make || !model) return null;
  if (year != null && (year < model.year_start || year > model.year_end)) return null;

  const v = { makeId: make.id, modelId: model.id, year };
  const inCategory = cat.products.filter((p) => p.category_slug === categorySlug);
  // Inline the same verdict logic as catalog.server fitVerdict, applied to the
  // category subset; specific fits only count toward eligibility.
  const scored = inCategory
    .map((p) => {
      if (p.fitment_status === "confirm_before_ordering") return { p, fit: "unknown" as const };
      if (p.fitment_status === "universal" || p.fitment_type === "universal") return { p, fit: "universal" as const };
      const rows = p.compatibility;
      if (rows.length === 0) return { p, fit: "unknown" as const };
      const makeRows = rows.filter((r) => r.make_id === v.makeId);
      if (makeRows.length === 0) return { p, fit: "not_compatible" as const };
      if (p.fitment_type === "make_specific") return { p, fit: "fits" as const };
      const modelRows = makeRows.filter((r) => r.model_id == null || r.model_id === v.modelId);
      if (modelRows.length === 0) return { p, fit: "not_compatible" as const };
      if (v.year == null) return { p, fit: "fits" as const };
      const yearOk = modelRows.some((r) => (r.year_start == null || v.year! >= r.year_start) && (r.year_end == null || v.year! <= r.year_end));
      return { p, fit: yearOk ? ("fits" as const) : ("not_compatible" as const) };
    })
    .filter((x) => x.fit === "fits" || x.fit === "universal")
    .sort((a, b) => (a.fit === b.fit ? 0 : a.fit === "fits" ? -1 : 1));

  const specific = scored.filter((x) => x.fit === "fits").map((x) => x.p);
  const universal = scored.filter((x) => x.fit === "universal").map((x) => x.p);
  // Seat covers are intentionally useful across most cars and SUVs when they
  // are stored as universal-fit. Other categories still need an exact fit.
  if (specific.length === 0 && !(categorySupportsUniversalVehiclePage(categorySlug) && universal.length > 0)) return null;

  const vehicle: VehicleCategoryData["vehicle"] = {
    makeId: make.id,
    makeName: make.name,
    makeSlug: make.slug,
    modelId: model.id,
    modelName: model.name,
    modelSlug: model.slug,
    year,
  };

  const otherCategories = cat.categories
    .map((category) => {
      const count = cat.products.filter((p) => {
        if (p.category_slug !== category.slug || p.fitment_type === "universal") return false;
        const rows = p.compatibility.filter((r) => r.make_id === make.id && (r.model_id == null || r.model_id === model.id));
        if (rows.length === 0) return false;
        if (year == null) return true;
        return rows.some((r) => (r.year_start == null || year >= r.year_start) && (r.year_end == null || year <= r.year_end));
      }).length;
      return { category, count, path: vcPath(category.slug, { makeSlug: make.slug, modelSlug: model.slug, year }) ?? `/${make.slug}-${model.slug}-accessories` };
    })
    .filter((c) => c.count > 0 && c.category.slug !== categorySlug);

  // Other popular vehicles with eligible products in this category.
  const otherVehicles = cat.models
    .filter((m) => m.is_featured && m.id !== model.id)
    .map((m) => {
      const mk = cat.makes.find((x) => x.id === m.make_id);
      if (!mk) return null;
      const specificCount = cat.products.filter(
        (p) => p.category_slug === categorySlug && p.fitment_type !== "universal" && p.compatibility.some((r) => r.make_id === mk.id && (r.model_id == null || r.model_id === m.id)),
      ).length;
      const universalCount = categorySupportsUniversalVehiclePage(categorySlug)
        ? cat.products.filter((p) => p.category_slug === categorySlug && (p.fitment_status === "universal" || p.fitment_type === "universal")).length
        : 0;
      return { m, mk, count: specificCount + universalCount };
    })
    .filter((x): x is NonNullable<typeof x> => x != null && x.count > 0)
    .sort((a, b) => b.count - a.count)
    .slice(0, 6)
    .map((x) => ({
      label: `${x.mk.name} ${x.m.name} ${category.name}`,
      path: vcPath(categorySlug, { makeSlug: x.mk.slug, modelSlug: x.m.slug })!,
    }));

  return {
    category,
    vehicle,
    model,
    specific,
    universal,
    otherCategories,
    otherVehicles,
    hasYearBounds: categoryHasYearBounds(inCategory, model.id, make.id),
    availableYears: eligibleYears(inCategory, {
      makeId: make.id,
      modelId: model.id,
      yearStart: model.year_start,
      yearEnd: model.year_end,
      supportsUniversal: categorySupportsUniversalVehiclePage(categorySlug),
    }),
  };
}

export const getVehicleCategoryPage = createServerFn({ method: "GET" })
  .inputValidator((d: unknown) => inputSchema.parse(d))
  .handler(async ({ data }): Promise<{ data: VehicleCategoryData; canonicalPrefix: string } | { redirect: string } | null> => {
    const { getCatalog } = await import("./catalog.server");
    const cat = await getCatalog();
    const categorySlug = CATEGORY_ALIASES[data.prefix];
    if (!categorySlug) return null;
    const { CATEGORY_PREFIX } = await import("./vc");
    const canonicalPrefix = CATEGORY_PREFIX[categorySlug]!;
    const { vehicleKey, year } = parseVehicleParam(data.vehicleParam);
    // Non-canonical prefix (alias) → 301 to canonical path.
    if (data.prefix !== canonicalPrefix) {
      return { redirect: `/${canonicalPrefix}/${vehicleKey}${year ? `-${year}` : ""}` };
    }
    const built = buildData(cat, categorySlug, data.vehicleParam);
    if (!built) return null;
    // Year page only adds value when fitment is year-bounded; otherwise canonical
    // is the model-level page (avoids dozens of duplicate year pages).
    if (built.vehicle.year != null && !built.hasYearBounds && categorySlug !== "seat-covers") {
      return { redirect: vcPath(categorySlug, { makeSlug: built.vehicle.makeSlug, modelSlug: built.vehicle.modelSlug })! };
    }
    return { data: built, canonicalPrefix };
  });

export interface CategoryVehicleLink {
  label: string;
  path: string;
  count: number;
}

/** "Popular {category} by car" links for category pages — only combos with real specific products. */
export const getCategoryVehicleLinks = createServerFn({ method: "GET" })
  .inputValidator((d: unknown) => z.object({ categorySlug: z.string().max(60) }).parse(d))
  .handler(async ({ data }): Promise<CategoryVehicleLink[]> => {
    const { getCatalog } = await import("./catalog.server");
    const cat = await getCatalog();
    const category = cat.categories.find((c) => c.slug === data.categorySlug);
    if (!category) return [];
    return cat.models
      .filter((m) => m.is_featured && modelIsIndexable(cat.products, m.make_id, m.id))
      .map((m) => {
        const mk = cat.makes.find((x) => x.id === m.make_id);
        if (!mk) return null;
        const specificCount = cat.products.filter(
          (p) => p.category_slug === data.categorySlug && p.fitment_type !== "universal" && p.compatibility.some((r) => r.make_id === mk.id && (r.model_id == null || r.model_id === m.id)),
        ).length;
        const universalCount = categorySupportsUniversalVehiclePage(data.categorySlug)
          ? cat.products.filter((p) => p.category_slug === data.categorySlug && (p.fitment_status === "universal" || p.fitment_type === "universal")).length
          : 0;
        return { m, mk, count: specificCount + universalCount };
      })
      .filter((x): x is NonNullable<typeof x> => x != null && x.count > 0)
      .sort((a, b) => b.count - a.count)
      .slice(0, 8)
      // vcPath returns null for categories without a vehicle-page prefix —
      // drop those links instead of letting a null path reach the render.
      .flatMap((x) => {
        const path = vcPath(data.categorySlug, { makeSlug: x.mk.slug, modelSlug: x.m.slug });
        return path ? [{ label: `${x.mk.name} ${x.m.name} ${category.name}`, path, count: x.count }] : [];
      });
  });

/** All eligible combo URLs (model level + year pages where year-bounded) for the sitemap. */
export const listVehicleCategoryCombos = createServerFn({ method: "GET" }).handler(async () => {
  const { vehicleCategoryComboUrls } = await import("./vc.server");
  return (await vehicleCategoryComboUrls()).map((u) => ({ loc: u.loc, priority: u.priority }));
});
