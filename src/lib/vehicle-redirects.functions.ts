import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

export const getVehicleRedirect = createServerFn({ method: "GET" })
  .inputValidator((d: unknown) => z.object({ pathname: z.string().max(500) }).parse(d))
  .handler(async ({ data }) => {
    const { getCatalog } = await import("./catalog.server");
    const { vehicleRedirect } = await import("./vehicle-consolidation");
    return vehicleRedirect(data.pathname, await getCatalog());
  });