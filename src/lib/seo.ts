import type { Product } from "./types";
import { effectivePrice } from "./format";

export const SITE_NAME = "CarAccessories.ng";
export const SITE_TAGLINE = "Your car. Your style.";
export const SITE_URL = "https://caraccessories.ng";

/** Turn a site-relative path into an absolute URL (Google requires absolute URLs in structured data). */
export function absUrl(pathOrUrl: string) {
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  return `${SITE_URL}${pathOrUrl.startsWith("/") ? "" : "/"}${pathOrUrl}`;
}

export function pageMeta(opts: { title: string; description: string; path: string; image?: string; type?: string }) {
  const title = opts.title;
  const url = absUrl(opts.path);
  const meta: Record<string, string>[] = [
    { title },
    { name: "description", content: opts.description },
    { property: "og:title", content: title },
    { property: "og:description", content: opts.description },
    { property: "og:type", content: opts.type ?? "website" },
    { property: "og:site_name", content: SITE_NAME },
    { property: "og:url", content: url },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: title },
    { name: "twitter:description", content: opts.description },
  ];
  if (opts.image) {
    const img = absUrl(opts.image);
    meta.push({ property: "og:image", content: img });
    meta.push({ name: "twitter:image", content: img });
  }
  return {
    meta,
    links: [{ rel: "canonical", href: url }],
  };
}

export function jsonLd(data: unknown) {
  return { type: "application/ld+json", children: JSON.stringify(data) } as const;
}

export function breadcrumbLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: { "@type": "WebPage", "@id": absUrl(it.path), name: it.name } })),
  };
}

export function faqLd(faqs: { q: string; a: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
}

export function productLd(p: Product, path: string) {
  const availability =
    p.stock_status === "in_stock"
      ? "https://schema.org/InStock"
      : p.stock_status === "out_of_stock"
        ? "https://schema.org/OutOfStock"
        : p.stock_status === "preorder"
          ? "https://schema.org/PreOrder"
          : "https://schema.org/LimitedAvailability";
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    description: p.description ?? undefined,
    image: (p.images.length ? p.images : p.image ? [p.image] : []).map(absUrl),
    sku: p.sku ?? undefined,
    brand: p.brand ? { "@type": "Brand", name: p.brand } : undefined,
    category: p.category_name ?? undefined,
    url: absUrl(path),
    offers: {
      "@type": "Offer",
      url: absUrl(path),
      priceCurrency: "NGN",
      price: String(effectivePrice(p)),
      availability,
      itemCondition: "https://schema.org/NewCondition",
      seller: { "@type": "Organization", name: SITE_NAME },
    },
  };
}

export function itemListLd(products: Product[], name: string) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name,
    itemListElement: products.slice(0, 20).map((p, i) => ({ "@type": "ListItem", position: i + 1, url: absUrl(`/product/${p.slug}`), name: p.name })),
  };
}
