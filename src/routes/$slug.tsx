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
  "air-fresheners": "Ikeda Scents & Prices",
  "car-electronics": "Dash Cams, Chargers & Gadgets",
  "phone-holders": "Dashboard & Vent Mounts",
  "steering-covers": "Leather & Grip Covers",
};
/** Click-focused meta descriptions for categories that show in Google but get few clicks. */
const CATEGORY_DESCRIPTION: Record<string, string> = {
  "car-floor-mats": "Compare car foot mat prices in Nigeria: TPE and double-layer leather floor mats. Check your model, year and floor layout; inspect in Ikeja or arrange Lagos delivery.",
  "air-fresheners": "Buy car air fresheners in Nigeria, including Ikeda scents. Compare current Naira prices and product photos; inspect in Ikeja or confirm Lagos delivery on WhatsApp.",
  "emergency-kits": "Car emergency kits in Nigeria: jump starters, electric jacks, fire extinguishers, warning triangles & tow ropes. FRSC-ready, same-day Lagos delivery.",
  "seat-covers": "Leather car seat covers in Nigeria for most cars and SUVs, in many colours. Real Naira prices, same-day Lagos delivery or pick up today in Ikeja.",
  "car-electronics": "Dash cams, Android car screens, LED headlights & chargers in Nigeria. Vehicle-specific fit, real Naira prices, Ikeja installation available.",
  "safety-accessories": "Car safety accessories in Nigeria — fire extinguishers, C-caution triangles, first aid & more for FRSC checks. Same-day Lagos delivery.",
};

const EMERGENCY_GUIDE: { q: string; a: string }[] = [
  { q: "What emergency items does the FRSC check for?", a: "FRSC officers commonly check for a fire extinguisher, a C-caution (warning) triangle, a spare tyre, a jack and a wheel spanner. Keep all five in the car at all times." },
  { q: "What should a complete car emergency kit in Nigeria include?", a: "Beyond the FRSC basics, a practical kit adds a jump starter or booster cables, a tow rope, a torch, a first aid kit and a tyre inflator — covering flat batteries, breakdowns and night-time stops on highways." },
  { q: "Electric jack or manual jack — which is better?", a: "An electric 12V jack lifts the car from the cigarette-lighter socket with a button, which is easier on the roadside and for drivers who struggle with a manual jack. A hydraulic or scissor jack needs no power and is a reliable backup." },
  { q: "Where should I keep a fire extinguisher in my car?", a: "Mount it within reach of the driver — under the front passenger seat with a bracket is the most common spot. Avoid loose storage in the boot, where it can roll and be hard to reach quickly." },
  { q: "How fast can I get an emergency kit?", a: "Same-day delivery within Lagos, waybill to other states in 2–3 working days, or pick up today at our store at 98 Awolowo Way, Ikeja (Opposite MAN House, Adjacent SLOT HQ), Lagos. Orders are confirmed on WhatsApp (0816 738 6753)." },
];

const naira = (n: number) => `₦${n.toLocaleString("en-NG")}`;
/** Seat-cover SEO copy targets the Nigerian price/location queries from Search Console; price comes from live catalogue data. */
const seatCoverTitle = (min: number) => (min > 0 ? `Car Seat Cover Price in Nigeria — From ${naira(min)} | Lagos` : "Car Seat Cover Price in Nigeria | Leather Covers in Lagos");
const seatCoverDescription = (min: number) =>
  `Compare car seat cover prices in Nigeria${min > 0 ? ` from ${naira(min)}` : ""}. Shop leather covers by car and colour, confirm seat layout and inspect before paying in Ikeja, Lagos.`;
const SEAT_COVER_GUIDE: { q: string; a: string }[] = [
  { q: "How much is a car seat cover in Nigeria?", a: "Prices are listed in Naira on every product. Our leather car seat covers start from the lowest price shown on this page, and 7-seater SUV and minivan sets cost more because they cover the third row. Check the product page for the exact price of your cover." },
  { q: "Which seat cover fits my car?", a: "Use “Find seat covers for your car” above to pick your brand and model. Covers recorded as fitting your car show first; universal covers are labelled so you can confirm the fit on WhatsApp before ordering." },
  { q: "Do you have seat covers for 7-seater cars?", a: "Yes. 7-seater leather sets for SUVs and minivans such as the Toyota Sienna are available — open your car’s seat-cover page to see the covers that match its seating." },
  { q: "Where can I buy car seat covers in Lagos?", a: "Visit our store at 98 Awolowo Way, Ikeja (Opposite MAN House, Adjacent SLOT HQ), Lagos, Monday to Saturday, 9am–6pm, to see and feel the leather before you pay. You can also order online for same-day delivery within Lagos or waybill to other states." },
  { q: "Can I see the colours before buying?", a: "Yes. Each cover lists its colour, and you can reserve online and inspect it at the Ikeja store, or ask for more photos on WhatsApp (0816 738 6753)." },
];

const categoryTitle = (c: { name: string; slug: string }) => {
  const base = /\bcar\b/i.test(c.name) ? c.name : `Car ${c.name}`;
  if (c.slug === "car-floor-mats") return "Car Foot Mat Price in Nigeria | TPE & Leather Floor Mats";
  if (c.slug === "air-fresheners") return "Car Air Fresheners in Nigeria | Ikeda Scents & Prices";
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
      const prices = data.products.map((p) => Number(p.sale_price ?? p.price)).filter((n) => n > 0);
      const minPrice = prices.length ? Math.min(...prices) : 0;
      return { kind: "category" as const, category, count: data.total, products: data.products.slice(0, 20), vehicleLinks, minPrice };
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
          title: `${category.slug === "seat-covers" ? seatCoverTitle(loaderData.minPrice) : categoryTitle(category)}${page > 1 ? ` — Page ${page}` : ""}`,
          description: category.slug === "seat-covers" ? seatCoverDescription(loaderData.minPrice) : CATEGORY_DESCRIPTION[category.slug] ?? `${category.description ?? `Shop ${category.name.toLowerCase()} in Nigeria.`} Real prices in Naira, same-day delivery in Lagos. Check fitment for your car before you buy.`,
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
      <SectionHeading as="h1" title={slug === "seat-covers" ? "Car Seat Covers & Prices in Nigeria" : slug === "car-floor-mats" ? "Car Foot Mats & Floor Mat Prices in Nigeria" : slug === "air-fresheners" ? "Car Air Fresheners in Nigeria" : category.name} description={`${slug === "seat-covers" ? "Compare leather car seat cover prices for Toyota, Lexus, Honda and more. Check your seat layout and colour, then reserve to inspect and pay at our Ikeja store in Lagos." : slug === "car-floor-mats" || slug === "air-fresheners" ? CATEGORY_DESCRIPTION[slug] : category.description ?? ""}${paged.pages > 1 ? ` ${products.length} products · page ${paged.page} of ${paged.pages}.` : ""}`.trim() || undefined} action={<VehicleChip destination={slug === "seat-covers" ? "seat-covers" : "accessories"} />} />
      {slug === "seat-covers" && vehicleLinks.length > 0 && (
        <section className="mb-7 border-y border-border py-5">
          <h2 className="text-lg font-extrabold">Find seat covers for your car</h2>
          <p className="mt-1 text-sm text-muted-foreground">Choose your brand and model, then compare colours, prices and seat-layout checks.</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {vehicleLinks.map((l) => { const [, cat, veh] = l.path.split("/"); return cat && veh ? <Button key={l.path} asChild variant="outline"><Link to="/$cat/$veh" params={{ cat, veh }}>{l.label}<ArrowRight className="size-3.5" /></Link></Button> : null; })}
          </div>
        </section>
      )}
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
      {slug === "seat-covers" && (
        <section className="mt-14 max-w-3xl">
          <SectionHeading as="h2" title="Car seat cover prices and buying guide in Nigeria" description="Prices, fit, 7-seater sets and where to buy in Lagos." />
          <dl className="space-y-4">
            {SEAT_COVER_GUIDE.map((f) => (
              <div key={f.q} className="rounded-xl border border-border p-4">
                <dt className="font-semibold">{f.q}</dt>
                <dd className="mt-1 text-sm text-muted-foreground">{f.a}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-4 text-sm">
            Shop by colour:{" "}
            <Link to="/seat-covers-by-colors" className="font-semibold text-primary hover:underline">Seat covers by colour</Link>
            {" · "}
            <Link to="/collections/$slug" params={{ slug: "leather-car-seat-covers" }} className="font-semibold text-primary hover:underline">Leather car seat covers</Link>
          </p>
        </section>
      )}
      {slug === "emergency-kits" && (
        <section className="mt-14 max-w-3xl">
          <SectionHeading as="h2" title="Car emergency kit guide for Nigerian drivers" description="What to carry, what the FRSC checks, and how to choose." />
          <dl className="space-y-4">
            {EMERGENCY_GUIDE.map((f) => (
              <div key={f.q} className="rounded-xl border border-border p-4">
                <dt className="font-semibold">{f.q}</dt>
                <dd className="mt-1 text-sm text-muted-foreground">{f.a}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-4 text-sm">
            Read more:{" "}
            <Link to="/blog/$slug" params={{ slug: "where-to-keep-a-fire-extinguisher-in-your-car" }} className="font-semibold text-primary hover:underline">Where to keep a fire extinguisher in your car</Link>
            {" · "}
            <Link to="/collections/$slug" params={{ slug: "frsc-must-have-car-accessories" }} className="font-semibold text-primary hover:underline">FRSC must-have accessories</Link>
          </p>
        </section>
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
