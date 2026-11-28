import { queryOptions } from "@tanstack/react-query";
import { getSiteSettings } from "@/lib/blog.functions";
import { pageMeta } from "@/lib/seo";
import type { SiteSettingsMap } from "@/lib/site-settings";

/** Shared query for site settings (already warmed by the root loader). */
export const siteSettingsQuery = queryOptions({ queryKey: ["site-settings"], queryFn: () => getSiteSettings(), staleTime: 60_000 });

/** Use in a route loader so head() can read admin-managed SEO text. */
export async function loadSeo(context: { queryClient: any }): Promise<SiteSettingsMap> {
  return (await context.queryClient.ensureQueryData(siteSettingsQuery).catch(() => ({}))) as SiteSettingsMap;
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
    title: "Car Accessories That Fit Your Car | CarAccessories.ng",
    description:
      "Shop car accessories in Nigeria that fit your car — seat covers, mats, dash cams, safety kits and more. Fitment checked, real prices, same-day Lagos delivery.",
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
    title: "Car Accessories by Make & Model | CarAccessories.ng",
    description: "Find accessories for your exact car: Toyota Camry, Corolla, Highlander, Lexus RX350, Honda Accord, Mercedes-Benz C-Class and more in Nigeria.",
  },
  {
    key: "collections",
    label: "Recommendations",
    path: "/collections",
    title: "Car Accessory Lists for Nigerian Drivers | CarAccessories.ng",
    description:
      "Curated car accessory lists for Nigeria: FRSC must-haves, new car essentials, picks under ₦50k, ₦100k and ₦200k, and best buys for Toyota, Lexus and SUVs.",
  },
  {
    key: "budget",
    label: "Budget bundles",
    path: "/budget",
    title: "Budget Car Accessory Bundles | CarAccessories.ng",
    description: "Pick a budget and your car. See accessory bundles that fit without going over — real products, individual Naira prices and your remaining budget.",
  },
  {
    key: "newcar",
    label: "New car starter pack",
    path: "/new-car",
    title: "New Car Accessories Starter Pack | CarAccessories.ng",
    description: "Just bought a car in Nigeria? Start with safety essentials, then floor mats, seat covers, cleaning and tech — all real stock with Naira prices.",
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
      "CarAccessories.ng is a Carfanzy Accessories brand helping Nigerian drivers find accessories that fit their car and budget, with same-day Lagos delivery.",
  },
  {
    key: "contact",
    label: "Contact",
    path: "/contact",
    title: "Contact Us — CarAccessories.ng",
    description: "Contact us by WhatsApp, phone or in person at 98 Awolowo Way, Ikeja, Lagos. Same-day delivery in Lagos and 1–2 days nationwide.",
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
