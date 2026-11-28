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
import { GuideFaqs, GuideIntro, guidePicksQuery } from "@/components/site/GuideIntro";
import { GUIDE_CONTENT } from "@/lib/guided-shopping-content";
import { RecommendationAccess } from '@/components/site/RecommendationAccess';


export const Route = createFileRoute("/new-car")({
  loader: async ({ context }) => { await context.queryClient.ensureQueryData(guidePicksQuery("new-car")); return { seo: await loadSeo(context) }; },
  head: ({ loaderData }) => ({
    ...seoMeta(loaderData?.seo, "newcar"),
    scripts: [jsonLd(faqLd(GUIDE_CONTENT["new-car"].faqs))],
  }),
  component: NewCarAccess,
});

function NewCarAccess() {
  return <><GuideIntro kind="new-car" crumb="I just bought a car" /><RecommendationAccess headingLevel={2} heading="Build a starter pack for your car" next="/new-car"><NewCarPage /></RecommendationAccess><GuideFaqs kind="new-car" /></>;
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
      <div className="mx-auto max-w-3xl text-center">
        <div className="mx-auto mb-3 flex size-12 items-center justify-center rounded-full bg-primary-soft text-primary">
          <PartyPopper className="size-6" />
        </div>
        <h2 className="text-2xl font-extrabold tracking-tight">Build your starter pack</h2>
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

    </div>
  );
}
