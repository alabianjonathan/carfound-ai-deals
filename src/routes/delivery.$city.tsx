import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { MessageCircle, PackageCheck, ShoppingBag, Sparkles, Truck } from "lucide-react";
import { getCity } from "@/lib/cities.functions";
import { CITIES, type CityMeta } from "@/lib/cities";
import { SEAT_COLORS } from "@/lib/seat-colors";
import { breadcrumbLd, faqLd, itemListLd, jsonLd, pageMeta } from "@/lib/seo";
import { formatNaira } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { ProductCard, ProductGrid } from "@/components/site/ProductCard";
import { Breadcrumbs, EmptyState, SectionHeading } from "@/components/site/Shared";

const WHATSAPP = "https://wa.me/2348167386753";

const cityQuery = (slug: string) => queryOptions({ queryKey: ["city", slug], queryFn: () => getCity({ data: { slug } }), staleTime: 60_000 });

export const Route = createFileRoute("/delivery/$city")({
  loader: async ({ context, params }) => {
    const data = await context.queryClient.ensureQueryData(cityQuery(params.city));
    if (!data) throw notFound();
    return { meta: data.meta, total: data.total, minPrice: data.minPrice, products: data.products };
  },
  head: ({ loaderData, params }) => {
    if (!loaderData) return { meta: [{ title: "City not found" }, { name: "robots", content: "noindex" }] };
    const { meta, total, minPrice, products } = loaderData;
    const path = `/delivery/${params.city}`;
    return {
      ...pageMeta({ title: meta.seoTitle, description: meta.description, path }),
      scripts: [
        jsonLd(breadcrumbLd([{ name: "Home", path: "/" }, { name: "Delivery locations", path: "/delivery" }, { name: meta.name, path }])),
        jsonLd(itemListLd(products, `Car accessories delivered to ${meta.name}`)),
        jsonLd(faqLd(cityFaqs(meta, total, minPrice))),
      ],
    };
  },
  notFoundComponent: () => (
    <div className="container-page py-16">
      <EmptyState title="City not found" description="We don't have a delivery page for this city yet." />
    </div>
  ),
  component: CityPage,
});

function cityFaqs(meta: CityMeta, total: number, minPrice: number) {
  return [
    {
      q: `Do you deliver car accessories to ${meta.name}?`,
      a: `Yes. CarAccessories.ng is an online car accessories store delivering to customers across ${meta.name} and ${meta.state}. ${meta.eta}, by ${meta.dispatch.toLowerCase()}. We cover areas such as ${meta.areas.slice(0, 5).join(", ")} and the rest of the city.`,
    },
    ...meta.extraFaqs,
    {
      q: `How long does delivery to ${meta.name} take?`,
      a: `${meta.eta}. ${meta.howWeDeliver}`,
    },
    {
      q: `How much does delivery to ${meta.name} cost?`,
      a: `The fee depends on the size and weight of the order and your exact address in ${meta.name} — ${meta.dispatch.toLowerCase()} sets the base rate. We quote it on WhatsApp before you pay, never after delivery.`,
    },
    {
      q: `How do I know an accessory fits my car in ${meta.name}?`,
      a: `Universal items such as air fresheners, phone holders and safety kits fit almost any car. For vehicle-specific items like seat covers and floor mats, tell us your make, model and year — or use the AI shopper — and we only confirm fitment our compatibility data supports.`,
    },
    {
      q: `Can I return an item delivered in ${meta.name}?`,
      a: `Yes. Unused items in original packaging can be returned within 3 days of delivery. Wrong or damaged items are replaced at our cost, including the return courier.`,
    },
    {
      q: `What can I buy for delivery to ${meta.name}?`,
      a: `${total} products are currently available, starting from ${formatNaira(minPrice)} — seat covers, floor mats, car electronics, phone holders, air fresheners, organisers and FRSC safety items.`,
    },
  ];
}

function CityPage() {
  const { city } = Route.useParams();
  const { data } = useSuspenseQuery(cityQuery(city));
  if (!data) return null;
  const { meta, products, seatCovers, categories, total, minPrice } = data;
  const faqs = cityFaqs(meta, total, minPrice);
  const others = CITIES.filter((c) => c.slug !== meta.slug);

  return (
    <div className="container-page py-8">
      <Breadcrumbs items={[{ name: "Delivery locations", to: "/delivery" }, { name: meta.name }]} />
      <header className="grid gap-6 lg:grid-cols-[1.4fr_1fr] lg:items-start">
        <div>
          <div className="eyebrow mb-2">Delivering to {meta.state}</div>
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl">Car Accessories in {meta.name}</h1>
          <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-foreground/85">{meta.intro}</p>
          {!meta.hasShop && (
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">
              {meta.name} is a delivery location, not a branch. CarAccessories.ng is an online car accessories store delivering to customers across{" "}
              {meta.name} and {meta.state}; our only walk-in shop is in Ikeja, Lagos.
            </p>
          )}
          <div className="mt-5 flex flex-wrap gap-2">
            <Button asChild>
              <Link to="/shop" search={{}}>
                <ShoppingBag className="size-4" /> Shop now
              </Link>
            </Button>
            <Button asChild variant="outline">
              <a href={WHATSAPP} target="_blank" rel="noopener noreferrer">
                <MessageCircle className="size-4" /> Ask on WhatsApp
              </a>
            </Button>
            <Button asChild variant="ghost">
              <Link to="/assistant" search={{}}>
                <Sparkles className="size-4" /> Find what fits my car
              </Link>
            </Button>
          </div>
        </div>
        <aside className="surface-card p-4">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">
            <Truck className="size-4 text-primary" /> Delivery to {meta.name}
          </div>
          <dl className="mt-3 space-y-3 text-sm">
            <div>
              <dt className="text-muted-foreground">Estimated time</dt>
              <dd className="font-bold">{meta.eta}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">How it travels</dt>
              <dd className="font-bold">{meta.dispatch}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Products available</dt>
              <dd className="font-bold">{total} items from {formatNaira(minPrice)}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Payment</dt>
              <dd className="font-bold">Confirmed on WhatsApp before dispatch</dd>
            </div>
          </dl>
          <Link to="/shipping" className="mt-4 inline-block text-sm font-semibold text-primary hover:underline">
            Full delivery information
          </Link>
        </aside>
      </header>

      <section className="mt-12 surface-card p-6">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-primary">
          <PackageCheck className="size-4" /> How we deliver to {meta.name}
        </div>
        <p className="mt-3 max-w-3xl text-[15px] leading-relaxed text-foreground/85">{meta.howWeDeliver}</p>
      </section>

      <section className="mt-14">
        <SectionHeading
          title={`Popular accessories in ${meta.name}`}
          description="Live catalogue prices in Naira. Everything here is in stock and ready to dispatch."
        />
        {products.length === 0 ? (
          <EmptyState title="Nothing to show yet" description="Browse the full shop instead." />
        ) : (
          <ProductGrid>
            {products.map((p, i) => (
              <ProductCard key={p.id} product={p} priority={i < 1} />
            ))}
          </ProductGrid>
        )}
        <div className="mt-6">
          <Button asChild variant="outline">
            <Link to="/shop" search={{}}>See all {total} products</Link>
          </Button>
        </div>
      </section>

      {seatCovers.length > 0 && (
        <section className="mt-16">
          <SectionHeading title={`Car seat covers delivered to ${meta.name}`} description={meta.seatCoverNote} />
          <ProductGrid>
            {seatCovers.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </ProductGrid>
          <div className="mt-6">
            <Button asChild variant="outline">
              <Link to="/seat-covers-by-colors">Browse seat covers by colour</Link>
            </Button>
          </div>
        </section>
      )}

      <section className="mt-16">
        <SectionHeading title={`Shop by category in ${meta.name}`} description="Every category below delivers to your address." />
        <div className="flex flex-wrap gap-2">
          {categories.map((c) => (
            <Link key={c.category.id} to="/$slug" params={{ slug: c.category.slug }} className="rounded-full bg-secondary px-3 py-1.5 text-sm font-semibold hover:bg-primary-soft hover:text-primary">
              {c.category.name} · {c.count}
            </Link>
          ))}
        </div>
      </section>

      <section className="mt-16">
        <SectionHeading title="Car seat covers by colour" description="Pick the interior colour first, then we confirm the set for your car." />
        <div className="flex flex-wrap gap-2">
          {SEAT_COLORS.map((c) => (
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

      <section className="mt-16 grid gap-6 lg:grid-cols-2">
        <div className="surface-card p-6">
          <h2 className="text-xl font-extrabold tracking-tight">Areas we deliver to in {meta.name}</h2>
          <p className="mt-2 text-sm text-muted-foreground">Riders and couriers reach every part of the city. Commonly requested areas include:</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {meta.areas.map((a) => (
              <span key={a} className="rounded-full bg-secondary px-3 py-1 text-sm font-medium">{a}</span>
            ))}
          </div>
        </div>
        <div className="surface-card p-6">
          <h2 className="text-xl font-extrabold tracking-tight">Will it fit your car?</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Air fresheners, phone holders, chargers, organisers and safety kits are universal — they fit almost any car. Seat covers, floor mats and key covers depend on your make, model and year, so send those details on WhatsApp or use the AI shopper. We only confirm fitment that our compatibility data supports.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button asChild size="sm">
              <Link to="/assistant" search={{}}>Check fitment</Link>
            </Button>
            <Button asChild size="sm" variant="outline">
              <Link to="/vehicles">Browse by vehicle</Link>
            </Button>
          </div>
        </div>
      </section>

      <section className="mt-16 max-w-3xl">
        <SectionHeading title={`Ordering and delivery in ${meta.name} — FAQs`} />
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
        <SectionHeading eyebrow="Other cities" title="We also deliver to" />
        <div className="flex flex-wrap gap-2">
          {others.map((c) => (
            <Link key={c.slug} to="/delivery/$city" params={{ city: c.slug }} className="rounded-full border border-border px-3 py-1.5 text-sm font-semibold hover:border-primary hover:text-primary">
              Car accessories in {c.name}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
