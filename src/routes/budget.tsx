import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { getRecommendations } from "@/lib/recommend.functions";
import { loadSeo, seoMeta } from "@/lib/seo-pages";
import { useSession } from "@/lib/session";
import { USE_CASES, type UseCase, type VehicleSelection } from "@/lib/types";
import { formatNaira, vehicleLabel } from "@/lib/format";
import { RecommendationResults, RecommendationSkeleton } from "@/components/site/RecommendationResults";
import { VehicleSelector } from "@/components/site/VehicleSelector";
import { BudgetPicker } from "@/components/site/BudgetPicker";
import { Breadcrumbs } from "@/components/site/Shared";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { RecommendationAccess } from '@/components/site/RecommendationAccess';

export const Route = createFileRoute("/budget")({
  validateSearch: z.object({ budget: z.coerce.number().optional(), goal: z.string().optional() }),
  loader: async ({ context }) => ({ seo: await loadSeo(context) }),
  head: ({ loaderData }) => ({ ...seoMeta(loaderData?.seo, "budget") }),
  component: BudgetAccess,
});

function BudgetAccess() {
  const search = Route.useSearch();
  return <RecommendationAccess heading="Budget Car Accessories Shopper" next={`/budget${search.budget ? `?budget=${search.budget}` : ''}`}><BudgetPage /></RecommendationAccess>;
}

function BudgetPage() {
  const search = Route.useSearch();
  const { vehicle, setVehicle, useCase: savedUse, setUseCase: saveUse, hydrated } = useSession();
  const fn = useServerFn(getRecommendations);
  const [budget, setBudget] = useState<number | null>(search.budget ?? 100_000);
  const [useCase, setUseCase] = useState<UseCase | null>(null);
  const [editVehicle, setEditVehicle] = useState(false);

  useEffect(() => {
    if (hydrated) setUseCase(savedUse);
  }, [hydrated, savedUse]);

  const run = useMutation({
    mutationFn: (args: { vehicle: VehicleSelection | null; budget: number; useCase: UseCase | null }) =>
      fn({ data: { ...(args.vehicle ? { makeSlug: args.vehicle.makeSlug, modelSlug: args.vehicle.modelSlug, year: args.vehicle.year } : {}), budget: args.budget, useCase: args.useCase, goals: ["budget"], limit: 10 } }),
  });

  const go = (v = vehicle, b = budget, u = useCase) => {
    if (!b) return;
    run.mutate({ vehicle: v, budget: b, useCase: u });
  };

  return (
    <div className="container-page py-8">
      <Breadcrumbs items={[{ name: "Budget shopper" }]} />
      <div className="mx-auto max-w-3xl text-center">
        <div className="eyebrow mb-2">Budget shopper</div>
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Shop within your budget</h1>
        <p className="mt-2 text-muted-foreground">We'll assemble the best accessory bundle for your car without exceeding what you want to spend.</p>
      </div>

      <div className="surface-panel mx-auto mt-8 max-w-3xl space-y-6 p-5 sm:p-6">
        <div>
          <div className="mb-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">1. Your budget</div>
          <BudgetPicker value={budget} onChange={setBudget} />
        </div>
        <div>
          <div className="mb-2 flex items-center justify-between text-xs font-bold uppercase tracking-wider text-muted-foreground">
            <span>2. Your car</span>
            {vehicle && !editVehicle && (
              <button type="button" className="text-primary normal-case tracking-normal hover:underline" onClick={() => setEditVehicle(true)}>
                Change
              </button>
            )}
          </div>
          {hydrated && vehicle && !editVehicle ? (
            <div className="rounded-xl bg-primary-soft px-4 py-3 text-sm font-semibold">Shopping for: {vehicleLabel(vehicle)}</div>
          ) : (
            <VehicleSelector
              layout="row"
              submitLabel="Use this car"
              onSelect={(v) => {
                setVehicle(v);
                setEditVehicle(false);
              }}
            />
          )}
        </div>
        <div>
          <div className="mb-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">3. How you use it (optional)</div>
          <div className="flex flex-wrap gap-2">
            {USE_CASES.map((u) => (
              <button
                key={u.value}
                type="button"
                onClick={() => {
                  const next = useCase === u.value ? null : u.value;
                  setUseCase(next);
                  saveUse(next);
                }}
                className={cn("rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors", useCase === u.value ? "border-ink bg-ink text-ink-foreground" : "border-border hover:border-foreground/40")}
              >
                {u.label}
              </button>
            ))}
          </div>
        </div>
        <Button size="xl" className="w-full" disabled={!budget || run.isPending} onClick={() => go()}>
          Build my {budget ? formatNaira(budget) : ""} bundle
        </Button>
        {!vehicle && <p className="text-center text-xs text-muted-foreground">No car selected — we'll use universal-fit products only.</p>}
      </div>

      <div className="mx-auto mt-10 max-w-5xl">
        {run.isPending && <RecommendationSkeleton />}
        {run.isError && <p className="text-center text-sm text-destructive">Couldn't build a bundle right now. Please try again.</p>}
        {run.data && !run.isPending && <RecommendationResults result={run.data} title={`Your ${formatNaira(run.data.budget ?? 0)} bundle`} addAllLabel="Add All to Cart" />}
      </div>
    </div>
  );
}
