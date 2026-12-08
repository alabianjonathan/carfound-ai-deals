import { createServerFn } from "@tanstack/react-start";
import { type InstallationView } from "./installations";

export const getInstallations = createServerFn({ method: "GET" }).handler(async (): Promise<InstallationView[]> => {
  const { publicClient } = await import("./catalog.server");
  const sb = publicClient();
  const { data, error } = await sb.from("installations").select("*").eq("is_visible", true).order("display_order");
  if (error) throw new Error(error.message);
  const rows = data ?? [];
  const ids = [...new Set(rows.flatMap(r => r.product_ids))];
  const products = ids.length ? await sb.from("products").select("id,name,slug,price,sale_price,sale_ends_at").eq("is_active", true).in("id", ids) : { data: [], error: null };
  if (products.error) throw new Error(products.error.message);
  return rows.map(r => ({ ...r, products: (products.data ?? []).filter(p => r.product_ids.includes(p.id)) }));
});

