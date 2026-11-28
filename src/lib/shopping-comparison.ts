import type { Product, VehicleSelection } from "./types";

const DETAIL_FEATURE = /material|leather|nappa|tpe|rubber|layer|set|pieces|pillow|headrest|carpet insert/i;
const CONFIRMED_FEATURE = [/apple\s*carplay/i, /android\s*auto/i, /(?:reverse|rear.?view) camera.*includ|includ.*(?:reverse|rear.?view) camera/i];

/** Features the comparison table can show; list payloads keep only these. */
export const isComparisonFeature = (feature: string) => DETAIL_FEATURE.test(feature) || CONFIRMED_FEATURE.some((pattern) => pattern.test(feature));

/** Display only explicit catalogue facts; missing year bounds are not model-year promises. */
export function comparisonFacts(product: Product, vehicle?: VehicleSelection) {
  const rows = product.compatibility.filter((row) => !vehicle || (row.make_id === vehicle.makeId && (row.model_id == null || row.model_id === vehicle.modelId)));
  const years = [...new Set(rows.map((row) => row.year_start != null && row.year_end != null ? `${row.year_start}–${row.year_end}` : row.year_start != null ? `From ${row.year_start}` : row.year_end != null ? `Through ${row.year_end}` : "Confirm year on WhatsApp"))];
  const details = product.features.filter((feature) => DETAIL_FEATURE.test(feature));
  const notes = [...new Set([product.fitment_notes, ...rows.map((row) => row.note)].filter((note): note is string => Boolean(note)))];
  const fittingFee = product.installation_available && product.installation_price != null ? product.installation_price : null;
  const confirmedFeature = (pattern: RegExp) => product.features.find((feature) => pattern.test(feature) && !/\b(no|not|without|optional|confirm)\b/i.test(feature));
  return { years, details, notes, fittingFee, carPlay: confirmedFeature(/apple\s*carplay/i), androidAuto: confirmedFeature(/android\s*auto/i), camera: confirmedFeature(/(?:reverse|rear.?view) camera.*includ|includ.*(?:reverse|rear.?view) camera/i) };
}