import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { getAllVehicles } from "@/lib/catalog.functions";
import { breadcrumbLd, faqLd, jsonLd } from "@/lib/seo";
import { VEHICLES_GUIDE } from "@/lib/category-guides";
import { loadSeo, seoMeta } from "@/lib/seo-pages";
import { Breadcrumbs, SectionHeading } from "@/components/site/Shared";
import { VehicleSelector } from "@/components/site/VehicleSelector";

const q = queryOptions({ queryKey: ["all-vehicles"], queryFn: () => getAllVehicles(), staleTime: 60_000 });

export const Route = createFileRoute("/vehicles")({
  loader: async ({ context }) => {
    await context.queryClient.ensureQueryData(q);
    return { seo: await loadSeo(context) };
  },
  head: ({ loaderData }) => ({
    ...seoMeta(loaderData?.seo, "vehicles"),
    scripts: [jsonLd(breadcrumbLd([{ name: "Home", path: "/" }, { name: "Vehicles", path: "/vehicles" }])), jsonLd(faqLd(VEHICLES_GUIDE.faqs))],
  }),
  component: VehiclesPage,
});

function VehiclesPage() {
  const { data } = useSuspenseQuery(q);
  const navigate = useNavigate();
  return (
    <div className="container-page py-8">
      <Breadcrumbs items={[{ name: "Vehicles" }]} />
      <SectionHeading as="h1" eyebrow="Shop by vehicle" title="Accessories for the cars Nigerians drive" description="Pick your make and model to see everything that fits — or use the selector." />
      <p className="mb-6 max-w-3xl text-sm leading-relaxed text-muted-foreground">{VEHICLES_GUIDE.intro}</p>
      <div className="surface-panel mb-12 p-4 sm:p-6">
        <VehicleSelector onSelect={(v) => void navigate({ to: "/$slug", params: { slug: `${v.makeSlug}-${v.modelSlug}-accessories` }, search: {} })} />
      </div>
      <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-3">
        {data.map((make) => (
          <section id={make.slug} className="scroll-mt-24" key={make.id}>
            <h2 className="text-xl font-extrabold tracking-tight">{make.name}</h2>
            <ul className="mt-3 space-y-1.5">
              {make.models.map((m) => (
                <li key={m.id}>
                  {m.productCount >= 3 ? <Link to="/$slug" params={{ slug: `${make.slug}-${m.slug}-accessories` }} className="flex items-center justify-between rounded-lg px-3 py-2 text-sm font-semibold hover:bg-accent">
                    <span>
                      {make.name} {m.name} accessories
                    </span>
                    <span className="text-xs text-muted-foreground">{m.productCount ? `${m.productCount} specific` : "universal"}</span>
                  </Link> : <div className="flex items-center justify-between gap-3 px-3 py-2 text-sm text-muted-foreground"><span>{make.name} {m.name} accessories</span><span className="text-xs">{m.productCount} specific</span></div>}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      <section className="mt-14 max-w-3xl"><h2 className="text-xl font-extrabold">Shopping by vehicle: FAQs</h2><dl className="mt-3 divide-y divide-border">{VEHICLES_GUIDE.faqs.map((f) => <div key={f.q} className="py-3"><dt className="font-bold">{f.q}</dt><dd className="mt-1 text-sm text-muted-foreground">{f.a}</dd></div>)}</dl></section>
    </div>
  );
}
