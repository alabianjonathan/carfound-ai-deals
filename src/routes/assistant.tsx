import { useEffect, useRef, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { queryOptions, useMutation, useSuspenseQuery } from "@tanstack/react-query";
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
import { ASSISTANT_EXAMPLES, ASSISTANT_FAQS } from '@/lib/assistant-content';
import { getAssistantExamples } from '@/lib/assistant.functions';
import { faqLd, jsonLd } from '@/lib/seo';

const examplesQuery = queryOptions({ queryKey: ['assistant-examples'], queryFn: () => getAssistantExamples(), staleTime: 60_000 });

const goalEnum = z.enum(["interior", "safety", "comfort", "cleaning", "technology", "new-car", "premium", "budget"]);
const useCaseEnum = z.enum(["personal", "family", "ride-hailing", "business", "new-car", "long-distance", "luxury", "safety"]);

export const Route = createFileRoute("/assistant")({
  validateSearch: z.object({
    q: z.string().max(500).optional(),
    goal: goalEnum.optional(),
    use: useCaseEnum.optional(),
    budget: z.coerce.number().optional(),
  }),
  loader: async ({ context }) => {
    await context.queryClient.ensureQueryData(examplesQuery);
    return { seo: await loadSeo(context) };
  },
  head: ({ loaderData }) => ({ ...seoMeta(loaderData?.seo, "assistant"), scripts: [jsonLd(faqLd([...ASSISTANT_FAQS]))] }),
  component: AssistantAccess,
});

function AssistantAccess() {
  const { data: products } = useSuspenseQuery(examplesQuery);
  const search = Route.useSearch();
  const params = new URLSearchParams(Object.entries(search).filter(([, v]) => v != null).map(([k, v]) => [k, String(v)]));
  return <>
    <section className="container-page pt-8">
      <Breadcrumbs items={[{ name: "AI shopping assistant" }]} />
      <div className="max-w-3xl">
        <h1 className="text-3xl font-extrabold sm:text-4xl">AI Car Accessories Shopping Assistant</h1>
        <p className="mt-4 text-base leading-relaxed text-muted-foreground">Choosing car accessories in Nigeria starts with your car, your priorities and the money you want to spend. Compare safety equipment, seat protection, cleaning items and everyday conveniences from the real CarAccessories.ng catalogue. Tell us your make, model, year and budget for personalised suggestions, or browse the examples below before signing in. Each linked product has its own photos, current Naira price and recorded details. Check those details carefully: a similar vehicle name or a universal-fit label does not guarantee that an accessory suits your exact car. For uncertain seat layouts, floor shapes or electrical connections, ask the store to confirm before ordering.</p>
      </div>
    </section>
    <RecommendationAccess headingLevel={2} heading="Get personalised accessory recommendations" next={`/assistant${params.size ? `?${params}` : ''}`}><AssistantPage /></RecommendationAccess>
    <section className="container-page py-10">
      <h2 className="text-2xl font-extrabold">Car accessory questions and example answers</h2>
      <div className="mt-6 grid gap-x-10 gap-y-8 md:grid-cols-2">
        {ASSISTANT_EXAMPLES.map(example => {
          const product = products.find(item => item.slug === example.slug);
          return <article key={example.question} className="border-t border-border pt-5">
            <h3 className="text-lg font-bold">{example.question}</h3>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{example.answer}</p>
            {product ? <Link to="/product/$slug" params={{ slug: product.slug }} className="mt-3 inline-block font-semibold text-primary hover:underline">{product.name}</Link> : <Link to="/shop" className="mt-3 inline-block font-semibold text-primary hover:underline">Browse currently listed accessories</Link>}
          </article>;
        })}
      </div>
    </section>
    <section className="container-page pb-14">
      <h2 className="text-2xl font-extrabold">Shopping assistant FAQs</h2>
      <dl className="mt-5 max-w-3xl divide-y divide-border">{ASSISTANT_FAQS.map(faq => <div key={faq.q} className="py-4"><dt className="font-semibold">{faq.q}</dt><dd className="mt-2 text-sm leading-relaxed text-muted-foreground">{faq.a}</dd></div>)}</dl>
      <p className="mt-5 text-sm"><Link to="/installations" className="font-semibold text-primary hover:underline">See real installations</Link>{" · "}<Link to="/contact" className="font-semibold text-primary hover:underline">Contact the Ikeja store</Link></p>
    </section>
  </>;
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
        <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">What should you buy for your car?</h2>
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
