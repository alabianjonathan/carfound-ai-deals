import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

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

    const { supabaseAdmin } = await import("@/lib/static-admin.server");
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
    return { reference, productName: product.name };
  });

