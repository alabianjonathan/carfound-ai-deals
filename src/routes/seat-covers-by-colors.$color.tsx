import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { z } from "zod";
import { Sparkles } from "lucide-react";
import { getSeatColor } from "@/lib/seat-colors.functions";
import { SEAT_COLORS } from "@/lib/seat-colors";
import { breadcrumbLd, faqLd, itemListLd, jsonLd, pageMeta, paginatedTitle } from "@/lib/seo";
import { SEAT_COLOR_GUIDES } from "@/lib/seat-color-guides";
import ogImage from "@/assets/seat-covers-by-colour-og.jpg.asset.json";
import { formatNaira } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { ProductCard, ProductGrid } from "@/components/site/ProductCard";
import { Breadcrumbs, EmptyState, Pagination, paginate, SectionHeading } from "@/components/site/Shared";

const colorQuery = (slug: string) => queryOptions({ queryKey: ["seat-color", slug], queryFn: () => getSeatColor({ data: { slug } }), staleTime: 60_000 });

export const Route = createFileRoute("/seat-covers-by-colors/$color")({
  validateSearch: z.object({ page: z.number().int().min(1).optional() }),
  loader: async ({ context, params }) => {
    const data = await context.queryClient.ensureQueryData(colorQuery(params.color));
    if (!data) throw notFound();
    return { meta: data.meta, total: data.total, minPrice: data.minPrice, maxPrice: data.maxPrice, products: data.products.slice(0, 20), image: data.products.find((p) => p.image)?.image ?? null };
  },
  head: ({ loaderData, params, match }) => {
    if (!loaderData) return { meta: [{ title: "Seat cover colour not found" }, { name: "robots", content: "noindex" }] };
    const { meta, total, minPrice, products } = loaderData;
    const path = `/seat-covers-by-colors/${params.color}`;
    const page = match.search.page ?? 1;
    return {
      ...pageMeta({
        title: paginatedTitle(meta.seoTitle.length > 60 ? meta.seoTitle : `${meta.seoTitle} | CarAccessories.ng`, page),
        description: `${meta.description} ${total} sets from ${formatNaira(minPrice)}.`.slice(0, 160),
        path: page > 1 ? `${path}?page=${page}` : path,
        image: ogImage.url,
      }),
      scripts: [
        jsonLd(breadcrumbLd([{ name: "Home", path: "/" }, { name: "Seat covers by colour", path: "/seat-covers-by-colors" }, { name: meta.label, path }])),
        jsonLd(itemListLd(products, meta.title)),
        jsonLd(faqLd(colorFaqs(meta.label, total, minPrice, loaderData.maxPrice))),
      ],
    };
  },
  notFoundComponent: () => (
    <div className="container-page py-16">
      <EmptyState title="Colour not found" description="This seat cover colour page doesn't exist." />
    </div>
  ),
  component: SeatColorPage,
});

function colorFaqs(label: string, total: number, min: number, max: number) {
  return [
    { q: `How much do ${label.toLowerCase()} car seat covers cost in Nigeria?`, a: `${total} ${label.toLowerCase()} sets are in stock, priced from ${formatNaira(min)} to ${formatNaira(max)}. Prices come from our live catalogue, never estimated.` },
    { q: "What does a standard set cover?", a: "A standard set is for a five-seater: two front seats and the three-seat rear bench — full coverage. 7-seater SUV and Jeep sets are made differently and are listed separately." },
    { q: "Is installation included?", a: "Fitting can be done at our Ikeja shop at 98 Awolowo Way. Message us on WhatsApp to book a time or to confirm the set for your exact car." },
  ];
}

function SeatColorPage() {
  const { color } = Route.useParams();
  const { page = 1 } = Route.useSearch();
  const { data } = useSuspenseQuery(colorQuery(color));
  if (!data) return null;
  const { meta, products, total, minPrice, maxPrice } = data;
  const paged = paginate(products, page);
  const faqs = colorFaqs(meta.label, total, minPrice, maxPrice);
  const others = SEAT_COLORS.filter((c) => c.slug !== meta.slug);

  return (
    <div className="container-page py-8">
      <Breadcrumbs items={[{ name: "Seat covers by colour", to: "/seat-covers-by-colors" }, { name: meta.label }]} />
      <header className="grid gap-6 lg:grid-cols-[1.4fr_1fr] lg:items-start">
        <div>
          <div className="eyebrow mb-2 flex items-center gap-2">
            <span className="flex items-center gap-1">
              {meta.swatch.map((c) => (
                <span key={c} className="size-3 rounded-full border border-border" style={{ background: c }} aria-hidden="true" />
              ))}
            </span>
            Seat covers by colour
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl">{paginatedTitle(meta.title, page)}</h1>
          <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-foreground/85">{meta.intro}</p>
          <div className="mt-5 flex flex-wrap gap-2">
            <Button asChild>
              <Link to="/assistant" search={{}}>
                <Sparkles className="size-4" /> Match this to my car
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link to="/seat-covers-by-colors">All colours</Link>
            </Button>
          </div>
        </div>
        <aside className="surface-card p-4">
          <div className="text-xs font-bold uppercase tracking-wider text-muted-foreground">At a glance</div>
          <dl className="mt-2 grid grid-cols-2 gap-3 text-sm">
            <div><dt className="text-muted-foreground">Sets</dt><dd className="text-lg font-extrabold">{total}</dd></div>
            <div><dt className="text-muted-foreground">Price range</dt><dd className="font-bold">{formatNaira(minPrice)} – {formatNaira(maxPrice)}</dd></div>
          </dl>
        </aside>
      </header>

      <section className="mt-10">
        <SectionHeading title={`${meta.label} seat covers`} description="Full-coverage leather sets, cheapest first." />
        {products.length === 0 ? (
          <EmptyState title="Nothing in this colour yet" description="Try another colour or browse all seat covers." />
        ) : (
          <>
            <ProductGrid>
              {paged.items.map((p, i) => (
                <ProductCard key={p.id} product={p} priority={i < 1} />
              ))}
            </ProductGrid>
            <Pagination page={paged.page} pages={paged.pages} />
          </>
        )}
      </section>

      {SEAT_COLOR_GUIDES[meta.slug] && (
        <section className="mt-16 max-w-3xl">
          <SectionHeading title={`${meta.label} seat covers: buying guide`} />
          <dl className="space-y-4 text-sm leading-relaxed">
            <div><dt className="font-bold">Heat in Nigerian weather</dt><dd className="mt-1 text-muted-foreground">{SEAT_COLOR_GUIDES[meta.slug]!.heat}</dd></div>
            <div><dt className="font-bold">Cleaning</dt><dd className="mt-1 text-muted-foreground">{SEAT_COLOR_GUIDES[meta.slug]!.cleaning}</dd></div>
            <div><dt className="font-bold">Which interiors it suits</dt><dd className="mt-1 text-muted-foreground">{SEAT_COLOR_GUIDES[meta.slug]!.suits}</dd></div>
          </dl>
          {data.installations.length > 0 && <><h3 className="mt-6 font-bold">Real {meta.label.toLowerCase()} installations</h3><ul className="mt-3 grid grid-cols-3 gap-2">{data.installations.map((i) => <li key={i.id}><img src={i.cover} alt={i.alt} width={240} height={240} loading="lazy" className="aspect-square w-full rounded-lg object-cover" /><span className="mt-1 block truncate text-xs">{i.title}</span></li>)}</ul><Link to="/installations" className="mt-2 inline-block text-sm font-semibold text-primary">See all installations</Link></>}
        </section>
      )}

      <section className="mt-16 max-w-3xl">
        <SectionHeading title={`Choosing a ${meta.label.toLowerCase()} seat cover set`} />
        <div className="space-y-3 text-sm leading-relaxed text-muted-foreground">
          <p>Start with your seating layout. Most sets on this page are made for five-seater cars, covering the two front seats and the rear bench. If you drive a seven-seater SUV or a minivan, check the product details for third-row coverage before ordering, and send your make, model and year on WhatsApp if you are unsure.</p>
          <p>Next, look at your headrests, armrests and rear seat split. Some cars have fixed headrests or a fold-down armrest that need openings in the cover. Each product page lists the fit type and any fitment notes we have recorded, so read them before you buy.</p>
          <p>Finally, think about how the car is used. A family car or a ride-hailing car gets more spills and wear, so a colour that hides marks and a material that wipes clean will save time. You can see and feel the sets at our Ikeja store before paying.</p>
        </div>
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
        <SectionHeading eyebrow="Other colours" title="Browse another interior colour" />
        <div className="flex flex-wrap gap-2">
          {others.map((c) => (
            <Link key={c.slug} to="/seat-covers-by-colors/$color" params={{ color: c.slug }} className="inline-flex items-center gap-2 rounded-full border border-border px-3 py-1.5 text-sm font-semibold hover:border-primary hover:text-primary">
              <span className="flex items-center gap-1">
                {c.swatch.map((s) => (
                  <span key={s} className="size-2.5 rounded-full border border-border" style={{ background: s }} aria-hidden="true" />
                ))}
              </span>
              {c.label}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
