import { createFileRoute, Link } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { getTyreData } from "@/lib/tyres.functions";
import { breadcrumbLd, faqLd, jsonLd, pageMeta } from "@/lib/seo";
import { Breadcrumbs, SectionHeading } from "@/components/site/Shared";
import { BrandMark, FromPrice, SizeChips, TyreFinder } from "@/components/site/Tyres";
import { groupModels, makesFrom, TIER_LABEL, tyreUrlSlug } from "@/lib/tyres";
import { formatNaira } from "@/lib/format";

export const tyreQuery = queryOptions({ queryKey: ["tyres"], queryFn: () => getTyreData(), staleTime: 300_000 });

const FAQS = [
  { q: "How much are car tyres in Nigeria?", a: "New budget tyres start around ₦27,000 for small 13-inch sizes and ₦46,000 for common 16-inch sizes. Mid-range brands like Goodyear, Yokohama and Maxxis run roughly 1.5x that, while premium Michelin, Bridgestone and Dunlop are about 2.5–3x. Tokunbo (fairly used) tyres are the cheapest option. Prices move with the exchange rate, so always confirm the day's price on WhatsApp." },
  { q: "How do I know my tyre size?", a: "Read the sidewall of your current tyre. A code like 225/65 R17 means 225mm wide, a sidewall 65% of that width, on a 17-inch rim. You can also select your make, model and year on this page and we'll show only the sizes that fit." },
  { q: "Are tokunbo tyres safe?", a: "A good tokunbo tyre with deep tread and no sidewall damage is safer than a bald new-looking tyre, but it has less life left. Check the production date code and tread depth. For long-distance highway driving we recommend new tyres." },
  { q: "Do you deliver tyres outside Lagos?", a: "Yes. We deliver nationwide through trusted logistics partners. Lagos deliveries are usually same-day or next-day; other states typically take 2–4 working days." },
  { q: "How often should I change my tyres in Nigeria?", a: "Change tyres every 3–5 years regardless of tread, and immediately when tread depth drops below 1.6mm. Nigerian heat and potholes age rubber faster, so check the date code on the sidewall too." },
];

export const Route = createFileRoute("/car-tyres/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(tyreQuery),
  head: () => ({
    ...pageMeta({
      title: "Car Tyres in Nigeria | Prices by Size, Brand & Car | CarAccessories.ng",
      description: "Buy car tyres in Nigeria by size or by car. Michelin, Bridgestone, Dunlop, Goodyear, Maxxis, budget and tokunbo tyres with current market prices and nationwide delivery.",
      path: "/car-tyres",
    }),
    scripts: [jsonLd(breadcrumbLd([{ name: "Home", path: "/" }, { name: "Car tyres", path: "/car-tyres" }])), jsonLd(faqLd(FAQS))],
  }),
  component: TyreIndex,
});

function TyreIndex() {
  const { data: snap } = useSuspenseQuery(tyreQuery);
  const makes = makesFrom(snap.fitments);
  const models = groupModels(snap.fitments);
  const popularSizes = snap.sizes.filter((s) => snap.fitments.some((f) => f.sizeSlug === s.slug));

  return (
    <div className="container-page py-8">
      <Breadcrumbs items={[{ name: "Car tyres" }]} />
      <SectionHeading
        as="h1"
        title="Car tyres in Nigeria"
        description="Tyre shopping that starts with your car. Select make, model and year — or type your tyre size — and see the brands that fit, with current Nigerian market prices."
      />
      <TyreFinder snap={snap} className="mb-10" />

      <h2 className="mb-3 text-lg font-extrabold tracking-tight">Shop tyres by brand</h2>
      <div className="mb-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {snap.brands.map((b) => {
          const items = snap.listings.filter((t) => t.brandSlug === b.slug);
          return (
            <Link key={b.slug} to="/car-tyres/$slug" params={{ slug: tyreUrlSlug(b.slug) }} className="flex gap-3 rounded-2xl border border-border bg-card p-4 transition-colors hover:border-foreground/30">
              <BrandMark brand={b} />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-extrabold tracking-tight">{b.name}</span>
                  <span className="rounded-full border border-border px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-muted-foreground">{TIER_LABEL[b.tier]}</span>
                </div>
                <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{b.blurb}</p>
                <div className="mt-2">
                  <FromPrice items={items} />
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      <h2 className="mb-3 text-lg font-extrabold tracking-tight">Popular tyre sizes in Nigeria</h2>
      <div className="mb-10">
        <SizeChips sizes={popularSizes.map((s) => ({ size: s.size, slug: s.slug }))} />
      </div>

      <h2 className="mb-3 text-lg font-extrabold tracking-tight">Tyres for popular cars in Nigeria</h2>
      <div className="mb-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {models.map((m) => (
          <Link
            key={`${m.makeSlug}-${m.modelSlug}`}
            to="/car-tyres/$slug/$model"
            params={{ slug: tyreUrlSlug(m.makeSlug), model: m.modelSlug }}
            className="rounded-2xl border border-border bg-card p-4 transition-colors hover:border-foreground/30"
          >
            <div className="text-sm font-extrabold tracking-tight">
              {m.makeName} {m.modelName} tyres
            </div>
            <div className="mt-1 text-xs text-muted-foreground">{m.sizes.map((s) => s.size).join(" · ")}</div>
          </Link>
        ))}
      </div>

      <h2 className="mb-3 text-lg font-extrabold tracking-tight">Browse by make</h2>
      <div className="mb-10 flex flex-wrap gap-2">
        {makes.map((m) => (
          <Link key={m.slug} to="/car-tyres/$slug" params={{ slug: tyreUrlSlug(m.slug) }} className="rounded-full border border-border px-3.5 py-1.5 text-xs font-bold hover:bg-muted">
            {m.name} tyres
          </Link>
        ))}
      </div>

      <h2 className="mb-3 text-lg font-extrabold tracking-tight">Tyre prices in Nigeria — questions</h2>
      <div className="grid gap-3 md:grid-cols-2">
        {FAQS.map((f) => (
          <div key={f.q} className="rounded-2xl border border-border bg-card p-4">
            <h3 className="text-sm font-extrabold">{f.q}</h3>
            <p className="mt-1.5 text-sm text-muted-foreground">{f.a}</p>
          </div>
        ))}
      </div>
      <p className="mt-6 text-xs text-muted-foreground">
        Prices shown are indicative per-tyre market ranges and change with the exchange rate. Cheapest listing on site today: {formatNaira(Math.min(...snap.listings.map((t) => t.priceFrom)))}.
      </p>
    </div>
  );
}
