import { createFileRoute, Link, notFound, redirect } from "@tanstack/react-router";
import { keepPreviousData, queryOptions, useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { z } from "zod";
import { ArrowRight, MapPin } from "lucide-react";
import { listProducts } from "@/lib/catalog.functions";
import { vehiclePageQuery } from "@/lib/vehicle-page-query";
import { getCategoryVehicleLinks } from "@/lib/vc.functions";
import { getVehicleRedirect } from "@/lib/vehicle-redirects.functions";
import { breadcrumbLd, faqLd, itemListLd, jsonLd, pageMeta, paginatedTitle } from "@/lib/seo";
import { CATEGORY_GUIDES } from "@/lib/category-guides";
import { VehiclePageView } from "@/components/site/VehiclePage";
import { Breadcrumbs, EmptyState, Pagination, SectionHeading } from "@/components/site/Shared";
import { ProductCard, ProductGrid } from "@/components/site/ProductCard";
import { VehicleChip } from "@/components/site/Header";
import { useVehicle } from "@/lib/session";
import { Button } from "@/components/ui/button";
import { findCollection } from "@/lib/collections";
import { colQuery, collectionFaqs, collectionHead, CollectionView } from "./collections.$slug";

/**
 * Top-level slug route serving two SEO page types:
 *  - /{make}-{model}-accessories  → vehicle landing page
 *  - /{category-slug}             → category page (e.g. /seat-covers)
 */
const vehicleQuery = vehiclePageQuery;
const CATEGORY_PAGE_SIZE = 24;
type CatVehicle = { makeId: string; modelId: string; year: number | null } | null;
const catQuery = (slug: string, pickup = false, page = 1, v: CatVehicle = null, vehicleSlug: string | null = null) =>
  queryOptions({
    queryKey: ["category", slug, pickup, page, v?.makeId, v?.modelId, v?.year, vehicleSlug],
    queryFn: () =>
      listProducts({
        data: {
          category: slug,
          ...(pickup ? { pickupToday: true } : {}),
          page,
          pageSize: CATEGORY_PAGE_SIZE,
          ...(vehicleSlug ? { vehicleSlug } : {}),
          ...(v ? { vehicleMakeId: v.makeId, vehicleModelId: v.modelId, ...(v.year != null ? { vehicleYear: v.year } : {}) } : {}),
        },
      }),
    staleTime: 60_000,
  });
/** Head/JSON-LD only need these fields; keeping loader data tiny avoids duplicating product payloads in the HTML. */
const headItems = (products: { slug: string; name: string; image: string | null }[]) => products.slice(0, 20).map((p) => ({ slug: p.slug, name: p.name, image: p.image }));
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
  "car-floor-mats": "Compare car foot mat and removable car carpet prices in Nigeria. Shop TPE and double-layer leather sets; confirm fit and inspect before paying in Ikeja, Lagos.",
  "air-fresheners": "Shop car air fresheners and car perfumes in Nigeria, including Ikeda scents. Compare prices and photos; pick up in Ikeja or confirm Lagos delivery on WhatsApp.",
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
  { q: "How fast can I get an emergency kit?", a: "Same-day delivery within Lagos, waybill to other states in 1–2 working days, or pick up today at our store at 98 Awolowo Way, Ikeja (Opposite MAN House, Adjacent SLOT HQ), Lagos. Orders are confirmed on WhatsApp (0816 738 6753)." },
];

const naira = (n: number) => `₦${n.toLocaleString("en-NG")}`;
/** Seat-cover SEO copy targets the Nigerian price/location queries from Search Console; price comes from live catalogue data. */
const seatCoverTitle = (min: number) => (min > 0 ? `Car Seat Covers in Nigeria | Prices from ${naira(min)}` : "Car Seat Covers in Nigeria | Leather Covers & Prices");
const seatCoverDescription = (min: number) =>
  `Shop car seat covers in Nigeria${min > 0 ? ` from ${naira(min)}` : ""}. Compare leather covers by car and colour, confirm your seat layout and inspect before paying in Ikeja, Lagos.`;
const SEAT_COVER_GUIDE: { q: string; a: string }[] = [
  { q: "How much is a car seat cover in Nigeria?", a: "Prices are listed in Naira on every product. Our leather car seat covers start from the lowest price shown on this page, and 7-seater SUV and minivan sets cost more because they cover the third row. Check the product page for the exact price of your cover." },
  { q: "Which seat cover fits my car?", a: "Use “Find seat covers for your car” above to pick your brand and model. Covers recorded as fitting your car show first; universal covers are labelled so you can confirm the fit on WhatsApp before ordering." },
  { q: "Do you have seat covers for 7-seater cars?", a: "Yes. 7-seater leather sets for SUVs and minivans such as the Toyota Sienna are available — open your car’s seat-cover page to see the covers that match its seating." },
  { q: "Where can I buy car seat covers in Lagos?", a: "Visit our store at 98 Awolowo Way, Ikeja (Opposite MAN House, Adjacent SLOT HQ), Lagos, Monday to Saturday, 9am–6:30pm, to see and feel the leather before you pay. You can also order online for same-day delivery within Lagos or waybill to other states." },
  { q: "Can I see the colours before buying?", a: "Yes. Each cover lists its colour, and you can reserve online and inspect it at the Ikeja store, or ask for more photos on WhatsApp (0816 738 6753)." },
];

const FLOOR_MAT_GUIDE: { q: string; a: string }[] = [
  { q: "How much is a car foot mat in Nigeria?", a: "Compare the current Naira price on each product below. TPE and double-layer leather sets are listed separately, so check the material, included pieces and vehicle details before choosing a set." },
  { q: "How much is a car carpet in Nigeria?", a: "If you mean removable car carpet mats, compare the current prices on the TPE and double-layer leather sets below. These are removable floor mats, not replacement fitted carpet upholstery. Check the product photos, included pieces and vehicle details before ordering." },
  { q: "Should I choose TPE or double-layer leather mats?", a: "Compare the material, layers, coverage and cleaning instructions on the individual product page. Choose for your car's floor layout, not appearance alone: check retention points and keep the driver's pedals clear." },
  { q: "How do I check that a floor mat fits my car?", a: "Confirm your make, model, year and floor layout against the listed vehicle details. Check the driver's pedal clearance and fastening points. A similar-looking car or a matching brand name alone does not confirm fit." },
];

const AIR_FRESHENER_GUIDE: { q: string; a: string }[] = [
  { q: "Where can I buy a car air freshener in Lagos?", a: "Compare the scents, photos and current prices here, including the listed Ikeda options. Visit Carfanzy Accessories at 98 Awolowo Way, Ikeja (Opposite MAN House, Adjacent SLOT HQ), Monday–Saturday, 9am–6:30pm, or confirm delivery on WhatsApp." },
  { q: "How do I choose a car perfume or air freshener?", a: "Check the scent and product format in the listing, then confirm the mounting instructions before ordering. Keep it secure and away from controls. Scent strength and duration depend on the product and conditions; we do not promise a fixed lifespan." },
  { q: "Will an air freshener remove a persistent smell?", a: "Fragrance does not replace cleaning or fixing the source of an odour. Remove rubbish, dry damp mats and clean spills first. Have persistent unexplained smells checked before adding fragrance." },
];

const categoryTitle = (c: { name: string; slug: string }) => {
  const base = /\bcar\b/i.test(c.name) ? c.name : `Car ${c.name}`;
  if (c.slug === "car-floor-mats") return "Car Foot Mat & Car Carpet Prices in Nigeria | TPE & Leather";
  if (c.slug === "air-fresheners") return "Car Air Fresheners & Perfumes in Nigeria | Ikeda & Prices";
  return `${base} in Nigeria | ${CATEGORY_TITLE_SUFFIX[c.slug] ?? "CarAccessories.ng"}`;
};

export const Route = createFileRoute("/$slug")({
  validateSearch: z.object({ vehicle: z.string().max(120).optional(), year: z.coerce.number().int().optional(), page: z.number().int().min(1).optional(), pickup: z.boolean().optional() }),
  loaderDeps: ({ search }) => ({ vehicle: search.vehicle ?? null, year: search.year ?? null, pickup: search.pickup ?? false, page: search.page ?? 1 }),
  loader: async ({ context, params, deps }) => {
    if (params.slug === "tpe-floor-mats") throw redirect({ to: "/collections/$slug", params: { slug: "tpe-floor-mats" }, statusCode: 301 });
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
    const data = await context.queryClient.ensureQueryData(catQuery(params.slug, deps.pickup, deps.page, null, deps.vehicle));
    const category = data.categories.find((c) => c.slug === params.slug);
    if (category) {
      await context.queryClient.ensureQueryData(catVehicleLinksQuery(params.slug));
      return { kind: "category" as const, category, count: data.total, products: headItems(data.products), minPrice: data.minPrice ?? 0 };
    }
    if (isVehicleSlug(params.slug)) {
      const vehicle = await context.queryClient.ensureQueryData(vehicleQuery(params.slug, null));
      if (!vehicle) throw notFound();
      if (vehicle.modelSpecificCount < 3 && deps.year != null) {
        throw redirect({ to: "/$slug", params: { slug: params.slug }, search: {}, statusCode: 301 });
      }
      return { kind: "vehicle" as const, vehicle };
    }
    const brandTarget = await getVehicleRedirect({ data: { pathname: `/${params.slug}` } });
    if (brandTarget?.startsWith("/vehicles#")) {
      throw redirect({ to: "/vehicles", hash: brandTarget.slice("/vehicles#".length), statusCode: 301 });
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
        ...(match.search.pickup || match.search.vehicle ? { meta: [...meta.meta, { name: "robots", content: "noindex, follow" }] } : {}),
        scripts: [jsonLd(breadcrumbLd([{ name: "Home", path: "/" }, { name: "Shop", path: "/shop" }, { name: category.name, path }])), jsonLd(itemListLd(products, category.name)), ...(CATEGORY_GUIDES[category.slug] ? [jsonLd(faqLd(CATEGORY_GUIDES[category.slug]!.faqs))] : [])],
      };
    }
    const d = loaderData.vehicle;
    const name = `${d.vehicle.makeName} ${d.vehicle.modelName}`;
    const hero = d.hero?.cover ?? d.specific[0]?.image ?? d.addons[0]?.image;
    const metadata = pageMeta({
        title: `${name} Accessories in Nigeria | CarAccessories.ng`,
        description: `Shop accessories that fit the ${name}: ${d.vehicle.makeName}-specific items plus universal seat covers, mats, safety kits & more. Real Naira prices, fitment checked.`,
        path,
        ...(hero ? { image: hero } : {}),
      });
    return {
      ...metadata,
      meta: [...metadata.meta, ...(d.modelSpecificCount < 3 || match.search.year != null || (match.search.page ?? 1) > 1 || match.search.pickup ? [{ name: "robots", content: "noindex, follow" }] : [])],
      scripts: [
        jsonLd(breadcrumbLd([{ name: "Home", path: "/" }, { name: "Vehicles", path: "/vehicles" }, { name: `${name} accessories`, path }])),
        jsonLd(faqLd(d.faqs)),
        jsonLd(itemListLd([...d.specific, ...d.addons], `${name} accessories`)),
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
  const { data } = useSuspenseQuery(vehicleQuery(slug, null));
  if (!data) return null;
  return <VehiclePageView data={data} slug={slug} />;
}

function CategoryPage({ slug }: { slug: string }) {
  const { page = 1, pickup = false, vehicle: vehicleSlug = null } = Route.useSearch();
  const navigate = Route.useNavigate();
  const { data: base } = useSuspenseQuery(catQuery(slug, pickup, page, null, vehicleSlug));
  const { data: vehicleLinks } = useSuspenseQuery(catVehicleLinksQuery(slug));
  const { vehicle } = useVehicle();
  const v = vehicle ? { makeId: vehicle.makeId, modelId: vehicle.modelId, year: vehicle.year } : null;
  // Server renders the no-vehicle page; a saved car fetches its own fit-filtered page.
  const { data: forVehicle } = useQuery({ ...catQuery(slug, pickup, page, v), enabled: !!v && !vehicleSlug, placeholderData: keepPreviousData });
  const data = v && !vehicleSlug && forVehicle ? forVehicle : base;
  const category = data.categories.find((c) => c.slug === slug);
  if (!category) return null;
  const products = data.products;
  const paged = { items: products, page: data.page ?? 1, pages: data.pages ?? 1 };
  return (
    <div className="container-page py-8">
      <Breadcrumbs items={[{ name: "Shop", to: "/shop" }, { name: category.name }]} />
      <SectionHeading as="h1" title={paginatedTitle(slug === "seat-covers" ? "Car Seat Covers & Prices in Nigeria" : slug === "car-floor-mats" ? "Car Foot Mats & Floor Mat Prices in Nigeria" : slug === "air-fresheners" ? "Car Air Fresheners in Nigeria" : category.name, page)} description={`${slug === "seat-covers" ? "Compare leather car seat cover prices for Toyota, Lexus, Honda and more. Check your seat layout and colour, then reserve to inspect and pay at our Ikeja store in Lagos." : slug === "car-floor-mats" || slug === "air-fresheners" ? CATEGORY_DESCRIPTION[slug] : category.description ?? ""}${paged.pages > 1 ? ` ${data.total} products · page ${paged.page} of ${paged.pages}.` : ""}`.trim() || undefined} action={<VehicleChip destination={slug === "seat-covers" ? "seat-covers" : "accessories"} />} />
      {CATEGORY_GUIDES[slug] && page === 1 && <p className="mb-6 max-w-3xl text-sm leading-relaxed text-muted-foreground">{CATEGORY_GUIDES[slug]!.intro}</p>}
      {vehicleSlug && data.vehicle && <p className="mb-5 text-sm font-semibold">Showing {category.name.toLowerCase()} that fit the {data.vehicle.makeName} {data.vehicle.modelName} · <Link to="/$slug" params={{ slug }} search={{}} className="text-primary">Show all</Link></p>}
      {(slug === "seat-covers" || slug === "car-floor-mats") && vehicleLinks.length > 0 && (
        <section className="mb-7 border-y border-border py-5">
          <h2 className="text-lg font-extrabold">Find {slug === "seat-covers" ? "seat covers" : "floor mats"} for your car</h2>
          <p className="mt-1 text-sm text-muted-foreground">Choose your brand and model, then compare prices and verified fitment details.</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {vehicleLinks.map((l) => <Button key={l.path} asChild variant="outline"><Link to="/$slug" params={{ slug: l.path.slice(1) }} hash={slug}>{l.label}<ArrowRight className="size-3.5" /></Link></Button>)}
          </div>
        </section>
      )}
      {slug === "car-electronics" && <nav className="mb-6 flex flex-wrap gap-3" aria-label="Car screen shopping"><Button asChild variant="outline"><Link to="/$slug" params={{ slug: "android-car-stereo" }}>Shop Android car screens <ArrowRight className="size-4" /></Link></Button><Button asChild variant="outline"><Link to="/contact">Check installation in Ikeja</Link></Button></nav>}
      {slug === "car-floor-mats" && <nav className="mb-6 flex flex-wrap gap-3" aria-label="Floor mat materials"><Button asChild variant="outline"><Link to="/collections/$slug" params={{ slug: "tpe-floor-mats" }}>Shop TPE floor mats</Link></Button><Button asChild variant="outline"><Link to="/$slug" params={{ slug: "leather-floor-mats" }}>Shop double-layer leather mats</Link></Button></nav>}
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
      {CATEGORY_GUIDES[slug]?.more && page === 1 && <section className="mt-14 max-w-3xl space-y-6">{CATEGORY_GUIDES[slug]!.more!.map((m) => <div key={m.title}><h2 className="text-xl font-extrabold">{m.title}</h2><p className="mt-2 text-sm leading-relaxed text-muted-foreground">{m.body}</p></div>)}</section>}
      {CATEGORY_GUIDES[slug] && <section className="mt-14 max-w-3xl"><h2 className="text-xl font-extrabold">{category.name}: frequently asked questions</h2><dl className="mt-3 divide-y divide-border">{CATEGORY_GUIDES[slug]!.faqs.map((f) => <div key={f.q} className="py-3"><dt className="font-bold">{f.q}</dt><dd className="mt-1 text-sm text-muted-foreground">{f.a}</dd></div>)}</dl></section>}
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
      {(slug === "car-floor-mats" || slug === "air-fresheners") && (
        <section className="mt-14 max-w-3xl">
          <SectionHeading as="h2" title={slug === "car-floor-mats" ? "Car foot mat prices, materials and fit checks" : "Choosing a car air freshener in Nigeria"} />
          <dl className="divide-y divide-border">
            {(slug === "car-floor-mats" ? FLOOR_MAT_GUIDE : AIR_FRESHENER_GUIDE).map((f) => (
              <div key={f.q} className="py-4">
                <dt className="font-semibold">{f.q}</dt>
                <dd className="mt-1 text-sm leading-relaxed text-muted-foreground">{f.a}</dd>
              </div>
            ))}
          </dl>
          {slug === "car-floor-mats" && (
            <p className="mt-4 text-sm">
              Compare materials:{" "}
              <Link to="/collections/$slug" params={{ slug: "tpe-floor-mats" }} className="font-semibold text-primary hover:underline">TPE floor mats</Link>
              {" · "}
              <Link to="/$slug" params={{ slug: "leather-floor-mats" }} className="font-semibold text-primary hover:underline">Double-layer leather floor mats</Link>
            </p>
          )}
        </section>
      )}
      {vehicleLinks.length > 0 && (
        <section className="mt-14">
          <SectionHeading eyebrow="Shop by car" title={`Popular ${category.name.toLowerCase()} searches`} description="Pages built from our real fitment data — pick your car to see what fits." />
          <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {vehicleLinks.map((l) => (
              <li key={l.path}>
                <Link to="/$slug" params={{ slug: l.path.slice(1) }} hash={slug} className="surface-card surface-card-hover flex items-center justify-between p-3 text-sm font-semibold">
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
