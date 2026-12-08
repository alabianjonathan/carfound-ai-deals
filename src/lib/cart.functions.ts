import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import type { CartDTO } from "./types";

/** The cart lives in the visitor's browser; the server only prices it from the catalogue. */
const lines = z.array(z.object({ productId: z.string().uuid(), quantity: z.number().int().min(1).max(20) })).max(60);

export const priceCart = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => z.object({ items: lines }).parse(d))
  .handler(async ({ data }): Promise<CartDTO> => {
    const { getCatalog } = await import("./catalog.server");
    const { effectivePrice } = await import("./format");
    const { canPurchase } = await import("./gifts");
    const cat = await getCatalog();
    const items = data.items
      .map((r) => {
        const product = cat.products.find((p) => p.id === r.productId);
        return product && canPurchase({ is_active: true, stock_status: product.stock_status }) ? { id: r.productId, product, quantity: r.quantity } : null;
      })
      .filter((x): x is NonNullable<typeof x> => x != null);
    const subtotal = items.reduce((s, it) => s + effectivePrice(it.product) * it.quantity, 0);
    return { items, subtotal, count: items.reduce((s, it) => s + it.quantity, 0) };
  });
