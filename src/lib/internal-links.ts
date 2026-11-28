import { PRODUCT_SLUG_REDIRECTS } from "./product-redirects";
import { RETIRED_TYRE_PRODUCTS } from "./retired-content";

const CATEGORY_TARGETS: Record<string, string> = {
  "/car-mats": "/car-floor-mats",
  "/floor-mats": "/car-floor-mats",
  "/tpe-floor-mats": "/collections/tpe-floor-mats",
};
const UNAVAILABLE_PRODUCT_LINKS = new Set([
  "7-inch-wireless-carplay-android-car-stereo",
  "thinkcar-thinkdiag-obd2-scanner",
]);

/** Exact, verified destinations only; an unavailable named product stays plain text. */
export function finalInternalHref(href: string): string | null {
  const url = new URL(href, "https://caraccessories.ng");
  if (!["caraccessories.ng", "www.caraccessories.ng"].includes(url.hostname)) return href;
  const productSlug = url.pathname.startsWith("/product/") ? url.pathname.slice(9) : null;
  if (productSlug && UNAVAILABLE_PRODUCT_LINKS.has(productSlug)) return null;
  if (url.pathname === "/blog/tinted-glass-permit-nigeria-guide") return null;
  const target = productSlug && PRODUCT_SLUG_REDIRECTS[productSlug]
    ? `/product/${PRODUCT_SLUG_REDIRECTS[productSlug]}`
    : productSlug && RETIRED_TYRE_PRODUCTS.has(productSlug)
      ? "/shop"
      : CATEGORY_TARGETS[url.pathname];
  return target ? `${target}${url.search}${url.hash}` : href;
}

export function repairMarkdownLinks(markdown: string): string {
  // Capture the preceding char instead of a lookbehind (unsupported in older Safari); "!" marks an image.
  return markdown.replace(/(^|[^!])\[([^\]]+)\]\(([^\s)]+)(?:\s+"[^"]*")?\)/g, (_match, pre: string, label: string, href: string) => {
    const target = finalInternalHref(href);
    return pre + (target === null ? label : `[${label}](${target})`);
  });
}