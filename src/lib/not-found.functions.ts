import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

type HitRow = { id: string; created_at: string; path: string; referrer: string | null };

async function assertAdmin(context: { supabase: { rpc: (fn: string, args: Record<string, unknown>) => Promise<{ data: unknown; error: unknown }> }; userId: string }) {
  const { data: roleOk, error } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
  if (error || roleOk !== true) throw new Error("Forbidden: super admin only");
}

/** Admin: which missing pages visitors are landing on. */
export const getNotFoundInsights = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ days: z.number().int().min(1).max(365).optional() }).parse(d ?? {}))
  .handler(async ({ context, data }) => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await assertAdmin(context as any);
    const days = data.days ?? 30;
    const since = new Date(Date.now() - days * 86_400_000).toISOString();
    const { data: rows, error } = await context.supabase
      .from("not_found_hits")
      .select("id,created_at,path,referrer")
      .gte("created_at", since)
      .order("created_at", { ascending: false })
      .limit(2000);
    if (error) throw new Error(error.message);
    const recent = (rows ?? []) as HitRow[];

    const tally = (key: (r: HitRow) => string | null) => {
      const m = new Map<string, number>();
      for (const r of recent) {
        const k = key(r);
        if (!k) continue;
        m.set(k, (m.get(k) ?? 0) + 1);
      }
      return [...m.entries()].map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count);
    };

    return {
      days,
      total: recent.length,
      byPath: tally((r) => r.path).slice(0, 50),
      byReferrer: tally((r) => r.referrer).slice(0, 25),
      recent: recent.slice(0, 100),
    };
  });

/** Admin: clear the missing-page log. */
export const clearNotFoundHits = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await assertAdmin(context as any);
    const { error } = await context.supabase.from("not_found_hits").delete().gte("created_at", "1970-01-01");
    if (error) throw new Error(error.message);
    return { ok: true };
  });
