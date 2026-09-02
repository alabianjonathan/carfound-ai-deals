export function formatNaira(value: number | null | undefined): string {
  if (value == null || Number.isNaN(value)) return "—";
  return "₦" + Math.round(value).toLocaleString("en-NG");
}

export function effectivePrice(p: { price: number; sale_price: number | null }): number {
  return p.sale_price != null && p.sale_price < p.price ? p.sale_price : p.price;
}

export function slugify(s: string): string {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export function vehicleLabel(v: { makeName: string; modelName: string; year: number | null } | null | undefined) {
  if (!v) return "";
  return [v.year, v.makeName, v.modelName].filter(Boolean).join(" ");
}

export function vehiclePagePath(makeSlug: string, modelSlug: string) {
  return `/${makeSlug}-${modelSlug}-accessories`;
}

export function stockLabel(status: string) {
  switch (status) {
    case "in_stock":
      return "In stock";
    case "limited":
      return "Limited stock — confirm availability";
    case "out_of_stock":
      return "Out of stock";
    case "preorder":
      return "Pre-order";
    default:
      return status;
  }
}
