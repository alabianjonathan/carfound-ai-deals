import { createFileRoute, Link, notFound, redirect } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Check } from "lucide-react";
import { absUrl, breadcrumbLd, faqLd, jsonLd, pageMeta, SITE_NAME } from "@/lib/seo";
import { Breadcrumbs, EmptyState, SectionHeading } from "@/components/site/Shared";
import { BrandMark, SizeChips, TyreFinder, TyreList } from "@/components/site/Tyres";
import { baseTyreSlug, cheapest, groupModels, quoteHref, resolveTyreSlug, TIER_LABEL, tyreUrlSlug } from "@/lib/tyres";
import { formatNaira } from "@/lib/format";
import { tyreQuery } from "./car-tyres.index";

export const Route = createFileRoute("/car-tyres/$slug/")({
  loader: async ({ context, params }) => {
    const snap = await context.queryClient.ensureQueryData(tyreQuery);
    const resolved = resolveTyreSlug(snap, params.slug);
    if (!resolved) throw notFound();
    const canonical = tyreUrlSlug(baseTyreSlug(params.slug));
    if (params.slug !== canonical) throw redirect({ to: "/car-tyres/$slug", params: { slug: canonical }, statusCode: 301 });
    const min = cheapest(
      resolved.kind === "size" ? snap.listings.filter((t) => t.sizeSlug === resolved.size.slug) : resolved.kind === "brand" ? snap.listings.filter((t) => t.brandSlug === resolved.brand.slug) : [],
    );
    return { resolved, from: min?.priceFrom ?? null };
  },
  head: ({ loaderData, params }) => {
    if (!loaderData) return { meta: [{ title: "Page not found" }, { name: "robots", content: "noindex" }] };
    const path = `/car-tyres/${params.slug}`;
    const r = loaderData.resolved;
    const from = loaderData.from ? ` Prices from ${formatNaira(loaderData.from)} per tyre.` : "";
    const t =
      r.kind === "size"
        ? {
            title: `${r.size.size} Tyres Price in Nigeria | ${SITE_NAME}`,
            description: `${r.size.size} tyres in Nigeria — compare premium, mid-range, budget and tokunbo options with current market prices, warranty and nationwide delivery.${from}`,
          }
        : r.kind === "brand"
          ? {
              title: `${r.brand.name} Tyres in Nigeria | Prices, Sizes & Reviews | ${SITE_NAME}`,
              description: `${r.brand.name} tyres in Nigeria across every popular size.${from} About the brand, what it's good at, which cars it fits, and today's price on WhatsApp.`,
            }
          : {
              title: `${r.make.name} Tyres in Nigeria | Sizes & Prices | ${SITE_NAME}`,
              description: `Tyres for ${r.make.name} cars in Nigeria. Find the correct size for your model and year, compare brands and get today's price on WhatsApp.`,
            };
    const scripts = [
      jsonLd(breadcrumbLd([{ name: "Home", path: "/" }, { name: "Car tyres", path: "/car-tyres" }, { name: t.title.split(" | ")[0] ?? params.slug, path }])),
      jsonLd(
        faqLd([
          r.kind === "size"
            ? { q: `How much is a ${r.size.size} tyre in Nigeria?`, a: `${r.size.size} tyres range from budget new tyres through mid-range brands to premium Michelin, Bridgestone and Dunlop. Tokunbo options are cheaper. Prices move with the exchange rate — confirm the day's price on WhatsApp.` }
            : r.kind === "brand"
              ? { q: `How much are ${r.brand.name} tyres in Nigeria?`, a: `${r.brand.name} tyre prices depend on the rim size — larger rims cost more.${from} Send us your size on WhatsApp for today's confirmed price and stock.` }
              : { q: `Which tyre size fits my ${r.make.name}?`, a: `Tyre size depends on the exact model and year. Pick your ${r.make.name} model on this page to see the sizes that fit, or read the code on your current tyre sidewall.` },
          r.kind === "brand"
            ? { q: `Are ${r.brand.name} tyres good for Nigerian roads?`, a: r.brand.about ?? `${r.brand.name} tyres are stocked in the sizes Nigerian drivers use most.` }
            : { q: "Do you deliver tyres outside Lagos?", a: "Yes. We deliver nationwide. Lagos deliveries are usually same-day or next-day; other states typically take 2–4 working days." },
        ]),
      ),
    ];
    if (r.kind === "brand") {
      scripts.push(
        jsonLd({
          "@context": "https://schema.org",
          "@type": "Brand",
          name: r.brand.name,
          description: r.brand.about ?? r.brand.blurb ?? undefined,
          url: absUrl(path),
        }),
      );
    }
    return { ...pageMeta({ ...t, path }), scripts };
  },
  notFoundComponent: () => (
    <div className="container-page py-16">
      <EmptyState title="Tyre page not found" description="We don't have a tyre page at this address. Try the tyre finder on /car-tyres." />
    </div>
  ),
  component: TyreSlugPage,
});

function TyreSlugPage() {
  const { slug } = Route.useParams();
  const { data: snap } = useSuspenseQuery(tyreQuery);
  const r = resolveTyreSlug(snap, slug);
  if (!r) return null;

  if (r.kind === "make") {
    const models = groupModels(snap.fitments).filter((m) => m.makeSlug === r.make.slug);
    return (
      <div className="container-page py-8">
        <Breadcrumbs items={[{ name: "Car tyres", to: "/car-tyres" }, { name: `${r.make.name} tyres` }]} />
        <SectionHeading as="h1" title={`${r.make.name} tyres in Nigeria`} description={`Pick your ${r.make.name} model to see the exact tyre sizes that fit, plus prices for premium, mid-range, budget and tokunbo options.`} />
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {models.map((m) => (
            <Link key={m.modelSlug} to="/car-tyres/$slug/$model" params={{ slug: tyreUrlSlug(m.makeSlug), model: m.modelSlug }} className="rounded-2xl border border-border bg-card p-4 hover:border-foreground/30">
              <div className="text-sm font-extrabold tracking-tight">
                {m.makeName} {m.modelName}
              </div>
              <div className="mt-1 text-xs text-muted-foreground">
                {m.yearStart}–{m.yearEnd} · {m.sizes.map((s) => s.size).join(" · ")}
              </div>
            </Link>
          ))}
        </div>
        <div className="mt-10">
          <TyreFinder snap={snap} />
        </div>
      </div>
    );
  }

  const items = r.kind === "size" ? snap.listings.filter((t) => t.sizeSlug === r.size.slug) : snap.listings.filter((t) => t.brandSlug === r.brand.slug);
  const min = cheapest(items);
  const fitModels = r.kind === "size" ? groupModels(snap.fitments).filter((m) => m.sizes.some((s) => s.slug === r.size.slug)) : [];
  const brandSizes = r.kind === "brand" ? snap.sizes.filter((s) => items.some((t) => t.sizeSlug === s.slug)) : [];

  if (r.kind === "brand") {
    const b = r.brand;
    return (
      <div className="container-page py-8">
        <Breadcrumbs items={[{ name: "Car tyres", to: "/car-tyres" }, { name: `${b.name} tyres` }]} />

        <header className="overflow-hidden rounded-3xl border border-border bg-card">
          <div className="h-2 w-full" style={{ background: b.color ?? "#111827" }} />
          <div className="flex flex-col gap-5 p-6 sm:flex-row sm:items-center sm:p-8">
            <BrandMark brand={b} size="lg" />
            <div>
              <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{b.name} tyres in Nigeria</h1>
              <p className="mt-2 max-w-2xl text-sm text-muted-foreground">{b.blurb}</p>
              <div className="mt-3 flex flex-wrap items-center gap-2 text-xs font-semibold text-muted-foreground">
                <span className="rounded-full border border-border px-2.5 py-1 uppercase tracking-wide">{TIER_LABEL[b.tier]}</span>
                {b.founded ? <span className="rounded-full border border-border px-2.5 py-1">{b.founded}</span> : null}
                {b.origin ? <span className="rounded-full border border-border px-2.5 py-1">{b.origin}</span> : null}
                {min ? <span className="rounded-full border border-border px-2.5 py-1">from {formatNaira(min.priceFrom)} per tyre</span> : null}
              </div>
            </div>
          </div>
        </header>

        {b.about ? (
          <section className="mt-8 grid gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <h2 className="mb-2 text-lg font-extrabold tracking-tight">About {b.name}</h2>
              <p className="text-sm leading-relaxed text-muted-foreground">{b.about}</p>
            </div>
            {b.strengths.length > 0 ? (
              <div className="rounded-2xl border border-border bg-card p-5">
                <h2 className="text-sm font-extrabold uppercase tracking-wider text-muted-foreground">What {b.name} is good at</h2>
                <ul className="mt-3 space-y-2 text-sm">
                  {b.strengths.map((s) => (
                    <li key={s} className="flex gap-2">
                      <Check className="mt-0.5 size-4 shrink-0 text-primary" />
                      <span>{s}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </section>
        ) : null}

        <section className="mt-10">
          <h2 className="mb-3 text-lg font-extrabold tracking-tight">{b.name} tyres and prices</h2>
          {items.length === 0 ? <EmptyState title="Nothing listed yet" description="Message us on WhatsApp and we'll source it for you." /> : <TyreList items={items} />}
        </section>

        {brandSizes.length > 0 ? (
          <section className="mt-10">
            <h2 className="mb-3 text-lg font-extrabold tracking-tight">{b.name} sizes we supply</h2>
            <SizeChips sizes={brandSizes.map((s) => ({ size: s.size, slug: s.slug }))} />
          </section>
        ) : null}

        <section className="mt-10 rounded-3xl border border-border bg-card p-6">
          <h2 className="text-lg font-extrabold tracking-tight">Can't find your {b.name} size?</h2>
          <p className="mt-1 text-sm text-muted-foreground">Send us the code on your tyre sidewall and we'll tell you what we have, what it costs today and how soon we can deliver.</p>
          <a
            href={quoteHref(`Hello CarAccessories.ng, I'm looking for ${b.name} tyres. My size is `)}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex h-12 items-center justify-center rounded-xl bg-primary px-5 text-sm font-bold text-primary-foreground hover:bg-primary/90"
          >
            Ask about {b.name} tyres
          </a>
        </section>

        <div className="mt-10">
          <TyreFinder snap={snap} />
        </div>
      </div>
    );
  }

  return (
    <div className="container-page py-8">
      <Breadcrumbs items={[{ name: "Car tyres", to: "/car-tyres" }, { name: `${r.size.size} tyres` }]} />
      <SectionHeading
        as="h1"
        title={`${r.size.size} tyres in Nigeria`}
        description={`Every ${r.size.size} option we can supply — ${r.size.width}mm wide, ${r.size.aspect}% sidewall, ${r.size.rim}-inch rim.${min ? ` Prices from ${formatNaira(min.priceFrom)} per tyre.` : ""}`}
      />
      {items.length === 0 ? <EmptyState title="Nothing listed yet" description="Message us on WhatsApp and we'll source it for you." /> : <TyreList items={items} />}

      {fitModels.length > 0 ? (
        <section className="mt-10">
          <h2 className="mb-3 text-lg font-extrabold tracking-tight">Cars that use {r.size.size}</h2>
          <div className="flex flex-wrap gap-2">
            {fitModels.map((m) => (
              <Link key={`${m.makeSlug}-${m.modelSlug}`} to="/car-tyres/$slug/$model" params={{ slug: tyreUrlSlug(m.makeSlug), model: m.modelSlug }} className="rounded-full border border-border px-3.5 py-1.5 text-xs font-bold hover:bg-muted">
                {m.makeName} {m.modelName}
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      <div className="mt-10">
        <TyreFinder snap={snap} />
      </div>
    </div>
  );
}
