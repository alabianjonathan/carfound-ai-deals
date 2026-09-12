import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

/** Public: record a WhatsApp button click (support enquiry conversion). */
export const logWhatsAppClick = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) =>
    z
      .object({
        source: z.string().trim().max(40).default("floating_button"),
        page_path: z.string().trim().max(300).optional(),
        product_slug: z.string().trim().max(160).optional(),
        label: z.string().trim().max(120).optional(),
        referrer: z.string().trim().max(300).optional(),
      })
      .parse(d ?? {}),
  )
  .handler(async ({ data }) => {
    try {
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      await supabaseAdmin.from("whatsapp_clicks").insert({
        source: data.source,
        page_path: data.page_path ?? null,
        product_slug: data.product_slug ?? null,
        label: data.label ?? null,
        referrer: data.referrer ?? null,
      });
    } catch (e) {
      console.error("whatsapp click log failed", e);
    }
    return { ok: true };
  });

type ClickRow = {
  id: string;
  created_at: string;
  source: string;
  page_path: string | null;
  product_slug: string | null;
  label: string | null;
};

/** Admin: WhatsApp enquiry insights for a time range. */
export const getWhatsAppInsights = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) =>
    z
      .object({
        days: z.number().int().min(1).max(365).optional(),
        from: z.string().datetime().optional(),
        to: z.string().datetime().optional(),
      })
      .parse(d ?? {}),
  )
  .handler(async ({ context, data }) => {
    const sb = context.supabase;
    const { data: roleOk, error: roleErr } = await sb.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (roleErr || roleOk !== true) throw new Error("Forbidden: super admin only");

    const days = data.days ?? 30;
    const since = data.from ?? new Date(Date.now() - days * 86_400_000).toISOString();
    let q = sb
      .from("whatsapp_clicks")
      .select("id,created_at,source,page_path,product_slug,label")
      .gte("created_at", since);
    if (data.to) q = q.lt("created_at", data.to);
    const [{ data: rows, error }, totalAll] = await Promise.all([
      q.order("created_at", { ascending: false }).limit(2000),
      sb.from("whatsapp_clicks").select("id", { count: "exact", head: true }),
    ]);
    if (error) throw new Error(error.message);
    const recent = (rows ?? []) as ClickRow[];

    const tally = (key: (r: ClickRow) => string | null) => {
      const m = new Map<string, number>();
      for (const r of recent) {
        const k = key(r);
        if (!k) continue;
        m.set(k, (m.get(k) ?? 0) + 1);
      }
      return [...m.entries()].map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count);
    };

    const byDayMap = new Map<string, number>();
    for (const r of recent) {
      const day = new Date(new Date(r.created_at).getTime() + 3_600_000).toISOString().slice(0, 10);
      byDayMap.set(day, (byDayMap.get(day) ?? 0) + 1);
    }
    const byDay = [...byDayMap.entries()].map(([day, count]) => ({ day, count })).sort((a, b) => (a.day < b.day ? 1 : -1)).slice(0, 30);

    return {
      days,
      total: recent.length,
      allTime: totalAll.count ?? 0,
      bySource: tally((r) => r.source).slice(0, 20),
      byPage: tally((r) => r.page_path).slice(0, 25),
      byProduct: tally((r) => r.product_slug).slice(0, 25),
      byDay,
      recent: recent.slice(0, 100),
    };
  });

/** Admin: clear the WhatsApp click log. */
export const clearWhatsAppClicks = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: roleOk, error: roleErr } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (roleErr || roleOk !== true) throw new Error("Forbidden: super admin only");
    const { error } = await context.supabase.from("whatsapp_clicks").delete().gte("created_at", "1970-01-01");
    if (error) throw new Error(error.message);
    return { ok: true };
  });
