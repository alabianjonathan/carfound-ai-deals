import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { installationSchema, type Installation, type InstallationView } from "./installations";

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

export const getAdminInstallations = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const role = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
  if (role.error || !role.data) throw new Error("Forbidden");
  const [rows, products] = await Promise.all([
    context.supabase.from("installations").select("*").order("display_order"),
    context.supabase.from("products").select("id,name,slug,price,sale_price,sale_ends_at").eq("is_active", true).order("name"),
  ]);
  if (rows.error) throw new Error(rows.error.message);
  if (products.error) throw new Error(products.error.message);
  return { rows: rows.data as Installation[], products: products.data ?? [] };
});

export const saveInstallation = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => installationSchema.parse(input)).handler(async ({ context, data }) => {
    const role = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (role.error || !role.data) throw new Error("Forbidden");
    if (data.product_ids.length) {
      const products = await context.supabase.from("products").select("id").in("id", data.product_ids).eq("is_active", true);
      if (products.error || new Set(products.data?.map(p => p.id)).size !== new Set(data.product_ids).size) throw new Error("Select existing active catalogue products");
    }
    const { id, ...row } = data;
    const result = await context.supabase.from("installations").update(row).eq("id", id).select("id").single();
    if (result.error) throw new Error(result.error.message);
    return { ok: true };
  });