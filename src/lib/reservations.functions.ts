import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export const RESERVATION_STATUSES = ["new", "confirmed", "ready", "collected", "cancelled", "expired"] as const;
export type ReservationStatus = (typeof RESERVATION_STATUSES)[number];

const createSchema = z.object({
  productId: z.string().uuid(),
  customerName: z.string().trim().min(2).max(120),
  phone: z.string().trim().min(7).max(30),
  email: z.string().trim().email().max(200).optional().or(z.literal("")),
  quantity: z.number().int().min(1).max(20),
  intendedVisitDate: z.string().date(),
  vehicleNote: z.string().trim().max(300).optional(),
  sourcePage: z.string().trim().max(300).optional(),
});

function lagosDate(offsetDays = 0) {
  const date = new Date(Date.now() + offsetDays * 86_400_000);
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Lagos", year: "numeric", month: "2-digit", day: "2-digit" }).format(date);
}

export const createStoreReservation = createServerFn({ method: "POST" })
  .inputValidator((value: unknown) => createSchema.parse(value))
  .handler(async ({ data }) => {
    if (data.intendedVisitDate < lagosDate() || data.intendedVisitDate > lagosDate(14)) {
      throw new Error("Choose a visit date within the next 14 days.");
    }

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: product, error: productError } = await supabaseAdmin
      .from("products")
      .select("id,name,pickup_today_available,is_active,stock_status")
      .eq("id", data.productId)
      .maybeSingle();
    if (productError) throw new Error("We could not check store availability. Please try again.");
    if (!product || !product.is_active || !product.pickup_today_available || product.stock_status === "out_of_stock") {
      throw new Error("This item is not currently available to reserve for Ikeja pickup.");
    }

    const reference = `CAF-${Date.now().toString(36).toUpperCase()}-${crypto.randomUUID().slice(0, 4).toUpperCase()}`;
    const { error } = await supabaseAdmin.from("store_reservations").insert({
      reference,
      product_id: data.productId,
      customer_name: data.customerName,
      phone: data.phone,
      email: data.email || null,
      quantity: data.quantity,
      intended_visit_date: data.intendedVisitDate,
      vehicle_note: data.vehicleNote || null,
      source_page: data.sourcePage || null,
    });
    if (error) throw new Error("We could not save your reservation. Please try again.");
    return { reference, productName: product.name };
  });

const adminListSchema = z.object({ status: z.enum(["all", ...RESERVATION_STATUSES]).optional() });

export const listStoreReservations = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((value: unknown) => adminListSchema.parse(value ?? {}))
  .handler(async ({ context, data }) => {
    const { data: allowed, error: roleError } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (roleError || !allowed) throw new Error("Forbidden: super admin only");
    let query = context.supabase
      .from("store_reservations")
      .select("id,reference,customer_name,phone,email,quantity,intended_visit_date,vehicle_note,source_page,status,created_at,products(name,slug)")
      .order("created_at", { ascending: false })
      .limit(500);
    if (data.status && data.status !== "all") query = query.eq("status", data.status);
    const { data: rows, error } = await query;
    if (error) throw new Error(error.message);
    return rows ?? [];
  });

export const updateStoreReservationStatus = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((value: unknown) => z.object({ id: z.string().uuid(), status: z.enum(RESERVATION_STATUSES) }).parse(value))
  .handler(async ({ context, data }) => {
    const { data: allowed, error: roleError } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (roleError || !allowed) throw new Error("Forbidden: super admin only");
    const { error } = await context.supabase.from("store_reservations").update({ status: data.status }).eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });