import { createFileRoute, notFound, redirect } from "@tanstack/react-router";
import { getVehicleRedirect } from "@/lib/vehicle-redirects.functions";

/** Retired year URLs never render an independent shopping page. */
export const Route = createFileRoute("/$make/$model/$year/accessories")({
  loader: async ({ params }) => {
    const target = await getVehicleRedirect({ data: { pathname: `/${params.make}/${params.model}/${params.year}/accessories` } });
    if (!target) throw notFound();
    throw redirect({ href: target, statusCode: 301 });
  },
});
