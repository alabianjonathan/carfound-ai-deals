import { fitDescription, fitTitle } from "./seo-limits";
import type { Product, ProductReview, ReviewSummary } from "./types";
import { effectivePrice } from "./format";
import { STORE_POLICY } from "./store-policy";

export const SITE_NAME = "CarAccessories.ng";
export const SITE_TAGLINE = "Your car. Your style.";
export const SITE_URL = "https://caraccessories.ng";
/** Default 1200x630 share image (public/og-image.jpg). */
export const DEFAULT_OG_IMAGE = "/og-image.jpg";

/** Preserve page-one wording and add the page number before an existing brand suffix. */
export function paginatedTitle(title: string, page: number) {
  if (page <= 1) return title;
  const suffix = ` | ${SITE_NAME}`;
  return title.endsWith(suffix) ? `${title.slice(0, -suffix.length)} — Page ${page}${suffix}` : `${title} — Page ${page}`;
}

/** Turn a site-relative path into an absolute URL (Google requires absolute URLs in structured data). */
export function absUrl(pathOrUrl: string) {
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  return `${SITE_URL}${pathOrUrl.startsWith("/") ? "" : "/"}${pathOrUrl}`;
}

export function pageMeta(opts: { title: string; description: string; path: string; image?: string; type?: string }) {
  const title = fitTitle(opts.title);
  const url = absUrl(opts.path);
  const page = Number(new URL(url).searchParams.get("page") ?? 1);
  const description = fitDescription(page > 1 ? `Page ${page}. ${opts.description}` : opts.description);
  const meta: Record<string, string>[] = [
    { title },
    { name: "description", content: description },
    { property: "og:title", content: title },
    { property: "og:description", content: description },
    { property: "og:type", content: opts.type ?? "website" },
    { property: "og:site_name", content: SITE_NAME },
    { property: "og:url", content: url },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: title },
    { name: "twitter:description", content: description },
  ];
  if (opts.image && /^https:\/\//i.test(opts.image)) {
    meta.push({ property: "og:image", content: opts.image });
    meta.push({ name: "twitter:image", content: opts.image });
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

/** Official FRSC website — referenced wherever we talk about road-safety equipment checks. */
export const FRSC_URL = "https://frsc.gov.ng";

export const BUSINESS = {
  legalName: "Carfanzy Accessories",
  telephone: "+2348167386753",
  address: {
    "@type": "PostalAddress",
    streetAddress: "98 Awolowo Way",
    addressLocality: "Ikeja",
    addressRegion: "Lagos",
    addressCountry: "NG",
  },
  openingHoursSpecification: [{
    "@type": "OpeningHoursSpecification",
    dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
    opens: "09:00",
    closes: "18:30",
  }],
  /** Official profiles — same handles as the footer. Used as sameAs so Google/AI can tie them to this business. */
  sameAs: [
    "https://www.instagram.com/caraccessories_ng/",
    "https://www.facebook.com/car.accessories.nig",
    "https://www.tiktok.com/@caraccessoriesng1",
    "https://x.com/caraccessory_ng",
  ],
  /** Photo of the physical shop front in Ikeja (Lovable asset, absolute URL). */
  storeImage: `${SITE_URL}/__l5e/assets-v1/d105bc83-1e80-4b3d-8deb-54c4bc896070/carfanzy-store-ikeja.webp`,
} as const;

/** Sitewide Organization / OnlineStore markup (rendered once from the root route). */
export function organizationLd() {
  return {
    "@context": "https://schema.org",
    "@type": ["Organization", "OnlineStore"],
    "@id": `${SITE_URL}/#organization`,
    name: SITE_NAME,
    legalName: BUSINESS.legalName,
    url: SITE_URL,
    logo: `${SITE_URL}/logo-social.png`,
    image: BUSINESS.storeImage,
    slogan: SITE_TAGLINE,
    telephone: BUSINESS.telephone,
    address: BUSINESS.address,
    sameAs: [...BUSINESS.sameAs],
    areaServed: { "@type": "Country", name: "Nigeria" },
    currenciesAccepted: "NGN",
    parentOrganization: {
      "@type": ["Organization", "AutoPartsStore"],
      name: BUSINESS.legalName,
      url: "https://carfanzy.com/",
      image: BUSINESS.storeImage,
      address: BUSINESS.address,
      telephone: BUSINESS.telephone,
      openingHoursSpecification: BUSINESS.openingHoursSpecification,
      sameAs: [...BUSINESS.sameAs],
    },
    contactPoint: [{ "@type": "ContactPoint", telephone: BUSINESS.telephone, contactType: "sales", areaServed: "NG", availableLanguage: "en" }],
    hasMerchantReturnPolicy: returnPolicyLd(),
  };
}

/** 3-day return window, as published on /return-policy. */
export function returnPolicyLd() {
  return {
    "@type": "MerchantReturnPolicy",
    applicableCountry: "NG",
    returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow",
    merchantReturnDays: STORE_POLICY.returnWindowDays,
    returnMethod: "https://schema.org/ReturnByMail",
    returnFees: "https://schema.org/ReturnFeesCustomerResponsibility",
    url: `${SITE_URL}/return-policy`,
  };
}

/** Same-day within Lagos, 1–2 days elsewhere in Nigeria; fees ₦3,500–₦9,500 by location, as published on /shipping. */
export function shippingLd() {
  return [
    {
      "@type": "OfferShippingDetails",
      shippingDestination: { "@type": "DefinedRegion", addressCountry: "NG", addressRegion: "Lagos" },
      shippingRate: { "@type": "MonetaryAmount", currency: "NGN", value: 3500 },
      deliveryTime: {
        "@type": "ShippingDeliveryTime",
        handlingTime: { "@type": "QuantitativeValue", minValue: 0, maxValue: 0, unitCode: "DAY" },
        transitTime: { "@type": "QuantitativeValue", minValue: 0, maxValue: 1, unitCode: "DAY" },
      },
    },
    {
      "@type": "OfferShippingDetails",
      shippingDestination: { "@type": "DefinedRegion", addressCountry: "NG" },
      shippingRate: { "@type": "MonetaryAmount", currency: "NGN", minValue: 3500, maxValue: 9500 },
      deliveryTime: {
        "@type": "ShippingDeliveryTime",
        handlingTime: { "@type": "QuantitativeValue", minValue: 0, maxValue: 1, unitCode: "DAY" },
        transitTime: { "@type": "QuantitativeValue", minValue: STORE_POLICY.outsideLagosDelivery.minDays, maxValue: STORE_POLICY.outsideLagosDelivery.maxDays, unitCode: "DAY" },
      },
    },
  ];
}


/** Rolling 30-day validity — the catalogue is live, so prices are re-confirmed on every render. */
function priceValidUntil() {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + 30);
  return d.toISOString().slice(0, 10);
}

/** Today's date — the live catalogue price is valid from the moment the page renders. */
function priceValidFrom() {
  return new Date().toISOString().slice(0, 10);
}

export function productLd(p: Product, path: string, reviewData?: { reviews: ProductReview[]; summary: ReviewSummary }) {
  const availability =
    p.stock_status === "in_stock"
      ? "https://schema.org/InStock"
      : p.stock_status === "out_of_stock"
        ? "https://schema.org/OutOfStock"
        : p.stock_status === "preorder"
          ? "https://schema.org/PreOrder"
          : "https://schema.org/LimitedAvailability";
  const summary = reviewData?.summary;
  const reviews = reviewData?.reviews ?? [];
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": `${absUrl(path)}#product`,
    name: p.name,
    description: p.description ?? undefined,
    image: (p.images.length ? p.images : p.image ? [p.image] : []).map(absUrl),
    sku: p.sku ?? undefined,
    // A shop SKU is not a manufacturer part number, and the seller is not an unknown product's brand.
    brand: p.brand ? { "@type": "Brand", name: p.brand } : undefined,
    category: p.category_name ?? undefined,
    url: absUrl(path),
    // Only emitted when real customers have left approved reviews.
    aggregateRating:
      summary && summary.count > 0 && reviews.length > 0
        ? { "@type": "AggregateRating", ratingValue: summary.average, reviewCount: summary.count, bestRating: 5, worstRating: 1 }
        : undefined,
    review: reviews.length ? reviews.slice(0, 10).map((r) => ({
      "@type": "Review",
      name: r.title ?? undefined,
      reviewBody: r.body,
      datePublished: r.created_at.slice(0, 10),
      author: { "@type": "Person", name: r.author_name },
      reviewRating: { "@type": "Rating", ratingValue: r.rating, bestRating: 5, worstRating: 1 },
    })) : undefined,
    offers: {
      "@type": "Offer",
      url: absUrl(path),
      priceCurrency: "NGN",
      price: String(effectivePrice(p)),
      validFrom: priceValidFrom(),
      priceValidUntil: p.sale_ends_at && Date.parse(p.sale_ends_at) > Date.now() ? p.sale_ends_at.slice(0, 10) : priceValidUntil(),
      availability,
      itemCondition: "https://schema.org/NewCondition",
      seller: { "@type": "Organization", "@id": `${SITE_URL}/#organization`, name: SITE_NAME },
      shippingDetails: shippingLd(),
      hasMerchantReturnPolicy: returnPolicyLd(),
    },
  };
}



export function itemListLd(products: Pick<Product, "slug" | "name">[], name: string) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name,
    itemListElement: products.slice(0, 20).map((p, i) => ({ "@type": "ListItem", position: i + 1, url: absUrl(`/product/${p.slug}`), name: p.name })),
  };
}

/** Product-specific FAQs — shown on the product page and emitted as FAQPage markup (must match visible content). */
export function productFaqs(
  p: {
    name: string;
    price: number;
    sale_price?: number | null;
    sale_ends_at?: string | null;
    stock_status: string;
    fitment_type: string;
    category_slug?: string | null;
    category_name?: string | null;
  },
  slug?: string,
) {
  const price = new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 }).format(effectivePrice({ ...p, sale_price: p.sale_price ?? null }));
  const safety = p.category_slug === "emergency-kits" || p.category_slug === "safety-accessories";

  // Special-case FAQs for products where the generic price/fitment questions are less useful.
  if (slug === "3-ton-12v-electric-jack-kit-with-built-in") {
    const faqs: { q: string; a: string }[] = [
      {
        q: "What car or SUV can the 3-Ton Electric Car Jack lift?",
        a:
          "It is rated for 3 tons and suits most Nigerian sedans, crossovers and compact SUVs. Common examples include Toyota Corolla, Camry, Avalon and Venza; Honda Accord, Civic and CR-V; Lexus ES, IS and RX350; Mercedes-Benz C-Class, E-Class and GLC; Hyundai Elantra, Sonata and Tucson; Kia Cerato and Sportage; Toyota RAV4; and Nissan Altima and X-Trail. It can also handle some larger SUVs and pickups, but use extra care with heavier vehicles such as Toyota Prado, Land Cruiser, Lexus GX/LX, Hilux, Ford Ranger and full-size SUVs, because weight distribution, jacking height and actual axle load become more important.",
      },
      { q: `How much is the ${p.name} in Nigeria?`, a: `The ${p.name} sells for ${price} on CarAccessories.ng. Prices come from our live catalogue and include no hidden charges; delivery is arranged on WhatsApp at checkout.` },
      { q: `Will the ${p.name} fit my car?`, a: "It is a universal-fit accessory designed to work with most cars sold in Nigeria. Confirm your vehicle's weight, jacking height and ground clearance on WhatsApp before ordering." },
      { q: `How fast is delivery for the ${p.name}?`, a: `Same-day delivery within Lagos on orders confirmed early in the day, and 1–2 working days to other states in Nigeria. Orders are placed and confirmed on WhatsApp (0816 738 6753).` },
      { q: `Can I return the ${p.name}?`, a: `Yes. Unused items in original packaging can be returned within 3 days of delivery. Damaged or wrong items are replaced at no cost — see our return policy for details.` },
    ];
    if (safety) {
      faqs.splice(2, 0, {
        q: `Is the ${p.name} required by the FRSC?`,
        a: `The Federal Road Safety Corps checks for basic safety equipment such as a fire extinguisher, C-caution warning triangle, spare tyre, jack and wheel spanner. Where the ${p.name} goes beyond that list, it is a recommended road-safety accessory rather than a legal requirement — but every Nigerian driver benefits from carrying it.`,
      });
    }
    return faqs;
  }

  const faqs: { q: string; a: string }[] = [
    { q: `How much is the ${p.name} in Nigeria?`, a: `The ${p.name} sells for ${price} on CarAccessories.ng. Prices come from our live catalogue and include no hidden charges; delivery is arranged on WhatsApp at checkout.` },
    {
      q: `Will the ${p.name} fit my car?`,
      a:
        p.fitment_type === "universal"
          ? `Yes — it is a universal-fit accessory designed to work with most cars sold in Nigeria. Confirm sizing or specifications for your vehicle before ordering.`
          : `Fitment depends on your make, model and year. Check the vehicle fitment list on this page or ask our AI shopper; we only claim compatibility backed by our fitment data.`,
    },
    { q: `How fast is delivery for the ${p.name}?`, a: `Same-day delivery within Lagos on orders confirmed early in the day, and 1–2 working days to other states in Nigeria. Orders are placed and confirmed on WhatsApp (0816 738 6753).` },
    { q: `Can I return the ${p.name}?`, a: `Yes. Unused items in original packaging can be returned within 3 days of delivery. Damaged or wrong items are replaced at no cost — see our return policy for details.` },
  ];
  if (safety) {
    faqs.splice(1, 0, {
      q: `Is the ${p.name} required by the FRSC?`,
      a: `The Federal Road Safety Corps checks for basic safety equipment such as a fire extinguisher, C-caution warning triangle, spare tyre, jack and wheel spanner. Where the ${p.name} goes beyond that list, it is a recommended road-safety accessory rather than a legal requirement — but every Nigerian driver benefits from carrying it.`,
    });
  }
  return faqs;
}
