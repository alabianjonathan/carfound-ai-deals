import type { Category, Product, VehicleMake, VehicleModel } from "./types";
import { clientFit } from "./fit";
import { CATEGORY_ALIASES, parseVehicleParam } from "./vc";

export type VehicleCatalogue = { makes: VehicleMake[]; models: VehicleModel[]; products: Product[]; categories: Category[] };
export const modelPath = (makeSlug: string, modelSlug: string) => `/${makeSlug}-${modelSlug}-accessories`;

/** Thin model pages are model-only, including any saved vehicle preference. */
export function modelPageYear(modelSpecificCount: number, year: number | null) {
  return modelSpecificCount < 3 ? null : year;
}

/** Brand-wide and universal products never count toward model indexing. */
export function modelSpecificProducts(products: Product[], makeId: string, modelId: string) {
  return products.filter((p) => p.fitment_type === "vehicle_specific" &&
    p.fitment_status !== "universal" && p.fitment_status !== "confirm_before_ordering" && p.fitment_status !== "not_compatible" &&
    p.compatibility.some((r) => r.make_id === makeId && r.model_id === modelId));
}

export function modelIsIndexable(products: Product[], makeId: string, modelId: string) {
  return new Set(modelSpecificProducts(products, makeId, modelId).map((p) => p.id)).size >= 3;
}

export function resolveModelKey(key: string, cat: Pick<VehicleCatalogue, "makes" | "models">) {
  for (const make of cat.makes) {
    const model = cat.models.find((m) => m.make_id === make.id && key === `${make.slug}-${m.slug}`);
    if (model) return { make, model };
  }
  return null;
}

/** Narrow legacy families only: never redirects products, guides, or collections. */
export function vehicleRedirect(pathname: string, cat: VehicleCatalogue): string | null {
  const parts = pathname.split("/").filter(Boolean);
  const [first, second] = parts;
  if (!first) return null;
  if (!second) {
    const make = cat.makes.find((m) => m.slug === first);
    return make ? `/vehicles#${make.slug}` : null;
  }
  const category = CATEGORY_ALIASES[first] ?? cat.categories.find((c) => c.slug === first)?.slug;
  if (category && parts.length === 2) {
    const { vehicleKey } = parseVehicleParam(second);
    const found = resolveModelKey(vehicleKey, cat);
    return found ? modelPath(found.make.slug, found.model.slug) : `/${category}`;
  }
  const make = cat.makes.find((m) => m.slug === first);
  if (!make) return null;
  const model = cat.models.find((m) => m.make_id === make.id && m.slug === second);
  return model ? modelPath(make.slug, model.slug) : "/vehicles";
}

/** Normalise stored editorial/menu links without rewriting their stored content. */
export function consolidatedVehicleHref(href: string, cat: VehicleCatalogue) {
  if (!href.startsWith("/") && !href.startsWith("https://caraccessories.ng/") && !href.startsWith("https://www.caraccessories.ng/")) return href;
  if (href.startsWith("//")) return href;
  const url = new URL(href, "https://caraccessories.ng");
  const target = vehicleRedirect(url.pathname, cat) ?? url.pathname;
  const key = target.match(/^\/(.+)-accessories$/)?.[1];
  const found = key ? resolveModelKey(key, cat) : null;
  if (found && !modelIsIndexable(cat.products, found.make.id, found.model.id)) {
    const prefix = url.pathname.split("/")[1] ?? "";
    return `/${CATEGORY_ALIASES[prefix] ?? cat.categories.find((c) => c.slug === prefix)?.slug ?? "vehicles"}`;
  }
  if (found || target !== url.pathname) return target + url.hash;
  return href;
}

export function vehicleCategorySections(products: Product[], categories: Category[], vehicle: { makeId: string; modelId: string; year: number | null }) {
  return categories.map((category) => {
    const inCategory = products.filter((p) => p.category_id === category.id && p.fitment_status !== "not_compatible");
    return {
      category,
      specific: inCategory.filter((p) => clientFit(p, vehicle) === "fits"),
      universal: inCategory.filter((p) => clientFit(p, vehicle) === "universal"),
    };
  }).filter((s) => s.specific.length + s.universal.length > 0);
}