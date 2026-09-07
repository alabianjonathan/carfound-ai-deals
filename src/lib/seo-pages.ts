import { queryOptions } from "@tanstack/react-query";
import { getSiteSettings } from "@/lib/blog.functions";
import { pageMeta } from "@/lib/seo";
import type { SiteSettingsMap } from "@/lib/site-settings";

/** Shared query for site settings (already warmed by the root loader). */
export const siteSettingsQuery = queryOptions({ queryKey: ["site-settings"], queryFn: () => getSiteSettings(), staleTime: 60_000 });

/** Use in a route loader so head() can read admin-managed SEO text. */
export async function loadSeo(context: { queryClient: { ensureQueryData: (o: unknown) => Promise<unknown> } }): Promise<SiteSettingsMap> {
  return (await (context.queryClient.ensureQueryData as any)(siteSettingsQuery).catch(() => ({}))) as SiteSettingsMap;
}

export interface SeoPage {
  key: string;
  label: string;
  path: string;
  title: string;
  description: string;
}

/** Pages whose title & description can be edited in /admin/seo. */
export const SEO_PAGES: SeoPage[] = [
  {
    key: "home",
    label: "Homepage",
    path: "/",
    title: "Buy Car Accessories That Fit Your Car | CarAccessories.ng",
    description:
      "AI-powered car accessories shopping for Nigeria. Select your make, model and year to get accessories that actually fit — seat covers, mats, safety kits and more, within your budget.",
  },
  {
    key: "shop",
    label: "Shop",
    path: "/shop",
    title: "Shop All Car Accessories in Nigeria | CarAccessories.ng",
    description: "Browse every car accessory in our catalogue — seat covers, floor mats, safety kits, electronics and more. Filter by category and see what fits your car.",
  },
  {
    key: "assistant",
    label: "AI assistant",
    path: "/assistant",
    title: "AI Car Accessories Shopping Assistant — CarAccessories.ng",
    description: "Describe your car, budget and goals. Our AI recommends accessories that fit — only from products actually in our catalogue, with real Naira prices.",
  },
  {
    key: "vehicles",
    label: "Vehicles",
    path: "/vehicles",
    title: "Car Accessories by Make & Model — Toyota, Lexus, Honda, Mercedes | CarAccessories.ng",
    description: "Find accessories for your exact car. Browse Toyota Camry, Corolla, Highlander, Lexus RX350, Honda Accord, Mercedes-Benz C-Class and more popular cars in Nigeria.",
  },
  {
    key: "collections",
    label: "Recommendations",
    path: "/collections",
    title: "Car Accessories Recommendations for Nigeria — Curated Lists | CarAccessories.ng",
    description:
      "Curated car accessory lists for Nigerian drivers: FRSC must-haves, new car essentials, accessories under ₦50k/₦100k/₦200k, best picks for Toyota, Lexus, SUVs, sedans and Uber/Bolt drivers.",
  },
  {
    key: "budget",
    label: "Budget bundles",
    path: "/budget",
    title: "Budget Car Accessories Bundle — ₦50k to ₦250k | CarAccessories.ng",
    description: "Pick a budget and your car. We build the best accessory bundle that fits without exceeding it — real products, individual prices, total and remaining budget.",
  },
  {
    key: "newcar",
    label: "New car starter pack",
    path: "/new-car",
    title: "I Just Bought a Car — New Car Accessories Starter Pack | CarAccessories.ng",
    description: "Just bought a car in Nigeria? Select your vehicle and get a prioritised starter pack: safety essentials, interior protection, comfort, cleaning and tech — all from real stock.",
  },
  {
    key: "blog",
    label: "Blog",
    path: "/blog",
    title: "Car Accessories Blog — Tips for Nigerian Drivers | CarAccessories.ng",
    description: "Guides on FRSC must-have accessories, seat covers, car mats, dash cams and more — practical advice for car owners in Nigeria.",
  },
  {
    key: "about",
    label: "About us",
    path: "/about",
    title: "About Us — CarAccessories.ng",
    description:
      "CarAccessories.ng is a product of Carfanzy Accessories. We use AI to help Nigerian drivers find car accessories that fit their vehicle, budget and lifestyle — with same-day delivery in Lagos.",
  },
  {
    key: "contact",
    label: "Contact",
    path: "/contact",
    title: "Contact Us — CarAccessories.ng",
    description: "Contact CarAccessories.ng by WhatsApp, phone or in person. Visit us at 98 Obafemi Awolowo Way, Allen, Ikeja, Lagos. Same-day delivery in Lagos, 2–3 days nationwide.",
  },
  {
    key: "faq",
    label: "FAQ",
    path: "/faq",
    title: "Frequently Asked Questions — CarAccessories.ng",
    description: "Find answers about orders, delivery, returns, fitment and payments on CarAccessories.ng. Same-day Lagos delivery and WhatsApp checkout available.",
  },
];

export const SEO_IMAGE_KEY = "seo_default_image";

export function seoPage(key: string): SeoPage {
  const p = SEO_PAGES.find((s) => s.key === key);
  if (!p) throw new Error(`Unknown SEO page: ${key}`);
  return p;
}

/** Title/description for a page, preferring the admin-managed values. */
export function seoTextFor(settings: SiteSettingsMap | undefined, key: string) {
  const page = seoPage(key);
  const s = settings ?? {};
  return {
    title: s[`seo_${key}_title`]?.trim() || page.title,
    description: s[`seo_${key}_description`]?.trim() || page.description,
  };
}

/** Drop-in replacement for pageMeta() on the pages listed above. */
export function seoMeta(settings: SiteSettingsMap | undefined, key: string, opts?: { path?: string; image?: string; type?: string }) {
  const page = seoPage(key);
  const { title, description } = seoTextFor(settings, key);
  const image = (settings ?? {})[SEO_IMAGE_KEY]?.trim() || opts?.image;
  return pageMeta({
    title,
    description,
    path: opts?.path ?? page.path,
    ...(image ? { image } : {}),
    ...(opts?.type ? { type: opts.type } : {}),
  });
}
