import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { z } from "zod";
import { breadcrumbLd, faqLd, jsonLd, pageMeta } from "@/lib/seo";
import { Breadcrumbs, EmptyState, SectionHeading } from "@/components/site/Shared";
import { TyreFinder, TyreList } from "@/components/site/Tyres";
import { cheapest, groupModels, sizesForModel } from "@/lib/tyres";
import { formatNaira } from "@/lib/format";
import { tyreQuery } from "./car-tyres.index";

export const Route = createFileRoute("/car-tyres/$slug/$model")({
  validateSearch: z.object({ year: z.coerce.number().int().min(1990).max(2030).optional() }),
  loader: async ({ context, params }) => {
    const snap = await context.queryClient.ensureQueryData(tyreQuery);
    const model = groupModels(snap.fitments).find((m) => m.makeSlug === params.slug && m.modelSlug === params.model);
    if (!model) throw notFound();
    return { model };
  },
  head: ({ loaderData, params }) => {
    if (!loaderData) return { meta: [{ title: "Page not found" }, { name: "robots", content: "noindex" }] };
    const m = loaderData.model;
    const name = `${m.makeName} ${m.modelName}`;
    const sizes = m.sizes.map((s) => s.size).join(", ");
    const path = `/car-tyres/${params.slug}/${params.model}`;
    return {
      ...pageMeta({
        title: `${name} Tyres in Nigeria | Correct Size & Price | CarAccessories.ng`,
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
      <EmptyState title="Car not found" description="We don't have tyre sizes for that car yet — message us and we'll check it for you." />
    </div>
  ),
  component: ModelTyres,
});

function ModelTyres() {
  const { slug, model: modelSlug } = Route.useParams();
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
  const chips: { size: string; slug: string; isDefault: boolean }[] = fits.length
    ? fits.map((f) => ({ size: f.size, slug: f.sizeSlug, isDefault: f.isDefault }))
    : model.sizes;

  return (
    <div className="container-page py-8">
      <Breadcrumbs items={[{ name: "Car tyres", to: "/car-tyres" }, { name: `${model.makeName} tyres`, to: `/car-tyres/${slug}` }, { name: `${model.modelName} tyres` }]} />
      <SectionHeading
        as="h1"
        title={`${vehicle} tyres`}
        description={`Sizes that fit: ${chips.map((f) => f.size).join(" · ")}.${min ? ` Prices from ${formatNaira(min.priceFrom)} per tyre.` : ""}`}
      />
      <div className="mb-6 flex flex-wrap gap-2">
        {chips.map((f) => (
          <Link key={f.slug} to="/car-tyres/$slug" params={{ slug: f.slug }} className="rounded-full border border-border px-3.5 py-1.5 text-xs font-bold hover:bg-muted">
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
