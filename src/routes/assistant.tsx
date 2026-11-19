import { useEffect, useRef, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { getRecommendations } from "@/lib/recommend.functions";
import type { Goal } from "@/lib/recommend.server";
import { loadSeo, seoMeta } from "@/lib/seo-pages";
import { useSession } from "@/lib/session";
import { USE_CASES, type UseCase, type VehicleSelection } from "@/lib/types";
import { vehicleLabel } from "@/lib/format";
import { AiPromptBox, EXAMPLE_PROMPTS } from "@/components/site/AiPromptBox";
import { RecommendationResults, RecommendationSkeleton } from "@/components/site/RecommendationResults";
import { VehicleChip } from "@/components/site/Header";
import { Breadcrumbs } from "@/components/site/Shared";
import { BudgetPicker } from "@/components/site/BudgetPicker";
import { cn } from "@/lib/utils";
import { RecommendationAccess } from '@/components/site/RecommendationAccess';

const goalEnum = z.enum(["interior", "safety", "comfort", "cleaning", "technology", "new-car", "premium", "budget"]);
const useCaseEnum = z.enum(["personal", "family", "ride-hailing", "business", "new-car", "long-distance", "luxury", "safety"]);

export const Route = createFileRoute("/assistant")({
  validateSearch: z.object({
    q: z.string().max(500).optional(),
    goal: goalEnum.optional(),
    use: useCaseEnum.optional(),
    budget: z.coerce.number().optional(),
  }),
  loader: async ({ context }) => ({ seo: await loadSeo(context) }),
  head: ({ loaderData }) => ({ ...seoMeta(loaderData?.seo, "assistant") }),
  component: AssistantAccess,
});

function AssistantAccess() {
  const search = Route.useSearch();
  const params = new URLSearchParams(Object.entries(search).filter(([, v]) => v != null).map(([k, v]) => [k, String(v)]));
  return <RecommendationAccess heading="AI Car Accessories Shopping Assistant" next={`/assistant${params.size ? `?${params}` : ''}`}><AssistantPage /></RecommendationAccess>;
}

const GOAL_LABELS: Record<Goal, string> = {
  interior: "Interior upgrade",
  safety: "Safety",
  comfort: "Comfort",
  cleaning: "Cleaning",
  technology: "Technology",
  "new-car": "New car essentials",
  premium: "Look premium",
  budget: "Budget picks",
};

function AssistantPage() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const { vehicle, useCase: savedUse, setUseCase: saveUse, hydrated } = useSession();
  const fn = useServerFn(getRecommendations);
  const [useCase, setUseCase] = useState<UseCase | null>(search.use ?? null);
  const [goals, setGoals] = useState<Goal[]>(search.goal ? [search.goal] : []);
  const [budget, setBudget] = useState<number | null>(search.budget ?? null);
  const [showBudget, setShowBudget] = useState(!!search.budget);

  const run = useMutation({
    mutationFn: (args: { prompt?: string; vehicle: VehicleSelection | null; useCase: UseCase | null; goals: Goal[]; budget: number | null }) =>
      fn({
        data: {
          ...(args.prompt ? { prompt: args.prompt } : {}),
          ...(args.vehicle ? { makeSlug: args.vehicle.makeSlug, modelSlug: args.vehicle.modelSlug, year: args.vehicle.year } : {}),
          useCase: args.useCase,
          goals: args.goals,
          budget: args.budget,
        },
      }),
  });

  // Auto-run once hydrated whenever the URL intent changes.
  useEffect(() => {
    if (!hydrated) return;
    const uc = search.use ?? savedUse ?? null;
    setUseCase(uc);
    if (search.q || search.goal || vehicle) {
      run.mutate({ ...(search.q ? { prompt: search.q } : {}), vehicle, useCase: uc, goals: search.goal ? [search.goal] : [], budget: search.budget ?? null });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hydrated, search.q, search.goal, search.use, search.budget, vehicle?.modelId, vehicle?.year]);

  const resultsRef = useRef<HTMLDivElement>(null);
  // Bring the user straight to the results as soon as a run starts / finishes.
  useEffect(() => {
    if (run.isPending || run.data) {
      resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [run.isPending, run.data]);

  const refine = (next: { useCase?: UseCase | null; goals?: Goal[]; budget?: number | null }) => {
    const uc = next.useCase !== undefined ? next.useCase : useCase;
    const g = next.goals ?? goals;
    const b = next.budget !== undefined ? next.budget : budget;
    if (next.useCase !== undefined) {
      setUseCase(uc);
      saveUse(uc);
    }
    if (next.goals) setGoals(g);
    if (next.budget !== undefined) setBudget(b);
    run.mutate({ ...(search.q ? { prompt: search.q } : {}), vehicle, useCase: uc, goals: g, budget: b });
  };

  return (
    <div className="container-page py-8">
      <Breadcrumbs items={[{ name: "AI shopping assistant" }]} />
      <div className="mx-auto max-w-3xl text-center">
        <div className="eyebrow mb-2">AI shopping assistant</div>
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">What should you buy for your car?</h1>
        <p className="mt-2 text-muted-foreground">Ask in plain English. We only recommend products that exist in our catalogue — never invented items, prices or fitment.</p>
      </div>
      <div className="mx-auto mt-6 max-w-3xl">
        <AiPromptBox key={search.q ?? ""} initial={search.q ?? ""} compact />
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <VehicleChip />
          {!search.q && !vehicle && hydrated && <span className="text-xs text-muted-foreground">Pick your car or ask a question to begin.</span>}
        </div>
      </div>

      {/* Refinement controls */}
      <div className="mx-auto mt-8 max-w-5xl space-y-4">
        <div>
          <div className="mb-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">Lifestyle / use case</div>
          <div className="flex flex-wrap gap-2">
            {USE_CASES.map((u) => (
              <button
                key={u.value}
                type="button"
                title={u.hint}
                onClick={() => refine({ useCase: useCase === u.value ? null : u.value })}
                className={cn("rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors", useCase === u.value ? "border-ink bg-ink text-ink-foreground" : "border-border hover:border-foreground/40")}
              >
                {u.label}
              </button>
            ))}
          </div>
        </div>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="mb-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">Goals</div>
            <div className="flex flex-wrap gap-2">
              {(Object.keys(GOAL_LABELS) as Goal[]).map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => refine({ goals: goals.includes(g) ? goals.filter((x) => x !== g) : [...goals, g] })}
                  className={cn("rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors", goals.includes(g) ? "border-primary bg-primary text-primary-foreground" : "border-border hover:border-foreground/40")}
                >
                  {GOAL_LABELS[g]}
                </button>
              ))}
            </div>
          </div>
          <button type="button" onClick={() => setShowBudget((s) => !s)} className="text-xs font-semibold text-primary hover:underline">
            {showBudget ? "Hide budget" : budget ? `Budget: ₦${budget.toLocaleString()}` : "+ Set a budget"}
          </button>
        </div>
        {showBudget && <BudgetPicker value={budget} onChange={(b) => refine({ budget: b })} />}
      </div>

      <div ref={resultsRef} className="mx-auto mt-10 max-w-5xl scroll-mt-20">
        {run.isPending && <RecommendationSkeleton />}
        {run.isError && <p className="text-center text-sm text-destructive">Something went wrong generating recommendations. Please try again.</p>}
        {run.data && !run.isPending && (
          <RecommendationResults result={run.data} title={run.data.vehicle ? `Recommendations for your ${vehicleLabel(run.data.vehicle)}` : "Recommendations"} />
        )}
        {!run.data && !run.isPending && hydrated && (
          <div className="surface-card p-6 text-center">
            <p className="text-sm text-muted-foreground">Try one of these:</p>
            <div className="mt-3 flex flex-wrap justify-center gap-2">
              {EXAMPLE_PROMPTS.map((p) => (
                <button key={p} type="button" onClick={() => void navigate({ search: { q: p } })} className="rounded-full border border-border px-3 py-1.5 text-xs font-medium hover:border-primary hover:text-primary">
                  {p}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
