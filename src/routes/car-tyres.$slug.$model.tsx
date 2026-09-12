import { createFileRoute, Link, notFound, redirect } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { z } from "zod";
import { Check, ShieldCheck, Truck, Wrench } from "lucide-react";
import { absUrl, breadcrumbLd, faqLd, jsonLd, pageMeta, SITE_NAME } from "@/lib/seo";
import { Breadcrumbs, EmptyState, SectionHeading } from "@/components/site/Shared";
import { BrandMark, TyreFinder, TyreList } from "@/components/site/Tyres";
import { baseTyreSlug, cheapest, findListing, groupModels, priceRange, sizesForModel, TIER_LABEL, tyreName, tyreQuoteHref, tyreUrlSlug } from "@/lib/tyres";
import type { TyreListing } from "@/lib/tyres.functions";
import { formatNaira } from "@/lib/format";
import { tyreQuery } from "./car-tyres.index";

/**
 * Two page types share /car-tyres/{a}/{b}:
 *  - {make}/{model}  → tyre sizes and prices for a car
 *  - {brand}/{size}  → a single tyre's own product page
 */
export const Route = createFileRoute("/car-tyres/$slug/$model")({
  validateSearch: z.object({ year: z.coerce.number().int().min(1990).max(2030).optional() }),
  loader: async ({ context, params }) => {
    const snap = await context.queryClient.ensureQueryData(tyreQuery);
    const base = baseTyreSlug(params.slug);
    const canonical = tyreUrlSlug(base);
    if (params.slug !== canonical) throw redirect({ to: "/car-tyres/$slug/$model", params: { slug: canonical, model: params.model }, statusCode: 301 });
    const listing = findListing(snap, params.slug, params.model);
    if (listing) {
      const brand = snap.brands.find((b) => b.slug === base)!;
      const fits = groupModels(snap.fitments)
        .filter((m) => m.sizes.some((s) => s.slug === listing.sizeSlug))
        .map((m) => `${m.makeName} ${m.modelName}`);
      return { kind: "tyre" as const, listing, brandName: brand.name, fits };
    }
    const model = groupModels(snap.fitments).find((m) => m.makeSlug === base && m.modelSlug === params.model);
    if (!model) throw notFound();
    return { kind: "model" as const, model };
  },
  head: ({ loaderData, params }) => {
    if (!loaderData) return { meta: [{ title: "Page not found" }, { name: "robots", content: "noindex" }] };
    const path = `/car-tyres/${params.slug}/${params.model}`;

    if (loaderData.kind === "tyre") {
      const t = loaderData.listing;
      const name = tyreName(t);
      const fitsText = loaderData.fits.length ? ` Fits ${loaderData.fits.slice(0, 6).join(", ")}.` : "";
      return {
        ...pageMeta({
          title: `${name} Price in Nigeria | ${SITE_NAME}`,
          description: `${name} — ${priceRange(t)} per tyre in Nigeria.${fitsText} Confirm today's price on WhatsApp. Fitting in Lagos, nationwide delivery.`,
          path,
          type: "product",
          ...(t.image ? { image: t.image } : {}),
        }),
        scripts: [
          jsonLd(
            breadcrumbLd([
              { name: "Home", path: "/" },
              { name: "Car tyres", path: "/car-tyres" },
              { name: `${t.brandName} tyres`, path: `/car-tyres/${tyreUrlSlug(t.brandSlug)}` },
              { name, path },
            ]),
          ),
          jsonLd({
            "@context": "https://schema.org",
            "@type": "Product",
            name,
            description: t.description ?? `${name} for sale in Nigeria.`,
            ...(t.image ? { image: [absUrl(t.image)] } : {}),
            brand: { "@type": "Brand", name: t.brandName },
            category: "Car tyres",
            sku: t.slug,
            mpn: t.slug,
            itemCondition: t.tier === "tokunbo" ? "https://schema.org/UsedCondition" : "https://schema.org/NewCondition",
            offers: {
              "@type": "AggregateOffer",
              priceCurrency: "NGN",
              lowPrice: t.priceFrom,
              highPrice: t.priceTo ?? t.priceFrom,
              offerCount: 1,
              availability: "https://schema.org/InStock",
              url: absUrl(path),
              seller: { "@type": "Organization", name: SITE_NAME },
            },
          }),
          jsonLd(
            faqLd([
              { q: `How much is a ${t.brandName} ${t.size} tyre in Nigeria?`, a: `A ${t.brandName} ${t.size} tyre costs about ${priceRange(t)} per tyre. Tyre prices move with the exchange rate, so send us your size on WhatsApp for today's confirmed price and stock.` },
              { q: `Which cars use ${t.size} tyres?`, a: loaderData.fits.length ? `${t.size} is a common fitment on the ${loaderData.fits.join(", ")}. Always confirm against the size printed on your current tyre sidewall.` : `Check the code printed on your current tyre sidewall, or use our tyre finder to match your make, model and year.` },
            ]),
          ),
        ],
      };
    }

    const m = loaderData.model;
    const name = `${m.makeName} ${m.modelName}`;
    const sizes = m.sizes.map((s) => s.size).join(", ");
    return {
      ...pageMeta({
        title: `${name} Tyres in Nigeria | Correct Size & Price | ${SITE_NAME}`,
        description: `Tyres that fit the ${name} (${m.yearStart}–${m.yearEnd}). Correct sizes: ${sizes}. Compare premium, mid-range, budget and tokunbo prices with nationwide delivery.`,
        path,
      }),
      scripts: [
        jsonLd(breadcrumbLd([{ name: "Home", path: "/" }, { name: "Car tyres", path: "/car-tyres" }, { name: `${m.makeName} tyres`, path: `/car-tyres/${params.slug}` }, { name: `${name} tyres`, path }])),
        jsonLd(faqLd([{ q: `What tyre size does a ${name} use?`, a: `The ${name} (${m.yearStart}–${m.yearEnd}) commonly uses ${sizes}. Trim level and rim size change it, so confirm against the code printed on your current tyre sidewall.` }])),
      ],
    };
  },
  notFoundComponent: () => (
    <div className="container-page py-16">
      <EmptyState title="Page not found" description="We don't have that tyre page — message us and we'll check the size for you." />
    </div>
  ),
  component: TyreSubPage,
});

function TyreSubPage() {
  const { slug, model } = Route.useParams();
  const { data: snap } = useSuspenseQuery(tyreQuery);
  const listing = findListing(snap, slug, model);
  if (listing) return <TyreDetail t={listing} />;
  return <ModelTyres />;
}

function TyreDetail({ t }: { t: TyreListing }) {
  const { data: snap } = useSuspenseQuery(tyreQuery);
  const brand = snap.brands.find((b) => b.slug === t.brandSlug);
  const name = tyreName(t);
  const fitModels = groupModels(snap.fitments).filter((m) => m.sizes.some((s) => s.slug === t.sizeSlug));
  const sameSize = snap.listings.filter((x) => x.sizeSlug === t.sizeSlug && x.id !== t.id);

  return (
    <div className="container-page py-8">
      <Breadcrumbs items={[{ name: "Car tyres", to: "/car-tyres" }, { name: `${t.brandName} tyres`, to: `/car-tyres/${tyreUrlSlug(t.brandSlug)}` }, { name: `${t.size}` }]} />
      <div className="grid gap-8 lg:grid-cols-2">
        <div className="overflow-hidden rounded-3xl border border-border bg-muted/40">
          {t.image ? <img src={t.image} alt={`${name} for sale in Nigeria`} width={1024} height={1024} className="aspect-square w-full object-contain" /> : null}
        </div>
        <div>
          <div className="flex items-center gap-3">
            {brand ? <BrandMark brand={brand} /> : null}
            <div>
              <Link to="/car-tyres/$slug" params={{ slug: tyreUrlSlug(t.brandSlug) }} className="text-xs font-bold uppercase tracking-wider text-muted-foreground hover:text-primary">
                {t.brandName}
              </Link>
              <span className="ml-2 rounded-full border border-border px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-muted-foreground">{TIER_LABEL[t.tier]}</span>
            </div>
          </div>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">{name}</h1>
          <div className="mt-3 text-2xl font-extrabold">{priceRange(t)}</div>
          <p className="text-xs font-medium text-muted-foreground">Indicative market price per tyre. Tyre prices move with the exchange rate — confirm today's price before you pay.</p>

          <a
            href={tyreQuoteHref(t)}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 inline-flex h-12 w-full items-center justify-center rounded-xl bg-primary px-5 text-sm font-bold text-primary-foreground transition-colors hover:bg-primary/90 sm:w-auto sm:min-w-64"
          >
            Get today's price on WhatsApp
          </a>

          <dl className="mt-6 grid grid-cols-2 gap-3 text-sm">
            <div className="rounded-xl border border-border p-3">
              <dt className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Size</dt>
              <dd className="font-bold">{t.size}</dd>
            </div>
            <div className="rounded-xl border border-border p-3">
              <dt className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Rim</dt>
              <dd className="font-bold">{t.rim} inch</dd>
            </div>
            <div className="rounded-xl border border-border p-3">
              <dt className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Width / profile</dt>
              <dd className="font-bold">
                {t.width}mm / {t.aspect}%
              </dd>
            </div>
            <div className="rounded-xl border border-border p-3">
              <dt className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Condition</dt>
              <dd className="font-bold">{t.tier === "tokunbo" ? "Tokunbo (fairly used)" : "Brand new"}</dd>
            </div>
          </dl>

          <ul className="mt-4 space-y-1.5 text-sm">
            {t.features.map((f) => (
              <li key={f} className="flex gap-2">
                <Check className="mt-0.5 size-4 shrink-0 text-primary" />
                <span>{f}</span>
              </li>
            ))}
          </ul>

          <div className="mt-5 flex flex-wrap gap-4 text-xs font-semibold text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <Wrench className="size-3.5" /> Fitting &amp; balancing in Lagos
            </span>
            <span className="flex items-center gap-1.5">
              <Truck className="size-3.5" /> Nationwide delivery
            </span>
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="size-3.5" /> Checked before dispatch
            </span>
          </div>
        </div>
      </div>

      {t.description ? (
        <section className="mt-10 max-w-3xl">
          <h2 className="mb-2 text-lg font-extrabold tracking-tight">About this tyre</h2>
          <p className="text-sm leading-relaxed text-muted-foreground">{t.description}</p>
        </section>
      ) : null}

      {fitModels.length > 0 ? (
        <section className="mt-10">
          <h2 className="mb-3 text-lg font-extrabold tracking-tight">Cars that use {t.size}</h2>
          <div className="flex flex-wrap gap-2">
            {fitModels.map((m) => (
              <Link key={`${m.makeSlug}-${m.modelSlug}`} to="/car-tyres/$slug/$model" params={{ slug: tyreUrlSlug(m.makeSlug), model: m.modelSlug }} className="rounded-full border border-border px-3.5 py-1.5 text-xs font-bold hover:bg-muted">
                {m.makeName} {m.modelName}
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      {sameSize.length > 0 ? (
        <section className="mt-10">
          <h2 className="mb-3 text-lg font-extrabold tracking-tight">Other {t.size} tyres</h2>
          <TyreList items={sameSize.slice(0, 6)} />
        </section>
      ) : null}

      <div className="mt-10">
        <TyreFinder snap={snap} />
      </div>
    </div>
  );
}

function ModelTyres() {
  const { slug: slugParam, model: modelSlug } = Route.useParams();
  const slug = baseTyreSlug(slugParam);
  const { year } = Route.useSearch();
  const { data: snap } = useSuspenseQuery(tyreQuery);
  const model = groupModels(snap.fitments).find((m) => m.makeSlug === slug && m.modelSlug === modelSlug);
  if (!model) return null;
  const name = `${model.makeName} ${model.modelName}`;
  const fits = sizesForModel(snap.fitments, slug, modelSlug, year ?? null);
  const sizeSlugs = fits.length ? fits.map((f) => f.sizeSlug) : model.sizes.map((s) => s.slug);
  const items = snap.listings.filter((t) => sizeSlugs.includes(t.sizeSlug));
  const min = cheapest(items);
  const vehicle = `${year ? `${year} ` : ""}${name}`;
  const chips: { size: string; slug: string; isDefault: boolean }[] = fits.length ? fits.map((f) => ({ size: f.size, slug: f.sizeSlug, isDefault: f.isDefault })) : model.sizes;

  return (
    <div className="container-page py-8">
      <Breadcrumbs items={[{ name: "Car tyres", to: "/car-tyres" }, { name: `${model.makeName} tyres`, to: `/car-tyres/${slugParam}` }, { name: `${model.modelName} tyres` }]} />
      <SectionHeading as="h1" title={`${vehicle} tyres`} description={`Sizes that fit: ${chips.map((f) => f.size).join(" · ")}.${min ? ` Prices from ${formatNaira(min.priceFrom)} per tyre.` : ""}`} />
      <div className="mb-6 flex flex-wrap gap-2">
        {chips.map((f) => (
          <Link key={f.slug} to="/car-tyres/$slug" params={{ slug: tyreUrlSlug(f.slug) }} className="rounded-full border border-border px-3.5 py-1.5 text-xs font-bold hover:bg-muted">
            {f.size}
            {f.isDefault ? " · standard" : ""}
          </Link>
        ))}
      </div>
      {items.length === 0 ? <EmptyState title="Nothing listed yet" description="Message us on WhatsApp and we'll source the right size for you." /> : <TyreList items={items} vehicle={vehicle} />}
      <div className="mt-10">
        <TyreFinder snap={snap} />
      </div>
    </div>
  );
}
