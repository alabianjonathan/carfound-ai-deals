import { effectivePrice, formatNaira } from "./format";
import type { Product } from "./types";

/** Explicit catalogue selectors only; no guessed product/price replacement. */
export function renderLivePrices(text: string, products: Product[]) {
  const available = products.filter(p => p.stock_status !== "out_of_stock");
  const withTotals = text.replace(/\{\{(total|installed):([^{}]+)\}\}/g, (_token, type: string, selector: string) => {
    const slugs = selector.split(",");
    const items = slugs.map(s => available.find(p => p.slug === s));
    if (items.some(p => !p)) return "confirm current availability and price";
    const total = items.reduce((sum, p) => sum + (p ? effectivePrice(p) + (type === "installed" ? p.installation_price ?? 0 : 0) : 0), 0);
    return formatNaira(total);
  });
  return withTotals.replace(/\{\{(price|installation|maxprice):(product|name|category):([^{}]+)\}\}/g, (_token, mode: string, type: string, selector: string) => {
    const words = selector.toLowerCase().split("+");
    const matches = available.filter(p =>
      (type === "product" ? p.slug === selector : type === "category" ? p.category_slug === selector : words.every(w => p.name.toLowerCase().includes(w))));
    const prices = matches.map(p => mode === "installation" ? p.installation_price ?? 0 : effectivePrice(p)).filter(p => p > 0);
    return prices.length ? formatNaira(mode === "maxprice" ? Math.max(...prices) : Math.min(...prices)) : "confirm current availability and price";
  });
}