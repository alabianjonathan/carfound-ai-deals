import { queryOptions } from "@tanstack/react-query";
import { getVehiclePageBySlug } from "./catalog.functions";

/** Model page data; a chosen year fetches its own small filtered payload instead of preloading every product. */
export const vehiclePageQuery = (slug: string, year: number | null) =>
  queryOptions({ queryKey: ["vehicle-page", slug, year], queryFn: () => getVehiclePageBySlug({ data: { slug, year } }), staleTime: 60_000 });
