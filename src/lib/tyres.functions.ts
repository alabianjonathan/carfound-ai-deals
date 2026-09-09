import { createServerFn } from "@tanstack/react-start";
import type { TyreSnapshot } from "./tyres.server";

export type { TyreBrand, TyreFitment, TyreListing, TyreSize, TyreSnapshot, TyreTier } from "./tyres.server";

/** Whole tyre dataset (a few hundred small rows) — cached server-side and on the client query cache. */
export const getTyreData = createServerFn({ method: "GET" }).handler(async (): Promise<TyreSnapshot> => {
  const { getTyres } = await import("./tyres.server");
  return getTyres();
});
