import { createFileRoute, notFound } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { z } from "zod";
import { getVehiclePageBySlug } from "@/lib/catalog.functions";
import { breadcrumbLd, faqLd, itemListLd, jsonLd, pageMeta } from "@/lib/seo";
import { VehiclePageView, vehicleFaqs } from "@/components/site/VehiclePage";
import { EmptyState } from "@/components/site/Shared";

const q = (slug: string, year: number | null) => queryOptions({ queryKey: ["vehicle-page", slug, year], queryFn: () => getVehiclePageBySlug({ data: { slug, year } }), staleTime: 60_000 });

export const Route = createFileRoute("/$vehicleSlug")({
  validateSearch: z.object({ year: z.coerce.number().int().optional() }),
  loaderDeps: ({ search }) => ({ year: search.year ?? null }),
  loader: async ({ context, params, deps }) => {
    if (!/-accessories$/.test(params.vehicleSlug)) throw notFound();
    const data = await context.queryClient.ensureQueryData(q(params.vehicleSlug, deps.year));
    if (!data) throw notFound();
    return data;
  },
  head: ({ loaderData, params }) => {
    if (!loaderData) return { meta: [{ title: "Vehicle not found" }, { name: "robots", content: "noindex" }] };
    const d = loaderData;
    const path = `/${params.vehicleSlug}`;
    const name = `${d.vehicle.makeName} ${d.vehicle.modelName}`;
    const total = d.specific.length + d.universal.length;
    const hero = d.specific[0]?.image ?? d.essentials[0]?.image;
    return {
      ...pageMeta({
        title: `${name} Accessories in Nigeria (${total} that fit) | CarAccessories.ng`,
        description: `Shop ${total} accessories that fit the ${name}: ${d.specific.length} ${d.vehicle.makeName}-specific items plus universal seat covers, mats, safety kits & more. Real Naira prices, fitment checked.`,
        path,
        ...(hero ? { image: hero } : {}),
      }),
      scripts: [
        jsonLd(breadcrumbLd([{ name: "Home", path: "/" }, { name: "Vehicles", path: "/vehicles" }, { name: `${name} accessories`, path }])),
        jsonLd(faqLd(vehicleFaqs(d))),
        jsonLd(itemListLd([...d.specific, ...d.essentials], `${name} accessories`)),
      ],
    };
  },
  notFoundComponent: () => (
    <div className="container-page py-16">
      <EmptyState title="Page not found" description="We don't have a page for this vehicle yet." />
    </div>
  ),
  component: VehicleSlugPage,
});

function VehicleSlugPage() {
  const { vehicleSlug } = Route.useParams();
  const { year } = Route.useSearch();
  const { data } = useSuspenseQuery(q(vehicleSlug, year ?? null));
  if (!data) return null;
  return <VehiclePageView data={data} path={`/${vehicleSlug}`} />;
}
