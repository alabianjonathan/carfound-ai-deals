import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { getGuidePicks } from "@/lib/guided-shopping.functions";
import { GUIDE_CONTENT, type GuideKind } from "@/lib/guided-shopping-content";
import { ProductCard, ProductGrid } from "./ProductCard";
import { Breadcrumbs } from "./Shared";

export const guidePicksQuery = (kind: GuideKind) => queryOptions({ queryKey: ["guide-picks", kind], queryFn: () => getGuidePicks({ data: { kind } }), staleTime: 300_000 });

/** Crawlable public part of a guided shopping page: H1, intro and live catalogue picks. */
export function GuideIntro({ kind, crumb }: { kind: GuideKind; crumb: string }) {
  const c = GUIDE_CONTENT[kind];
  const { data: picks } = useSuspenseQuery(guidePicksQuery(kind));
  return (
    <div className="container-page pt-8">
      <Breadcrumbs items={[{ name: crumb }]} />
      <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{c.h1}</h1>
      <div className="mt-3 max-w-3xl space-y-3 text-muted-foreground">{c.intro.map((p) => <p key={p.slice(0, 24)}>{p}</p>)}</div>
      {picks.length > 0 && <section className="mt-8"><h2 className="mb-4 text-xl font-extrabold">{c.picksTitle}</h2><ProductGrid>{picks.map((p) => <ProductCard key={p.id} product={p} />)}</ProductGrid></section>}
    </div>
  );
}

export function GuideFaqs({ kind }: { kind: GuideKind }) {
  const c = GUIDE_CONTENT[kind];
  return (
    <section className="container-page max-w-3xl pb-12 pt-10">
      <h2 className="text-xl font-extrabold tracking-tight">Frequently asked questions</h2>
      <dl className="mt-4 divide-y divide-border">{c.faqs.map((f) => <div key={f.q} className="py-4"><dt className="font-bold">{f.q}</dt><dd className="mt-1 text-sm text-muted-foreground">{f.a}</dd></div>)}</dl>
    </section>
  );
}
