import { createFileRoute, Link, notFound, redirect } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { z } from "zod";
import { ArrowRight, MapPin } from "lucide-react";
import { getVehiclePageBySlug, listProducts } from "@/lib/catalog.functions";
import { getCategoryVehicleLinks } from "@/lib/vc.functions";
import { breadcrumbLd, faqLd, itemListLd, jsonLd, pageMeta } from "@/lib/seo";
import { VehiclePageView, vehicleFaqs } from "@/components/site/VehiclePage";
import { Breadcrumbs, EmptyState, Pagination, paginate, SectionHeading } from "@/components/site/Shared";
import { ProductCard, ProductGrid } from "@/components/site/ProductCard";
import { VehicleChip } from "@/components/site/Header";
import { useVehicle } from "@/lib/session";
import { clientFit, sevenSeaterVisible } from "@/lib/fit";
import { Button } from "@/components/ui/button";
import { findCollection } from "@/lib/collections";
import { colQuery, collectionFaqs, collectionHead, CollectionView } from "./collections.$slug";

/**
 * Top-level slug route serving two SEO page types:
 *  - /{make}-{model}-accessories  → vehicle landing page
 *  - /{category-slug}             → category page (e.g. /seat-covers)
 */
const vehicleQuery = (slug: string, year: number | null) => queryOptions({ queryKey: ["vehicle-page", slug, year], queryFn: () => getVehiclePageBySlug({ data: { slug, year } }), staleTime: 60_000 });
const catQuery = (slug: string, pickup = false) => queryOptions({ queryKey: ["category", slug, pickup], queryFn: () => listProducts({ data: { category: slug, ...(pickup ? { pickupToday: true } : {}) } }), staleTime: 60_000 });
const catVehicleLinksQuery = (slug: string) => queryOptions({ queryKey: ["category-vehicle-links", slug], queryFn: () => getCategoryVehicleLinks({ data: { categorySlug: slug } }), staleTime: 60_000 });

const isVehicleSlug = (slug: string) => /-accessories$/.test(slug);

/** Renamed category slugs — old URLs keep their rankings via a permanent redirect. */
const LEGACY_CATEGORY_SLUGS: Record<string, string> = {
  "car-mats": "car-floor-mats",
  "floor-mats": "car-floor-mats",
};

/** Stable, count-free SEO titles per category (counts drift and go stale in the SERP). */
const CATEGORY_TITLE_SUFFIX: Record<string, string> = {
  "seat-covers": "Leather & Custom-Fit Covers",
  "car-floor-mats": "Floor Mats & Boot Liners",
  "emergency-kits": "Roadside & Breakdown Kits",
  "safety-accessories": "Road Safety Essentials",
  "air-fresheners": "Ikeda & Long-Lasting Scents",
  "car-electronics": "Dash Cams, Chargers & Gadgets",
  "phone-holders": "Dashboard & Vent Mounts",
  "steering-covers": "Leather & Grip Covers",
};
const categoryTitle = (c: { name: string; slug: string }) => {
  const base = /\bcar\b/i.test(c.name) ? c.name : `Car ${c.name}`;
  return `${base} in Nigeria | ${CATEGORY_TITLE_SUFFIX[c.slug] ?? "CarAccessories.ng"}`;
};

export const Route = createFileRoute("/$slug")({
  validateSearch: z.object({ year: z.coerce.number().int().optional(), page: z.number().int().min(1).optional(), pickup: z.boolean().optional() }),
  loaderDeps: ({ search }) => ({ year: search.year ?? null, pickup: search.pickup ?? false }),
  loader: async ({ context, params, deps }) => {
    const renamed = LEGACY_CATEGORY_SLUGS[params.slug];
    if (renamed) throw redirect({ to: "/$slug", params: { slug: renamed }, statusCode: 301 });
    // Top-level collections (e.g. /tpe-floor-mats) are canonical here; /collections/{slug} 301s back.
    const col = findCollection(params.slug);
    if (col?.topLevel) {
      const data = await context.queryClient.ensureQueryData(colQuery(params.slug));
      if (!data) throw notFound();
      return { kind: "collection" as const, meta: data.meta, total: data.total, products: data.products.slice(0, 20), minPrice: data.minPrice, image: data.products[0]?.image ?? null, faqs: collectionFaqs(data) };
    }
    // Categories win over the vehicle pattern: slugs like "safety-accessories" are categories, not "{make}-{model}-accessories".
    const data = await context.queryClient.ensureQueryData(catQuery(params.slug, deps.pickup));
    const category = data.categories.find((c) => c.slug === params.slug);
    if (category) {
      const vehicleLinks = await context.queryClient.ensureQueryData(catVehicleLinksQuery(params.slug));
      return { kind: "category" as const, category, count: data.total, products: data.products.slice(0, 20), vehicleLinks };
    }
    if (isVehicleSlug(params.slug)) {
      const vehicle = await context.queryClient.ensureQueryData(vehicleQuery(params.slug, deps.year));
      if (!vehicle) throw notFound();
      return { kind: "vehicle" as const, vehicle };
    }
    throw notFound();
  },
  head: ({ loaderData, params, match }) => {
    if (!loaderData) return { meta: [{ title: "Page not found" }, { name: "robots", content: "noindex" }] };
    const path = `/${params.slug}`;
    if (loaderData.kind === "collection") return collectionHead(loaderData, match.search.page ?? 1);
    if (loaderData.kind === "category") {
      const { category, products } = loaderData;
      const page = match.search.page ?? 1;
      const meta = pageMeta({
          title: `${categoryTitle(category)}${page > 1 ? ` — Page ${page}` : ""}`,
          description: `${category.description ?? `Shop ${category.name.toLowerCase()} in Nigeria.`} Real prices in Naira, same-day delivery in Lagos. Check fitment for your car before you buy.`,
          path: page > 1 ? `${path}?page=${page}` : path,
          ...(products[0]?.image ? { image: products[0].image } : {}),
        });
      return {
        ...meta,
        ...(match.search.pickup ? { meta: [...meta.meta, { name: "robots", content: "noindex,follow" }] } : {}),
        scripts: [jsonLd(breadcrumbLd([{ name: "Home", path: "/" }, { name: "Shop", path: "/shop" }, { name: category.name, path }])), jsonLd(itemListLd(products, category.name))],
      };
    }
    const d = loaderData.vehicle;
    const name = `${d.vehicle.makeName} ${d.vehicle.modelName}`;
    const hero = d.specific[0]?.image ?? d.essentials[0]?.image;
    return {
      ...pageMeta({
        title: `${name} Accessories in Nigeria | CarAccessories.ng`,
        description: `Shop accessories that fit the ${name}: ${d.vehicle.makeName}-specific items plus universal seat covers, mats, safety kits & more. Real Naira prices, fitment checked.`,
        path,
        ...(hero ? { image: hero } : {}),
      }),
      scripts: [
        jsonLd(breadcrumbLd([{ name: "Home", path: "/" }, { name: "Vehicles", path: "/vehicles" }, { name: `${name} accessories`, path }])),
        jsonLd(faqLd(vehicleFaqs(d))),
        jsonLd(itemListLd([...d.specific, ...d.essentials], `${name} accessories`)),
      ],
    };
  },
  notFoundComponent: () => (
    <div className="container-page py-16">
      <EmptyState title="Page not found" description="We don't have a page at this address." />
    </div>
  ),
  component: SlugPage,
});

function SlugPage() {
  const { slug } = Route.useParams();
  const { page = 1 } = Route.useSearch();
  const data = Route.useLoaderData();
  if (data.kind === "collection") return <CollectionView slug={slug} page={page} />;
  return data.kind === "vehicle" ? <VehicleSlugPage slug={slug} /> : <CategoryPage slug={slug} />;
}

function VehicleSlugPage({ slug }: { slug: string }) {
  const { year } = Route.useSearch();
  const { data } = useSuspenseQuery(vehicleQuery(slug, year ?? null));
  if (!data) return null;
  return <VehiclePageView data={data} path={`/${slug}`} />;
}

function CategoryPage({ slug }: { slug: string }) {
  const { page = 1, pickup = false } = Route.useSearch();
  const navigate = Route.useNavigate();
  const { data } = useSuspenseQuery(catQuery(slug, pickup));
  const { data: vehicleLinks } = useSuspenseQuery(catVehicleLinksQuery(slug));
  const category = data.categories.find((c) => c.slug === slug);
  const { vehicle } = useVehicle();
  const v = vehicle ? { makeId: vehicle.makeId, modelId: vehicle.modelId, year: vehicle.year } : null;
  if (!category) return null;
  const products = data.products
    .filter((p) => sevenSeaterVisible(p, !!v))
    .map((p) => ({ ...p, fit: clientFit(p, v) }))
    .filter((p) => p.fit !== "not_compatible");
  const paged = paginate(products, page);
  return (
    <div className="container-page py-8">
      <Breadcrumbs items={[{ name: "Shop", to: "/shop" }, { name: category.name }]} />
      <SectionHeading as="h1" title={category.name} description={`${category.description ?? ""}${paged.pages > 1 ? ` ${products.length} products · page ${paged.page} of ${paged.pages}.` : ""}`.trim() || undefined} action={<VehicleChip />} />
      <div className="mb-6">
        <Button type="button" variant={pickup ? "default" : "outline"} aria-pressed={pickup} onClick={() => void navigate({ search: (prev) => ({ ...prev, pickup: prev.pickup ? undefined : true, page: undefined }) })}>
          <MapPin className="size-4" /> Pick Up Today in Ikeja
        </Button>
      </div>
      {products.length === 0 ? (
        <EmptyState
          title={pickup ? "No products marked for pickup today" : "Nothing here yet"}
          description={pickup ? "Same-day Ikeja availability is updated by our store team. Turn off the filter to browse every product in this category." : "No products in this category fit the selected car."}
          action={pickup ? <Button type="button" variant="outline" onClick={() => void navigate({ search: (prev) => ({ ...prev, pickup: undefined, page: undefined }) })}>Show all products</Button> : undefined}
        />
      ) : (
        <>
          <ProductGrid>
            {paged.items.map((p, i) => (
              <ProductCard key={p.id} product={p} fit={p.fit} priority={i < 1} />
            ))}
          </ProductGrid>
          <Pagination page={paged.page} pages={paged.pages} />
        </>
      )}
      {vehicleLinks.length > 0 && (
        <section className="mt-14">
          <SectionHeading eyebrow="Shop by car" title={`Popular ${category.name.toLowerCase()} searches`} description="Pages built from our real fitment data — pick your car to see what fits." />
          <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {vehicleLinks.map((l) => (
              <li key={l.path}>
                <Link to="/$cat/$veh" params={{ cat: l.path.split("/")[1]!, veh: l.path.split("/")[2]! }} className="surface-card surface-card-hover flex items-center justify-between p-3 text-sm font-semibold">
                  {l.label} <ArrowRight className="size-4 shrink-0 text-muted-foreground" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
