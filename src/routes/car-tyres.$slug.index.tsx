import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { breadcrumbLd, faqLd, jsonLd, pageMeta } from "@/lib/seo";
import { Breadcrumbs, EmptyState, SectionHeading } from "@/components/site/Shared";
import { SizeChips, TyreFinder, TyreList } from "@/components/site/Tyres";
import { cheapest, groupModels, resolveTyreSlug, TIER_LABEL } from "@/lib/tyres";
import { formatNaira } from "@/lib/format";
import { tyreQuery } from "./car-tyres.index";

export const Route = createFileRoute("/car-tyres/$slug/")({
  loader: async ({ context, params }) => {
    const snap = await context.queryClient.ensureQueryData(tyreQuery);
    const resolved = resolveTyreSlug(snap, params.slug);
    if (!resolved) throw notFound();
    return { resolved };
  },
  head: ({ loaderData, params }) => {
    if (!loaderData) return { meta: [{ title: "Page not found" }, { name: "robots", content: "noindex" }] };
    const path = `/car-tyres/${params.slug}`;
    const r = loaderData.resolved;
    const t =
      r.kind === "size"
        ? {
            title: `${r.size.size} Tyres Price in Nigeria | CarAccessories.ng`,
            description: `${r.size.size} tyres in Nigeria — compare premium, mid-range, budget and tokunbo options with current market prices, warranty and nationwide delivery.`,
          }
        : r.kind === "brand"
          ? {
              title: `${r.brand.name} Tyres Price in Nigeria | CarAccessories.ng`,
              description: `${r.brand.name} tyres in Nigeria across popular sizes. Current market prices per tyre, fitment help for your car and nationwide delivery.`,
            }
          : {
              title: `${r.make.name} Tyres in Nigeria | Sizes & Prices | CarAccessories.ng`,
              description: `Tyres for ${r.make.name} cars in Nigeria. Find the correct size for your model and year, compare brands and get today's price on WhatsApp.`,
            };
    return {
      ...pageMeta({ ...t, path }),
      scripts: [
        jsonLd(breadcrumbLd([{ name: "Home", path: "/" }, { name: "Car tyres", path: "/car-tyres" }, { name: t.title.split(" | ")[0] ?? params.slug, path }])),
        jsonLd(
          faqLd([
            r.kind === "size"
              ? { q: `How much is a ${r.size.size} tyre in Nigeria?`, a: `${r.size.size} tyres range from budget new tyres through mid-range brands to premium Michelin, Bridgestone and Dunlop. Tokunbo options are cheaper. Prices move with the exchange rate — confirm the day's price on WhatsApp.` }
              : r.kind === "brand"
                ? { q: `How much are ${r.brand.name} tyres in Nigeria?`, a: `${r.brand.name} tyre prices depend on the rim size — larger rims cost more. Send us your size on WhatsApp for today's confirmed price and stock.` }
                : { q: `Which tyre size fits my ${r.make.name}?`, a: `Tyre size depends on the exact model and year. Pick your ${r.make.name} model on this page to see the sizes that fit, or read the code on your current tyre sidewall.` },
          ]),
        ),
      ],
    };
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
            <Link key={m.modelSlug} to="/car-tyres/$slug/$model" params={{ slug: m.makeSlug, model: m.modelSlug }} className="rounded-2xl border border-border bg-card p-4 hover:border-foreground/30">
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
  const title = r.kind === "size" ? `${r.size.size} tyres` : `${r.brand.name} tyres`;
  const fitModels = r.kind === "size" ? groupModels(snap.fitments).filter((m) => m.sizes.some((s) => s.slug === r.size.slug)) : [];
  const brandSizes = r.kind === "brand" ? snap.sizes.filter((s) => items.some((t) => t.sizeSlug === s.slug)) : [];

  return (
    <div className="container-page py-8">
      <Breadcrumbs items={[{ name: "Car tyres", to: "/car-tyres" }, { name: title }]} />
      <SectionHeading
        as="h1"
        title={`${title} in Nigeria`}
        description={
          r.kind === "size"
            ? `Every ${r.size.size} option we can supply — ${r.size.width}mm wide, ${r.size.aspect}% sidewall, ${r.size.rim}-inch rim.${min ? ` Prices from ${formatNaira(min.priceFrom)} per tyre.` : ""}`
            : `${r.brand.blurb ?? ""}${min ? ` Prices from ${formatNaira(min.priceFrom)} per tyre.` : ""}`
        }
      />
      {r.kind === "brand" ? (
        <div className="mb-6 flex flex-wrap items-center gap-2 text-xs font-semibold text-muted-foreground">
          <span className="rounded-full border border-border px-2.5 py-1 uppercase tracking-wide">{TIER_LABEL[r.brand.tier]}</span>
          {r.brand.origin ? <span>Origin: {r.brand.origin}</span> : null}
        </div>
      ) : null}

      {items.length === 0 ? <EmptyState title="Nothing listed yet" description="Message us on WhatsApp and we'll source it for you." /> : <TyreList items={items} />}

      {r.kind === "size" && fitModels.length > 0 ? (
        <section className="mt-10">
          <h2 className="mb-3 text-lg font-extrabold tracking-tight">Cars that use {r.size.size}</h2>
          <div className="flex flex-wrap gap-2">
            {fitModels.map((m) => (
              <Link key={`${m.makeSlug}-${m.modelSlug}`} to="/car-tyres/$slug/$model" params={{ slug: m.makeSlug, model: m.modelSlug }} className="rounded-full border border-border px-3.5 py-1.5 text-xs font-bold hover:bg-muted">
                {m.makeName} {m.modelName}
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      {r.kind === "brand" && brandSizes.length > 0 ? (
        <section className="mt-10">
          <h2 className="mb-3 text-lg font-extrabold tracking-tight">{r.brand.name} sizes we supply</h2>
          <SizeChips sizes={brandSizes.map((s) => ({ size: s.size, slug: s.slug }))} />
        </section>
      ) : null}

      <div className="mt-10">
        <TyreFinder snap={snap} />
      </div>
    </div>
  );
}
