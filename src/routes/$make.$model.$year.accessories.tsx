import { createFileRoute, notFound } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { getVehiclePage } from "@/lib/catalog.functions";
import { breadcrumbLd, faqLd, itemListLd, jsonLd, pageMeta } from "@/lib/seo";
import { VehiclePageView, vehicleFaqs } from "@/components/site/VehiclePage";
import { EmptyState } from "@/components/site/Shared";

const q = (makeSlug: string, modelSlug: string, year: number) =>
  queryOptions({ queryKey: ["vehicle-page-year", makeSlug, modelSlug, year], queryFn: () => getVehiclePage({ data: { makeSlug, modelSlug, year } }), staleTime: 60_000 });

export const Route = createFileRoute("/$make/$model/$year/accessories")({
  loader: async ({ context, params }) => {
    const year = Number(params.year);
    if (!Number.isInteger(year) || year < 1980 || year > 2030) throw notFound();
    const data = await context.queryClient.ensureQueryData(q(params.make, params.model, year));
    if (!data || year < data.model.year_start || year > data.model.year_end) throw notFound();
    return data;
  },
  head: ({ loaderData, params }) => {
    if (!loaderData) return { meta: [{ title: "Vehicle not found" }, { name: "robots", content: "noindex" }] };
    const d = loaderData;
    const path = `/${params.make}/${params.model}/${params.year}/accessories`;
    const name = `${params.year} ${d.vehicle.makeName} ${d.vehicle.modelName}`;
    const total = d.specific.length + d.universal.length;
    const hero = d.specific[0]?.image ?? d.essentials[0]?.image;
    return {
      ...pageMeta({
        title: `${name} Accessories in Nigeria (${total} that fit) | CarAccessories.ng`,
        description: `Accessories that fit the ${name}: ${d.specific.length} ${d.vehicle.makeName}-specific items plus universal seat covers, mats, safety and tech. Real prices in Naira, fitment checked.`,
        path,
        ...(hero ? { image: hero } : {}),
      }),
      scripts: [
        jsonLd(
          breadcrumbLd([
            { name: "Home", path: "/" },
            { name: "Vehicles", path: "/vehicles" },
            { name: `${d.vehicle.makeName} ${d.vehicle.modelName}`, path: `/${params.make}-${params.model}-accessories` },
            { name: params.year, path },
          ]),
        ),
        jsonLd(faqLd(vehicleFaqs(d))),
        jsonLd(itemListLd([...d.specific, ...d.essentials], `${name} accessories`)),
      ],
    };
  },
  notFoundComponent: () => (
    <div className="container-page py-16">
      <EmptyState title="Page not found" description="We don't have a page for this vehicle and year." />
    </div>
  ),
  component: VehicleYearPage,
});

function VehicleYearPage() {
  const { make, model, year } = Route.useParams();
  const { data } = useSuspenseQuery(q(make, model, Number(year)));
  if (!data) return null;
  return <VehiclePageView data={data} path={`/${make}/${model}/${year}/accessories`} />;
}
