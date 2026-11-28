import { createFileRoute, notFound, redirect } from "@tanstack/react-router";
import { getVehicleRedirect } from "@/lib/vehicle-redirects.functions";

/** Retired category/vehicle URLs remain as permanent redirect entrypoints only. */
export const Route = createFileRoute("/$cat/$veh")({
  loader: async ({ params }) => {
    const target = await getVehicleRedirect({ data: { pathname: `/${params.cat}/${params.veh}` } });
    if (!target) throw notFound();
    throw redirect({ href: target, statusCode: 301 });
  },
});
