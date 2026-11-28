import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { cardItem, type CardItem } from "./lean-product";

/** Public catalogue picks only; this never calls the paid recommendation service. */
export const getGuidePicks = createServerFn({ method: "GET" })
  .inputValidator((d: unknown) => z.object({ kind: z.enum(["new-car", "budget"]) }).parse(d))
  .handler(async ({ data }): Promise<CardItem[]> => {
    const { getCatalog } = await import("./catalog.server");
    const { effectivePrice } = await import("./format");
    const { isSevenSeaterOnly } = await import("./fit");
    const cat = await getCatalog();
    const prio = (p: (typeof cat.products)[number]) => Math.min(999, ...p.tags.filter((t) => t.slug === "must-have" || t.slug === "new-car").map((t) => t.priority));
    const pool = cat.products
      .filter((p) => p.stock_status !== "out_of_stock" && p.fitment_type === "universal" && !isSevenSeaterOnly(p) && prio(p) < 999)
      .filter((p) => data.kind === "new-car" || effectivePrice(p) <= 50_000)
      .sort((a, b) => prio(a) - prio(b));
    const oneEach = pool.filter((p, i, arr) => arr.findIndex((q) => q.category_id === p.category_id) === i);
    return oneEach.concat(pool.filter((p) => !oneEach.includes(p))).slice(0, 8).map(cardItem);
  });
