import { queryOptions } from "@tanstack/react-query";
import { getInstallations } from "./installations.functions";
export const installationsQuery = queryOptions({ queryKey: ["installations"], queryFn: () => getInstallations(), staleTime: 60_000 });