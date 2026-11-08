import { createFileRoute, Link, notFound, redirect } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { ArrowRight, MapPin, MessageCircle, Sparkles } from "lucide-react";
import { getVehicleCategoryPage } from "@/lib/vc.functions";
import { confirmBeforeOrdering, universalFitNote, vcFaqs, vcTitle, whySpecific } from "@/lib/vc";
import { breadcrumbLd, faqLd, itemListLd, jsonLd, pageMeta } from "@/lib/seo";
import { formatNaira, effectivePrice } from "@/lib/format";
import { ProductCard, ProductGrid } from "@/components/site/ProductCard";
import { Breadcrumbs, EmptyState, SectionHeading } from "@/components/site/Shared";
import { VehicleChip } from "@/components/site/Header";
import { Button } from "@/components/ui/button";
import { SeatCoverVehiclePage } from "@/components/site/SeatCoverVehiclePage";
import { z } from "zod";
import { ProductComparison } from "@/components/site/ProductComparison";
import { trackWhatsAppClick } from "@/lib/whatsapp-track";
import { seatCoverDescription, seatCoverFaqs } from "@/lib/seat-cover-shopping";

/**
 * Programmatic vehicle × category landing pages:
 *   /car-floor-mats/lexus-rx350-2010, /seat-covers/toyota-camry, /car-electronics/honda-accord …
 * Most pages require a vehicle-specific product. Seat-cover pages can also
 * show stocked universal-fit options, clearly labelled for confirmation.
 */
const vcQuery = (prefix: string, vehicleParam: string) =>
  queryOptions({ queryKey: ["vc-page", prefix, vehicleParam], queryFn: () => getVehicleCategoryPage({ data: { prefix, vehicleParam } }), staleTime: 60_000 });

export const Route = createFileRoute("/$cat/$veh")({
  validateSearch: z.object({ page: z.number().int().min(1).optional() }),
  loader: async ({ context, params }) => {
    const res = await context.queryClient.ensureQueryData(vcQuery(params.cat, params.veh));
    if (res && "redirect" in res) throw redirect({ href: res.redirect, statusCode: 301 });
    if (!res || !("data" in res)) throw notFound();
    return res.data;
  },
  head: ({ loaderData, params, match }) => {
    if (!loaderData) return { meta: [{ title: "Page not found" }, { name: "robots", content: "noindex" }] };
    const d = loaderData;
    const path = d.category.slug === "seat-covers" && d.vehicle.year != null && !d.hasYearBounds ? `/${params.cat}/${d.vehicle.makeSlug}-${d.vehicle.modelSlug}` : `/${params.cat}/${params.veh}`;
    const name = `${d.vehicle.year ? `${d.vehicle.year} ` : ""}${d.vehicle.makeName} ${d.vehicle.modelName}`;
    const hero = d.specific[0]?.image ?? d.universal[0]?.image;
    return {
      ...pageMeta({
        title: `${vcTitle(d)}${(match.search.page ?? 1) > 1 ? ` — Page ${match.search.page}` : ""}`,
        description: d.category.slug === "seat-covers" ? seatCoverDescription(d) : `Shop ${d.category.name.toLowerCase()} for the ${name} in Nigeria. ${d.specific.length ? `${d.specific.length} vehicle-specific option${d.specific.length === 1 ? "" : "s"}${d.universal.length ? ` plus ${d.universal.length} universal-fit` : ""}` : `${d.universal.length} universal-fit options`}, real Naira prices, fitment checked before you order.`,
        path: (match.search.page ?? 1) > 1 ? `${path}?page=${match.search.page}` : path,
        type: "website",
        ...(hero ? { image: hero } : {}),
      }),
      scripts: [
        jsonLd(
          breadcrumbLd([
            { name: "Home", path: "/" },
            { name: d.category.name, path: `/${d.category.slug}` },
            { name: `${name} ${d.category.name}`, path },
          ]),
        ),
        jsonLd(faqLd(d.category.slug === "seat-covers" ? seatCoverFaqs(d) : vcFaqs(d))),
        jsonLd(itemListLd([...d.specific, ...d.universal].slice(0, 20), `${name} ${d.category.name}`)),
      ],
    };
  },
  notFoundComponent: () => (
    <div className="container-page py-16">
      <EmptyState title="No page for this car and category" description="We only build a page when we stock vehicle-specific products for that exact combination." />
    </div>
  ),
  component: VehicleCategoryPage,
});

function VehicleCategoryPage() {
  const { cat, veh } = Route.useParams();
  const { page = 1 } = Route.useSearch();
  const { data: res } = useSuspenseQuery(vcQuery(cat, veh));
  if (!res || !("data" in res)) return null;
  const d = res.data;
  const { category, vehicle: v, specific, universal, otherCategories, otherVehicles, availableYears } = d;
  const name = `${v.year ? `${v.year} ` : ""}${v.makeName} ${v.modelName}`;
  const faqs = vcFaqs(d);
  const why = whySpecific(category.slug);
  const waText = encodeURIComponent(`Hello CarAccessories.ng, I drive a ${name}. I'm looking at ${category.name.toLowerCase()} — please confirm fitment and availability.`);

  // Only years with real stock — every chip leads to a page with products.
  const years = availableYears;

  if (category.slug === "seat-covers") return <SeatCoverVehiclePage key={`${v.modelId}-${v.year}`} data={d} page={page} />;

  return (
    <div className="container-page py-8">
      <Breadcrumbs items={[{ name: category.name, to: `/${category.slug}` }, { name: `${name} ${category.name}` }]} />

      <header className="max-w-3xl">
        <div className="eyebrow mb-2">Shopping for: {name}</div>
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{name} {category.name}</h1>
        <p className="mt-3 text-muted-foreground">
          Find {category.name.toLowerCase()} suitable for the {name}. {specific.length > 0
            ? `Browse ${specific.length} vehicle-specific option${specific.length === 1 ? "" : "s"}${universal.length ? ` and ${universal.length} universal-fit product${universal.length === 1 ? "" : "s"}` : ""}`
            : `Browse ${universal.length} universal-fit product${universal.length === 1 ? "" : "s"} designed for most cars and SUVs`}, compare prices and {confirmBeforeOrdering(category.slug)}.
        </p>
        <div className="mt-5 flex flex-wrap gap-2">
          <Button asChild>
            <a href={`https://wa.me/2348167386753?text=${waText}`} onClick={() => trackWhatsAppClick({ source: "vehicle_fit_check", label: category.slug })} target="_blank" rel="noopener noreferrer">
              <MessageCircle className="size-4" /> Ask about {category.name.toLowerCase()} for my {v.makeName} {v.modelName}
            </a>
          </Button>
          <Button asChild variant="outline">
            <Link to="/assistant" search={{}}>
              <Sparkles className="size-4" /> Ask our AI
            </Link>
          </Button>
          <VehicleChip />
        </div>
        <p className="mt-4 flex items-center gap-1.5 text-xs text-muted-foreground">
          <MapPin className="size-3.5" /> Store pickup in Ikeja, Lagos · Home delivery within Lagos · Waybill outside Lagos
        </p>
      </header>

      {years.length > 0 && (
        <div className="mt-6 flex flex-wrap items-center gap-1.5">
          <span className="mr-1 text-xs font-bold uppercase tracking-wider text-muted-foreground">Year:</span>
          <Link
            to="/$cat/$veh"
            params={{ cat, veh: `${v.makeSlug}-${v.modelSlug}` }}
            className={v.year == null ? "rounded-md bg-ink px-2 py-1 text-xs font-bold text-ink-foreground" : "rounded-md border border-border px-2 py-1 text-xs font-semibold hover:border-foreground/40"}
          >
            All
          </Link>
          {years.map((y) => (
            <Link
              key={y}
              to="/$cat/$veh"
              params={{ cat, veh: `${v.makeSlug}-${v.modelSlug}-${y}` }}
              className={y === v.year ? "rounded-md bg-ink px-2 py-1 text-xs font-bold text-ink-foreground" : "rounded-md border border-border px-2 py-1 text-xs font-semibold hover:border-foreground/40"}
            >
              {y}
            </Link>
          ))}
        </div>
      )}

      {category.slug === "car-floor-mats" && <section className="mt-8"><h2 className="text-xl font-extrabold">Compare {v.modelName} floor mats</h2><p className="mt-2 text-sm text-muted-foreground">Vehicle-listed mats and universal alternatives are shown separately below. Check listed year ranges, floor shape, retention points and pedal clearance; an unspecified year range needs confirmation.</p><ProductComparison products={[...specific, ...universal]} vehicle={v} /></section>}

      {specific.length > 0 && (
        <section className="mt-10">
          <SectionHeading eyebrow="Vehicle-specific" title={`${category.name} made for the ${v.makeName} ${v.modelName}`} description="Our fitment data lists these for your vehicle." />
          <ProductGrid>
            {specific.map((p, i) => (
              <ProductCard key={p.id} product={p} fit="fits" priority={i < 1} />
            ))}
          </ProductGrid>
        </section>
      )}

      {universal.length > 0 && (
        <section className={specific.length > 0 ? "mt-14" : "mt-10"}>
          <SectionHeading eyebrow="Universal fit" title={`Universal ${category.name.toLowerCase()} for the ${v.makeName} ${v.modelName}`} description={universalFitNote(category.slug)} />
          <ProductGrid>
            {universal.map((p) => (
              <ProductCard key={p.id} product={p} fit="universal" />
            ))}
          </ProductGrid>
        </section>
      )}

      {why.length > 0 && specific.length > 0 && (
        <section className="mt-14 max-w-3xl">
          <h2 className="text-2xl font-extrabold tracking-tight">Why choose vehicle-specific {category.name.toLowerCase()}?</h2>
          <ul className="mt-4 space-y-2">
            {why.map((w) => (
              <li key={w} className="flex items-start gap-2 text-sm text-foreground/85">
                <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary" /> {w}
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="mt-14 grid gap-10 lg:grid-cols-2">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight">Frequently asked questions</h2>
          <dl className="mt-4 divide-y divide-border">
            {faqs.map((f) => (
              <div key={f.q} className="py-4">
                <dt className="font-bold">{f.q}</dt>
                <dd className="mt-1 text-sm leading-relaxed text-muted-foreground">{f.a}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="space-y-10">
          {otherCategories.length > 0 && (
            <div>
              <h2 className="text-2xl font-extrabold tracking-tight">More for your {v.makeName} {v.modelName}</h2>
              <ul className="mt-4 space-y-2">
                <li>
                  <Link to="/$slug" params={{ slug: `${v.makeSlug}-${v.modelSlug}-accessories` }} className="flex items-center justify-between rounded-xl border border-border px-4 py-3 text-sm font-semibold hover:border-primary hover:text-primary">
                    All {v.makeName} {v.modelName} accessories <ArrowRight className="size-4" />
                  </Link>
                </li>
                {otherCategories.map((c) => (
                  <li key={c.category.id}>
                    <Link to="/$cat/$veh" params={{ cat: c.path.split("/")[1]!, veh: c.path.split("/")[2]! }} className="flex items-center justify-between rounded-xl border border-border px-4 py-3 text-sm font-semibold hover:border-primary hover:text-primary">
                      {c.category.name} <span className="text-xs text-muted-foreground">{c.count}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {otherVehicles.length > 0 && (
            <div>
              <h2 className="text-2xl font-extrabold tracking-tight">{category.name} for other cars</h2>
              <ul className="mt-4 space-y-2">
                {otherVehicles.map((o) => (
                  <li key={o.path}>
                    <Link to="/$cat/$veh" params={{ cat: o.path.split("/")[1]!, veh: o.path.split("/")[2]! }} className="flex items-center justify-between rounded-xl border border-border px-4 py-3 text-sm font-semibold hover:border-primary hover:text-primary">
                      {o.label} <ArrowRight className="size-4" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </section>

      <p className="mt-10 text-xs text-muted-foreground">
        Prices from {formatNaira(Math.min(...[...specific, ...universal].map((p) => effectivePrice(p))))}. Fitment on this page comes from our compatibility database — we never claim a fit we can't back with data.
      </p>
    </div>
  );
}
