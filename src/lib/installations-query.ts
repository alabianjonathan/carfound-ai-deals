import { queryOptions } from "@tanstack/react-query";
import { getInstallations } from "./installations.functions";
import { listProducts } from "./catalog.functions";
export const installationsQuery = queryOptions({ queryKey: ["installations"], queryFn: () => getInstallations(), staleTime: 60_000 });
export const installationProductsQuery = (category: "seat-covers" | "car-floor-mats") => queryOptions({ queryKey: ["installation-products", category], queryFn: () => listProducts({ data: { category } }), staleTime: 300_000 });