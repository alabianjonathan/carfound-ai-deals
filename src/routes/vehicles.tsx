import { createFileRoute, Link } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { getAllVehicles } from "@/lib/catalog.functions";
import { breadcrumbLd, jsonLd, pageMeta } from "@/lib/seo";
import { Breadcrumbs, SectionHeading } from "@/components/site/Shared";
import { VehicleSelector } from "@/components/site/VehicleSelector";

const q = queryOptions({ queryKey: ["all-vehicles"], queryFn: () => getAllVehicles(), staleTime: 60_000 });

export const Route = createFileRoute("/vehicles")({
  loader: ({ context }) => context.queryClient.ensureQueryData(q),
  head: () => ({
    ...pageMeta({
      title: "Car Accessories by Make & Model — Toyota, Lexus, Honda, Mercedes | CarAccessories.ng",
      description: "Find accessories for your exact car. Browse Toyota Camry, Corolla, Highlander, Lexus RX350, Honda Accord, Mercedes-Benz C-Class and more popular cars in Nigeria.",
      path: "/vehicles",
    }),
    scripts: [jsonLd(breadcrumbLd([{ name: "Home", path: "/" }, { name: "Vehicles", path: "/vehicles" }]))],
  }),
  component: VehiclesPage,
});

function VehiclesPage() {
  const { data } = useSuspenseQuery(q);
  return (
    <div className="container-page py-8">
      <Breadcrumbs items={[{ name: "Vehicles" }]} />
      <SectionHeading as="h1" eyebrow="Shop by vehicle" title="Accessories for the cars Nigerians drive" description="Pick your make and model to see everything that fits — or use the selector." />
      <div className="surface-panel mb-12 p-4 sm:p-6">
        <VehicleSelector onSelect={(v) => (window.location.href = `/${v.makeSlug}-${v.modelSlug}-accessories${v.year ? `?year=${v.year}` : ""}`)} />
      </div>
      <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-3">
        {data.map((make) => (
          <section key={make.id}>
            <h2 className="text-xl font-extrabold tracking-tight">{make.name}</h2>
            <ul className="mt-3 space-y-1.5">
              {make.models.map((m) => (
                <li key={m.id}>
                  <Link to="/$vehicleSlug" params={{ vehicleSlug: `${make.slug}-${m.slug}-accessories` }} className="flex items-center justify-between rounded-lg px-3 py-2 text-sm font-semibold hover:bg-accent">
                    <span>
                      {make.name} {m.name} accessories
                    </span>
                    <span className="text-xs text-muted-foreground">{m.productCount ? `${m.productCount} specific` : "universal"}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
