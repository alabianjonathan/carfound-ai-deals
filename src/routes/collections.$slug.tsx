import { createFileRoute, Link, notFound, redirect, useNavigate } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { ShieldAlert, Sparkles, MessageCircle } from "lucide-react";
import { z } from "zod";
import { getCollection, type CollectionData } from "@/lib/collections.functions";
import { absUrl, breadcrumbLd, faqLd, FRSC_URL, jsonLd, pageMeta, paginatedTitle } from "@/lib/seo";
import { effectivePrice, formatNaira } from "@/lib/format";
import { useVehicle } from "@/lib/session";
import { clientFit, sevenSeaterVisible } from "@/lib/fit";
import { ProductComparison } from "@/components/site/ProductComparison";
import { trackWhatsAppClick } from "@/lib/whatsapp-track";
import { Button } from "@/components/ui/button";
import { ProductCard, ProductGrid } from "@/components/site/ProductCard";
import { CollectionLinks } from "@/components/site/CollectionLinks";
import { Breadcrumbs, EmptyState, Pagination, paginate, SectionHeading } from "@/components/site/Shared";

export const colQuery = (slug: string) => queryOptions({ queryKey: ["collection", slug], queryFn: () => getCollection({ data: { slug } }), staleTime: 60_000 });

/** Canonical public path for a collection — top-level collections live at /{slug}. */
export const collectionPath = (meta: { slug: string; topLevel?: boolean }) => (meta.topLevel ? `/${meta.slug}` : `/collections/${meta.slug}`);

/** Shared head() builder so /collections/$slug and the top-level /$slug variant emit identical tags. */
export function collectionHead(loaderData: { meta: CollectionData["meta"]; total: number; products: CollectionData["products"]; minPrice: number; image: string | null; faqs: { q: string; a: string }[] } | undefined, page: number) {
  if (!loaderData) return { meta: [{ title: "Collection not found" }, { name: "robots", content: "noindex" }] };
  const { meta, total, products, minPrice, image, faqs } = loaderData;
  const path = collectionPath(meta);
  const isAndroid = meta.slug === "android-car-stereo";
  const hasAndroidPrice = isAndroid && products.length > 0 && minPrice > 0;
  return {
    ...pageMeta({
      title: paginatedTitle(hasAndroidPrice ? `Android Car Screen & Stereo Prices in Nigeria | From ${formatNaira(minPrice)}` : meta.seoTitle.includes("CarAccessories.ng") || meta.seoTitle.length > 48 ? meta.seoTitle : `${meta.seoTitle} | CarAccessories.ng`, page),
      description: isAndroid ? hasAndroidPrice ? `Compare Android car screen and stereo prices from ${formatNaira(minPrice)} in Nigeria. Check dashboard fit and wiring; confirm installation charges in Ikeja, Lagos.` : meta.description : meta.description,
      // Self-referencing canonical per page — page 2+ is never folded back into page 1.
      path: page > 1 ? `${path}?page=${page}` : path,
      ...(image && image.startsWith("http") ? { image } : {}),
    }),
    scripts: [
      jsonLd(breadcrumbLd([{ name: "Home", path: "/" }, { name: "Recommendations", path: "/collections" }, { name: meta.label, path }])),
      jsonLd(collectionProductListLd(products, meta.title, path)),
      jsonLd(faqLd(faqs)),
    ],
  };
}

export const Route = createFileRoute("/collections/$slug")({
  validateSearch: z.object({ page: z.number().int().min(1).optional() }),
  loader: async ({ context, params }) => {
    const data = await context.queryClient.ensureQueryData(colQuery(params.slug));
    if (!data) throw notFound();
    // Top-level collections are canonical at /{slug}; keep one indexable URL.
    if (data.meta.topLevel) throw redirect({ to: "/$slug", params: { slug: params.slug }, statusCode: 301 });
    return { meta: data.meta, total: data.total, products: data.products.slice(0, 20), minPrice: data.minPrice, image: data.products[0]?.image ?? null, faqs: collectionFaqs(data) };
  },
  head: ({ loaderData, match }) => collectionHead(loaderData, match.search.page ?? 1),
  notFoundComponent: () => (
    <div className="container-page py-16">
      <EmptyState title="Collection not found" description="This recommendation list doesn't exist." />
    </div>
  ),
  component: CollectionPage,
});

export function collectionProductListLd(products: CollectionData["products"], name: string, path: string) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name,
    url: absUrl(path),
    numberOfItems: products.length,
    itemListElement: products.slice(0, 20).map((p, i) => ({
      "@type": "ListItem",
      position: i + 1,
      item: {
        "@type": "Product",
        name: p.name,
        url: absUrl(`/product/${p.slug}`),
        ...(p.image ? { image: p.image.startsWith("http") ? p.image : absUrl(p.image) } : {}),
        offers: {
          "@type": "Offer",
          price: effectivePrice(p),
          priceCurrency: "NGN",
          availability: p.stock_status === "out_of_stock" ? "https://schema.org/OutOfStock" : "https://schema.org/InStock",
          url: absUrl(`/product/${p.slug}`),
          seller: { "@type": "Organization", name: "Carfanzy Accessories" },
        },
      },
    })),
  };
}

export function collectionFaqs(d: CollectionData) {
  const { meta, products, total, categoryCounts, minPrice, maxPrice, specificCount } = d;
  const cheapest = [...products].sort((a, b) => effectivePrice(a) - effectivePrice(b))[0];
  const faqs: { q: string; a: string }[] = [
    {
      q: `How many products are in the ${meta.label} list?`,
      a: `${total} real products across ${categoryCounts.length} categories (${categoryCounts.slice(0, 4).map((c) => c.category.name.toLowerCase()).join(", ")}), priced from ${formatNaira(minPrice)} to ${formatNaira(maxPrice)}.`,
    },
  ];
  if (cheapest) faqs.push({ q: `What is the cheapest item in this list?`, a: `${cheapest.name} at ${formatNaira(effectivePrice(cheapest))}.` });
  if (meta.slug === "android-car-stereo") faqs.push(
    { q: "How much is an Android car screen in Nigeria?", a: products.length > 0 && minPrice > 0 ? `The Android car screens and stereos in this catalogue range from ${formatNaira(minPrice)} to ${formatNaira(maxPrice)}. Check the individual product price and confirm any extra mounting frame, wiring adapter and installation charges before paying.` : "Check the current product listings and confirm availability, included parts and installation charges with our Ikeja store before paying." },
    { q: "Does the Android car stereo price include installation?", a: "Do not assume the listed screen or radio price includes installation. Confirm labour charges, mounting frames, wiring adapters and any camera accessories with Carfanzy before ordering. Compare the full fitted cost, not just the screen price." },
    { q: "Will an Android screen fit my car?", a: "Confirm your make, model, year and trim, plus the dashboard configuration and opening dimensions. Compare the product's stored vehicle compatibility and confirm any required fascia or mounting frame with Carfanzy before ordering. A matching model name is not a fit guarantee." },
    { q: "What wiring and installation checks are needed?", a: "Confirm the power supply voltage, wiring harness and connector compatibility, including any adapter or CAN-bus interface your car needs. Ask whether the factory amplifier, steering-wheel controls and reverse camera can be retained, which parts are included, and the installation cost before payment." },
    { q: "Do all these screens include Android Auto or Apple CarPlay?", a: "No. An Android operating system does not automatically mean Android Auto or Apple CarPlay support. Check the individual product details and confirm wired or wireless support, reverse-camera connections and included accessories on WhatsApp." },
  );
  if (meta.spec.kind === "categories") faqs.push({ q: "Which safety items does the FRSC expect in a car?", a: "Commonly checked items include a fire extinguisher, C-caution warning triangle, spare tyre, jack and wheel spanner, plus a first-aid kit. Emergency kits and safety accessories are generally recommended for every car owner in Nigeria — carry them even when no one is checking." });
  if (meta.spec.kind === "budget") faqs.push({ q: `Can I get a full bundle within ${formatNaira(meta.spec.max)}?`, a: `Yes. The budget shopper builds a prioritised bundle (safety first, then protection, comfort and tech) that stays within your figure using only these real prices.` });
  if (meta.spec.kind === "make" || meta.spec.kind === "body") faqs.push({ q: "How do you know an accessory fits?", a: `${specificCount} items on this page are marked “Fits” because our compatibility database lists them for these vehicles. “Universal fit” items work across most cars but you should confirm sizing. We never claim compatibility we can't back with data.` });
  faqs.push(
    { q: `How much is delivery for ${meta.label.toLowerCase()} in Nigeria?`, a: "Home delivery is available within Lagos, and we send orders outside Lagos by waybill (GIG, park or bus services). The exact delivery cost depends on your location and is confirmed on WhatsApp before you pay." },
    { q: "How do I pay — is it pay on delivery?", a: "No payment is taken on the website. After you place your order, Carfanzy Accessories confirms stock, fitment and delivery cost on WhatsApp (0816 738 6753) and shares payment details, usually bank transfer." },
    { q: "Can I see the item before buying?", a: "Yes. Use “Reserve online, inspect & pay at store” to hold an item and check it at our Ikeja store: 98 Awolowo Way, Ikeja (Opposite MAN House, Adjacent SLOT HQ), Lagos." },
  );
  faqs.push({ q: "Are these prices real?", a: "Yes. Every product and price on CarAccessories.ng comes from our live catalogue — nothing is estimated or invented. Availability may vary, so confirm before ordering." });
  return faqs;
}

function CollectionPage() {
  const { slug } = Route.useParams();
  const { page = 1 } = Route.useSearch();
  return <CollectionView slug={slug} page={page} />;
}

/** Shared collection body — also rendered by the top-level /$slug route for topLevel collections. */
export function CollectionView({ slug, page = 1 }: { slug: string; page?: number }) {
  const navigate = useNavigate();
  const { data } = useSuspenseQuery(colQuery(slug));
  const { vehicle } = useVehicle();
  if (!data) return null;
  const { meta, products, total, categoryCounts, minPrice, maxPrice } = data;
  const v = vehicle ? { makeId: vehicle.makeId, modelId: vehicle.modelId, year: vehicle.year } : null;
  // SUV collections explicitly ask for 7-seater gear; elsewhere it only shows with a vehicle selected.
  const visible = products
    .filter((p) => sevenSeaterVisible(p, !!v, `${meta.label} ${slug}`))
    .map((p) => ({ ...p, fit: v ? clientFit(p, v) : p.fit }))
    .filter((p) => p.fit !== "not_compatible");
  const paged = paginate(visible, page);
  const faqs = collectionFaqs(data);
  const isFrsc = meta.spec.kind === "categories";
  const isAndroid = meta.slug === "android-car-stereo";

  return (
    <div className="container-page py-8">
      <Breadcrumbs items={[{ name: "Recommendations", to: "/collections" }, { name: meta.label }]} />
      <header className="grid gap-6 lg:grid-cols-[1.4fr_1fr] lg:items-start">
        <div>
          <div className="eyebrow mb-2">Car accessories recommendation</div>
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl">{paginatedTitle(meta.title, page)}</h1>
          <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-foreground/85">{meta.intro}</p>
          <div className="mt-5 flex flex-wrap gap-2">
            <Button asChild>
              <Link to="/assistant" search={{}}>
                <Sparkles className="size-4" /> Tailor this to my car
              </Link>
            </Button>
            {meta.spec.kind === "budget" && (
              <Button asChild variant="outline">
                <Link to="/budget">Build a bundle within {formatNaira(meta.spec.max)}</Link>
              </Button>
            )}
            {meta.spec.kind === "tag" && meta.spec.tag === "new-car" && (
              <Button asChild variant="outline">
                <Link to="/new-car">Build my starter pack</Link>
              </Button>
            )}
          </div>
        </div>
        <aside className="surface-card p-4">
          <div className="text-xs font-bold uppercase tracking-wider text-muted-foreground">At a glance</div>
          <dl className="mt-2 grid grid-cols-2 gap-3 text-sm">
            <div><dt className="text-muted-foreground">Products</dt><dd className="text-lg font-extrabold">{total}</dd></div>
            <div><dt className="text-muted-foreground">Price range</dt><dd className="font-bold">{formatNaira(minPrice)} – {formatNaira(maxPrice)}</dd></div>
          </dl>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {categoryCounts.map((c) => (
              <Link key={c.category.id} to="/$slug" params={{ slug: c.category.slug }} className="rounded-full bg-secondary px-2.5 py-1 text-xs font-semibold hover:bg-primary-soft hover:text-primary">
                {c.category.name} · {c.count}
              </Link>
            ))}
          </div>
        </aside>
      </header>

      {isFrsc && (
        <div className="mt-8 flex gap-3 rounded-xl border border-primary/25 bg-primary-soft/60 p-4 text-sm">
          <ShieldAlert className="mt-0.5 size-5 shrink-0 text-primary" />
          <p>
            <b>Why this matters:</b> the{" "}
            <a href={FRSC_URL} target="_blank" rel="noopener noreferrer" className="font-semibold text-primary hover:underline">
              Federal Road Safety Corps (FRSC)
            </a>{" "}
            checks for minimum safety equipment — a fire extinguisher, C-caution warning triangle, spare tyre, jack and wheel spanner — at checkpoints and vehicle inspections. Items such as jump starters, tow ropes and first-aid kits are strongly recommended road-safety accessories rather than legal requirements, but they are what turn a breakdown into a short stop instead of a long night on the expressway.
          </p>
        </div>
      )}

      {isAndroid && (
        <section className="mt-8 border-y border-border py-6">
          <h2 className="text-xl font-extrabold">Check your screen fit before ordering</h2>
          <ul className="mt-4 grid gap-4 text-sm leading-relaxed text-muted-foreground sm:grid-cols-2">
            <li><strong className="text-foreground">Car and dashboard:</strong> Confirm make, model, year, trim, dashboard layout, opening dimensions and mounting frame.</li>
            <li><strong className="text-foreground">Wiring and power:</strong> Check connector type, harness or adapter needs, supply voltage and any required CAN-bus interface.</li>
            <li><strong className="text-foreground">Existing equipment:</strong> Confirm factory amplifier, steering-wheel controls and reverse-camera connections before replacing the radio.</li>
            <li><strong className="text-foreground">Installation:</strong> Confirm included parts, any extra adapters, screen clearance and the installation cost with Carfanzy before payment.</li>
          </ul>
        </section>
      )}

      {isAndroid && <section className="mt-8"><h2 className="text-xl font-extrabold">Compare screens, included features & fitted cost</h2><p className="mt-2 text-sm text-muted-foreground">Phone support and camera inclusion are separate checks. Where the catalogue does not confirm a feature or fitting fee, ask before paying.</p><div className="mt-4 flex flex-wrap gap-3"><Button asChild><a href={`https://wa.me/2348167386753?text=${encodeURIComponent("Hello CarAccessories.ng, please check an Android screen for my car. Ask for my make, model, year, trim and dashboard photo. Please confirm Apple CarPlay, Android Auto, reverse camera inclusion, wiring adapters and installation fee.")}`} onClick={() => trackWhatsAppClick({ source: "screen_fit_check", label: "android-car-stereo" })} target="_blank" rel="noopener noreferrer"><MessageCircle className="size-4" /> Check screen on WhatsApp</a></Button><Button asChild variant="outline"><Link to="/contact">Installation in Ikeja</Link></Button></div><ProductComparison products={paged.items} electronics /></section>}
      <section className="mt-10">
        <SectionHeading title={`${meta.label}: our picks`} description={isAndroid ? vehicle ? `Catalogue matches for your ${vehicle.year ? `${vehicle.year} ` : ""}${vehicle.makeName} ${vehicle.modelName}. Confirm trim, dashboard dimensions, wiring and installation before ordering.` : "Compare each screen's vehicle details, dimensions and connectors. Confirm compatibility and installation before ordering." : vehicle ? `Filtered for your ${vehicle.makeName} ${vehicle.modelName}. Items that don't fit are hidden.` : "Tap Seat covers in the header to hide anything that doesn't fit."} />
        {visible.length === 0 ? (
          <EmptyState title="Nothing fits yet" description="None of these products match the selected car. Try clearing your vehicle." />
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
      </section>

      <section className="mt-16 max-w-3xl">
        <SectionHeading title="Frequently asked questions" />
        <div className="divide-y divide-border rounded-2xl border border-border">
          {faqs.map((f) => (
            <details key={f.q} className="group p-4">
              <summary className="cursor-pointer list-none text-sm font-bold">{f.q}</summary>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="mt-16">
        <SectionHeading eyebrow="More recommendations" title="Other curated lists" />
        <CollectionLinks exclude={meta.slug} compact />
      </section>
    </div>
  );
}
