import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

type Row = { id: string; created_at: string; event: string; platform: string | null; page_path: string | null };

async function requireAdmin(ctx: { supabase: any; userId: string }) {
  const { data, error } = await ctx.supabase.rpc("has_role", { _user_id: ctx.userId, _role: "admin" });
  if (error || data !== true) throw new Error("Forbidden: super admin only");
}

export const getInstallInsights = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) =>
    z.object({ days: z.number().int().min(1).max(365).optional(), from: z.string().datetime().optional(), to: z.string().datetime().optional() }).parse(d ?? {}),
  )
  .handler(async ({ context, data }) => {
    await requireAdmin(context);
    const since = data.from ?? new Date(Date.now() - (data.days ?? 30) * 86_400_000).toISOString();
    let q = context.supabase.from("install_banner_events").select("id,created_at,event,platform,page_path").gte("created_at", since);
    if (data.to) q = q.lt("created_at", data.to);
    const { data: rows, error } = await q.order("created_at", { ascending: false }).limit(5000);
    if (error) throw new Error(error.message);
    const recent = (rows ?? []) as Row[];
    const count = (e: string, p?: string) => recent.filter((r) => r.event === e && (!p || r.platform === p)).length;
    const platforms = ["ios", "android", "other"].map((p) => ({
      platform: p,
      shown: count("shown", p),
      dismissed: count("dismissed", p),
      installClicks: count("install_click", p),
      accepted: count("prompt_accepted", p) + count("installed", p),
    }));
    const dayMap = new Map<string, { shown: number; dismissed: number; installClicks: number }>();
    for (const r of recent) {
      const day = new Date(new Date(r.created_at).getTime() + 3_600_000).toISOString().slice(0, 10);
      const v = dayMap.get(day) ?? { shown: 0, dismissed: 0, installClicks: 0 };
      if (r.event === "shown") v.shown++;
      if (r.event === "dismissed") v.dismissed++;
      if (r.event === "install_click") v.installClicks++;
      dayMap.set(day, v);
    }
    return {
      shown: count("shown"),
      dismissed: count("dismissed"),
      installClicks: count("install_click"),
      accepted: count("prompt_accepted"),
      declined: count("prompt_declined"),
      instructions: count("instructions_shown"),
      installed: count("installed"),
      platforms,
      byDay: [...dayMap.entries()].map(([day, v]) => ({ day, ...v })).sort((a, b) => (a.day < b.day ? 1 : -1)).slice(0, 30),
      recent: recent.slice(0, 100),
    };
  });

export const clearInstallEvents = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await requireAdmin(context);
    const { error } = await context.supabase.from("install_banner_events").delete().gte("created_at", "1970-01-01");
    if (error) throw new Error(error.message);
    return { ok: true };
  });
