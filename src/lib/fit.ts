import type { FitVerdict, Product } from "./types";

/** Client-safe mirror of the server fit rule — derived only from stored compatibility rows. */
export function clientFit(product: Product, v: { makeId: string; modelId: string | null; year: number | null } | null): FitVerdict {
  if (!v) return "unknown";
  // Admin override wins, but it can only ever weaken a claim — never invent a confirmed fit.
  if (product.fitment_status === "confirm_before_ordering") return "unknown";
  if (product.fitment_status === "universal") return "universal";
  if (product.fitment_type === "universal") return "universal";
  const rows = product.compatibility;
  if (rows.length === 0) return "unknown";
  const makeRows = rows.filter((r) => r.make_id === v.makeId);
  if (makeRows.length === 0) return "not_compatible";
  if (product.fitment_type === "make_specific") return "fits";
  if (!v.modelId) return makeRows.some((r) => r.model_id == null) ? "fits" : "unknown";
  const modelRows = makeRows.filter((r) => r.model_id == null || r.model_id === v.modelId);
  if (modelRows.length === 0) return "not_compatible";
  if (v.year == null) return "fits";
  return modelRows.some((r) => (r.year_start == null || v.year! >= r.year_start) && (r.year_end == null || v.year! <= r.year_end)) ? "fits" : "not_compatible";
}

/** Products only made for 7-seat SUVs / minivans (e.g. "7 Seater SUV/Jeep ... Seat Cover"). */
export function isSevenSeaterOnly(p: Pick<Product, "name">): boolean {
  return /\b(7|seven)[\s-]?seater\b/i.test(p.name);
}

/** True when a search / context explicitly asks for 7-seater or SUV gear. */
export function mentionsSevenSeater(text: string | null | undefined): boolean {
  return !!text && /\b(7|seven)[\s-]?seater|\bsuv\b|\bjeep\b|minivan|sienna|highlander|prado|land\s?cruiser|pilot|gx\s?460|lx\s?570|santa\s?fe/i.test(text);
}

/**
 * Listing visibility rule for 7-seater-only products: hidden unless the shopper has a
 * 7-seat vehicle selected (fit is then decided by compatibility rows) or explicitly asked.
 */
export function sevenSeaterVisible(p: Pick<Product, "name">, hasVehicle: boolean, query?: string | null): boolean {
  if (!isSevenSeaterOnly(p)) return true;
  return hasVehicle || mentionsSevenSeater(query);
}

/** Emergency / safety gear is sensible for every car — it is never just "universal". */
export function isSafetyEssential(p: Pick<Product, "category_slug">): boolean {
  return p.category_slug === "emergency-kits" || p.category_slug === "safety-accessories";
}

/**
 * Label for safety gear. We only say "FRSC" where the item is on the minimum-equipment list
 * the FRSC checks (fire extinguisher, C-caution triangle, jack, wheel spanner, spare tyre);
 * everything else is labelled a road-safety essential rather than a legal requirement.
 */
export const SAFETY_BADGE_LABEL = "Road Safety Essential";

/** Purpose label shown instead of a vague "select your car" badge when no vehicle is chosen. */
export function purposeBadge(p: Pick<Product, "category_slug">): { label: string; tone: "safety" | "interior" | "exterior" | "tech" | "care" } {
  switch (p.category_slug) {
    case "emergency-kits":
    case "safety-accessories":
      return { label: SAFETY_BADGE_LABEL, tone: "safety" };
    case "exterior-accessories":
      return { label: "Exterior upgrade", tone: "exterior" };
    case "car-electronics":
    case "phone-holders":
      return { label: "Tech upgrade", tone: "tech" };
    case "cleaning-products":
    case "car-care":
      return { label: "Car care", tone: "care" };
    default:
      return { label: "Interior upgrade", tone: "interior" };
  }
}
