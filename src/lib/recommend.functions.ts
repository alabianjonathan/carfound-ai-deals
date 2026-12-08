import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import type { RecommendationResult } from "./types";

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

/** Personalised AI picks were retired with the static site; public pages keep their catalogue guidance. */
export const getRecommendations = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => schema.parse(d ?? {}))
  .handler(async (): Promise<RecommendationResult> => {
    throw new Error("Personalised recommendations are no longer available. Message us on WhatsApp for help choosing.");
  });
