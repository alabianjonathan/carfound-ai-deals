import type { Product } from "./types";
import { isComparisonFeature } from "./shopping-comparison";

/**
 * List-page product shapes: drop long descriptions, galleries, tags and display-only
 * fields so list HTML stays small on slow mobile networks.
 */
export function leanProduct<T extends Product>(p: T): T {
  const { updated_at: _updated, ...rest } = p;
  return {
    ...rest,
    description: null,
    images: [],
    tags: [],
    compatibility: p.compatibility.map((r) => ({ make_id: r.make_id, model_id: r.model_id, year_start: r.year_start, year_end: r.year_end, note: r.note })),
  } as unknown as T;
}

/** Card-only product (fit already decided on the server): name, price, image, stock and link data. */
export function cardProduct<T extends Product>(p: T): T {
  return { ...leanProduct(p), features: [], compatibility: [], fitment_notes: null };
}

const shortCircuitsUniversal = (p: Product) => p.fitment_status === "universal" || p.fitment_type === "universal";

/**
 * Model-page product: keeps only this model's fitment rows (for year filtering and the
 * comparison table) and comparison-relevant features. Universal items need neither.
 */
export function modelPageProduct<T extends Product>(p: T, makeId: string, modelId: string): T {
  const lean = leanProduct(p);
  if (shortCircuitsUniversal(p) && p.fitment_status !== "confirm_before_ordering") return { ...lean, features: [], compatibility: [] };
  return {
    ...lean,
    features: p.features.filter(isComparisonFeature),
    compatibility: lean.compatibility.filter((r) => r.make_id === makeId && (r.model_id == null || r.model_id === modelId)),
  };
}
