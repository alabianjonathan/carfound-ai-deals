import type { FitVerdict, Product } from "./types";

/** Client-safe mirror of the server fit rule — derived only from stored compatibility rows. */
export function clientFit(product: Product, v: { makeId: string; modelId: string | null; year: number | null } | null): FitVerdict {
  if (!v) return "unknown";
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
