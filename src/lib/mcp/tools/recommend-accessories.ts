import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { naira, productSummary, textResult } from "../format";

export default defineTool({
  name: "recommend_accessories",
  title: "Recommend accessories for a car",
  description:
    "Ask the CarAccessories.ng AI shopper for accessory recommendations. Describe the shopper in plain language (e.g. 'I drive a 2016 Nissan Pathfinder, budget 150000') and optionally give the car make, model, year and budget.",
  inputSchema: {
    prompt: z.string().trim().describe("What the shopper wants, in plain language."),
    make: z.string().trim().optional().describe("Car make slug, e.g. 'toyota'."),
    model: z.string().trim().optional().describe("Car model slug, e.g. 'camry'."),
    year: z.number().int().optional().describe("Car year, e.g. 2016."),
    budget: z.number().positive().optional().describe("Total budget in Naira."),
    limit: z.number().int().positive().optional().describe("How many items to return (default 10, max 16)."),
  },
  annotations: { readOnlyHint: true, openWorldHint: false },
  handler: async ({ prompt, make, model, year, budget, limit }) => {
    const { getCatalog, resolveVehicle } = await import("@/lib/catalog.server");
    const { recommend, parsePrompt } = await import("@/lib/recommend.server");
    const cat = await getCatalog();
    let vehicle =
      make && model ? resolveVehicle(cat, { makeSlug: make, modelSlug: model, year: year ?? null }) : null;
    let chosenBudget = budget ?? null;
    let goals: string[] = [];
    let useCase = null as never;
    const parsed = await parsePrompt(prompt, {
      vehicle: vehicle ?? undefined,
      budget: chosenBudget ?? undefined,
    });
    vehicle = parsed.vehicle;
    chosenBudget = budget ?? parsed.budget;
    goals = parsed.goals;
    useCase = parsed.useCase as never;
    const result = await recommend({
      vehicle,
      budget: chosenBudget,
      useCase,
      goals: goals as never,
      prompt,
      starterPack: false,
      limit: Math.min(limit ?? 10, 16),
      focus: parsed.focus.length ? parsed.focus : undefined,
      productIds: parsed.productIds.length ? parsed.productIds : undefined,
    });
    const items = result.items.map((i) => ({
      ...productSummary(i.product),
      why: i.reason ?? null,
      fits: i.fit,
    }));
    const total = items.reduce((s, i) => s + i.price, 0);
    return textResult({
      vehicle: vehicle
        ? { make: vehicle.makeName, model: vehicle.modelName, year: vehicle.year }
        : null,
      budget: chosenBudget,
      count: items.length,
      total_price: total,
      total_display: naira(total),
      items,
    });
  },
});
