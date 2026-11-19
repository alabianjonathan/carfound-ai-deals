import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { PartyPopper } from "lucide-react";
import { getRecommendations } from "@/lib/recommend.functions";
import { jsonLd, faqLd } from "@/lib/seo";
import { loadSeo, seoMeta } from "@/lib/seo-pages";
import { useSession } from "@/lib/session";
import type { VehicleSelection } from "@/lib/types";
import { vehicleLabel } from "@/lib/format";
import { RecommendationResults, RecommendationSkeleton } from "@/components/site/RecommendationResults";
import { VehicleSelector } from "@/components/site/VehicleSelector";
import { Breadcrumbs } from "@/components/site/Shared";
import { RecommendationAccess } from '@/components/site/RecommendationAccess';

const FAQS = [
  { q: "What should I buy first after buying a car in Nigeria?", a: "Start with safety essentials — a fire extinguisher, warning triangle and a jump starter or emergency kit — then protect the interior with floor mats and seat covers." },
  { q: "Do these recommendations fit my exact car?", a: "Every item is checked against our fitment database. Vehicle-specific items show 'Fits your car'; universal items are marked so you can confirm specifications." },
  { q: "Can I buy the whole starter pack at once?", a: "Yes — use 'Add All to Cart' to add every recommended item in one click." },
];

export const Route = createFileRoute("/new-car")({
  loader: async ({ context }) => ({ seo: await loadSeo(context) }),
  head: ({ loaderData }) => ({
    ...seoMeta(loaderData?.seo, "newcar"),
    scripts: [jsonLd(faqLd(FAQS))],
  }),
  component: NewCarAccess,
});

function NewCarAccess() {
  return <RecommendationAccess heading="New Car Accessories Starter Pack" next="/new-car"><NewCarPage /></RecommendationAccess>;
}

const GROUP_LABELS = {
  "Must Have": "Safety Essentials & Must-Haves",
  Safety: "Safety Essentials",
  Interior: "Interior Protection",
  Comfort: "Comfort",
  Cleaning: "Cleaning",
  Technology: "Technology",
  Style: "Optional Upgrades",
};

function NewCarPage() {
  const { vehicle, setVehicle, hydrated } = useSession();
  const fn = useServerFn(getRecommendations);
  const [edit, setEdit] = useState(false);
  const run = useMutation({
    mutationFn: (v: VehicleSelection) => fn({ data: { makeSlug: v.makeSlug, modelSlug: v.modelSlug, year: v.year, useCase: "new-car", goals: ["new-car", "safety"], starterPack: true, limit: 12 } }),
  });

  useEffect(() => {
    if (hydrated && vehicle && !run.data && !run.isPending) run.mutate(vehicle);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hydrated, vehicle?.modelId, vehicle?.year]);

  return (
    <div className="container-page py-8">
      <Breadcrumbs items={[{ name: "I just bought a car" }]} />
      <div className="mx-auto max-w-3xl text-center">
        <div className="mx-auto mb-3 flex size-12 items-center justify-center rounded-full bg-primary-soft text-primary">
          <PartyPopper className="size-6" />
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Congratulations on your new car</h1>
        <p className="mt-2 text-muted-foreground">Tell us what you bought and we'll build a starter pack — the important items first, optional upgrades last.</p>
      </div>

      <div className="surface-panel mx-auto mt-8 max-w-3xl p-5 sm:p-6">
        {hydrated && vehicle && !edit ? (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="text-sm">
              Starter pack for: <b>{vehicleLabel(vehicle)}</b>
            </div>
            <button type="button" className="text-sm font-semibold text-primary hover:underline" onClick={() => setEdit(true)}>
              Change vehicle
            </button>
          </div>
        ) : (
          <VehicleSelector
            submitLabel="Build my starter pack"
            onSelect={(v) => {
              setVehicle(v);
              setEdit(false);
              run.mutate(v);
            }}
          />
        )}
      </div>

      <div className="mx-auto mt-10 max-w-5xl">
        {run.isPending && <RecommendationSkeleton />}
        {run.isError && <p className="text-center text-sm text-destructive">Couldn't build the starter pack right now. Please try again.</p>}
        {run.data && !run.isPending && <RecommendationResults result={run.data} title="Your new-car starter pack" addAllLabel="Add Starter Pack to Cart" groupLabels={GROUP_LABELS} />}
      </div>

      <section className="mx-auto mt-16 max-w-3xl">
        <h2 className="text-xl font-extrabold tracking-tight">New car owner FAQs</h2>
        <dl className="mt-4 divide-y divide-border">
          {FAQS.map((f) => (
            <div key={f.q} className="py-4">
              <dt className="font-bold">{f.q}</dt>
              <dd className="mt-1 text-sm text-muted-foreground">{f.a}</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}
