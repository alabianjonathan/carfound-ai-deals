import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import type { RecommendationResult } from "./types";
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';

const goalEnum = z.enum(["interior", "safety", "comfort", "cleaning", "technology", "new-car", "premium", "budget"]);
const useCaseEnum = z.enum(["personal", "family", "ride-hailing", "business", "new-car", "long-distance", "luxury", "safety"]);

const schema = z.object({
  prompt: z.string().trim().max(500).optional(),
  makeSlug: z.string().max(60).optional(),
  modelSlug: z.string().max(60).optional(),
  year: z.number().int().min(1980).max(2030).nullable().optional(),
  budget: z.number().min(1000).max(50_000_000).nullable().optional(),
  useCase: useCaseEnum.nullable().optional(),
  goals: z.array(goalEnum).max(8).optional(),
  starterPack: z.boolean().optional(),
  limit: z.number().int().min(1).max(16).optional(),
});

export type RecommendRequest = z.infer<typeof schema>;

export const getRecommendations = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => schema.parse(d ?? {}))
  .handler(async ({ data }): Promise<RecommendationResult> => {
    const { getCatalog, resolveVehicle } = await import("./catalog.server");
    const { recommend, parsePrompt } = await import("./recommend.server");
    const cat = await getCatalog();
    let vehicle = data.makeSlug && data.modelSlug ? resolveVehicle(cat, { makeSlug: data.makeSlug, modelSlug: data.modelSlug, year: data.year ?? null }) : null;
    let budget = data.budget ?? null;
    let useCase = data.useCase ?? null;
    let goals = data.goals ?? [];
    let parsed: RecommendationResult["parsed"];
    let focus: string[] | undefined;
    let productIds: string[] | undefined;
    if (data.prompt && data.prompt.length > 2) {
      const p = await parsePrompt(data.prompt, {
        vehicle: vehicle ?? undefined,
        budget: budget ?? undefined,
        useCase: useCase ?? undefined,
        goals: goals.length ? goals : undefined,
      });
      vehicle = p.vehicle;
      budget = p.budget;
      useCase = p.useCase;
      goals = p.goals;
      focus = p.focus.length ? p.focus : undefined;
      productIds = p.productIds.length ? p.productIds : undefined;
      parsed = { budget: p.budget, goal: p.goals[0] ?? null };
    }
    const result = await recommend({
      vehicle,
      budget,
      useCase,
      goals,
      prompt: data.prompt ?? null,
      starterPack: data.starterPack ?? false,
      limit: data.limit,
      focus,
      productIds,
    });
    // Record what shoppers search for (admin insight). Never blocks or fails the response.
    if (data.prompt && data.prompt.trim().length > 1) {
      try {
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const query = data.prompt.trim().slice(0, 500);
        await supabaseAdmin.from("search_logs").insert({
          query,
          query_norm: query.toLowerCase().replace(/[^a-z0-9₦ ]+/g, " ").replace(/\s+/g, " ").trim(),
          make_slug: vehicle?.makeSlug ?? data.makeSlug ?? null,
          model_slug: vehicle?.modelSlug ?? data.modelSlug ?? null,
          year: vehicle?.year ?? data.year ?? null,
          budget,
          use_case: useCase,
          goals,
          results_count: result.items.length,
          source: data.starterPack ? "new-car" : "ai-shopper",
        });
      } catch (e) {
        console.error("search log failed", e);
      }
    }
    return parsed ? { ...result, parsed } : result;
  });
