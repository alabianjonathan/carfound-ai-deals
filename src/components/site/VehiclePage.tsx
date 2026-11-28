import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { ArrowRight, Armchair, Car, Cpu, Gift, LayoutGrid, Lightbulb, ShieldCheck, Sparkles, Wind, Wrench } from "lucide-react";
import type { ModelPageData } from "@/lib/catalog.functions";
import { vehiclePageQuery } from "@/lib/vehicle-page-query";
import { useVehicle } from "@/lib/session";
import { modelPageYear } from "@/lib/vehicle-consolidation";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ProductCard, ProductGrid } from "./ProductCard";
import { Breadcrumbs } from "./Shared";

const TILE_ICONS: Record<string, typeof Car> = {
  "seat-covers": Armchair, "car-floor-mats": LayoutGrid, "car-electronics": Cpu, "air-fresheners": Wind,
  "safety-accessories": ShieldCheck, "emergency-kits": ShieldCheck, "car-lighting": Lightbulb, "car-care": Sparkles, tools: Wrench,
};

/** Category tiles link to the category page filtered for this car (noindex, canonical to the plain category). */
export const vehicleCategoryHref = (slug: string, vehicleSlug: string) => ({ slug, search: { vehicle: vehicleSlug } });

export function VehiclePageView({ data: initial, slug }: { data: ModelPageData; slug: string }) {
  const thin = initial.modelSpecificCount < 3;
  const { vehicle: saved, setVehicle } = useVehicle();
  const [year, setYear] = useState<number | null>(null);
  const [ready, setReady] = useState(false);
  const base = initial.vehicle;
  const { model } = initial;
  useEffect(() => {
    const y = saved?.modelId === base.modelId ? saved.year : null;
    setYear(modelPageYear(initial.modelSpecificCount, y != null && y >= model.year_start && y <= model.year_end ? y : null));
    setReady(true);
    // Initial session preference only; later selection is local to this page.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [base.modelId]);
  const selectedYear = modelPageYear(initial.modelSpecificCount, year);
  const { data: forYear } = useQuery({ ...vehiclePageQuery(slug, selectedYear), enabled: selectedYear != null, placeholderData: keepPreviousData });
  const data = selectedYear != null && forYear ? forYear : initial;
  useEffect(() => { if (ready) setVehicle({ ...base, year: selectedYear }); }, [base, selectedYear, ready, setVehicle]);
  const name = `${base.makeName} ${base.modelName}`;
  const vehicleSlug = `${base.makeSlug}-${base.modelSlug}`;
  const years = Array.from({ length: model.year_end - model.year_start + 1 }, (_, i) => model.year_end - i);
  const photo = initial.hero;
  return (
    <div className="container-page py-6">
      <Breadcrumbs items={[{ name: "Vehicles", to: "/vehicles" }, { name }]} />
      <header className="grid gap-4 border-b border-border pb-6 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
        <div className="min-w-0">
          <h1 className="text-2xl font-extrabold sm:text-3xl">{name} Accessories in Nigeria</h1>
          <p className="mt-2 text-sm text-muted-foreground">Accessories with recorded {base.modelName} fitment, plus universal add-ons — real Naira prices, inspect and pay in Ikeja.</p>
          <p className="mt-2 text-sm font-semibold">{data.specificCount} products made for {base.modelName} · {data.universalCount} universal-fit</p>
          {!thin && <div className="mt-3 w-48"><Select value={selectedYear == null ? "all" : String(selectedYear)} onValueChange={(v) => setYear(v === "all" ? null : Number(v))}><SelectTrigger aria-label="Choose vehicle year"><SelectValue>{selectedYear ?? "All listed years"}</SelectValue></SelectTrigger><SelectContent><SelectItem value="all">All listed years</SelectItem>{years.map((y) => <SelectItem key={y} value={String(y)}>{y}</SelectItem>)}</SelectContent></Select></div>}
        </div>
        {photo && <img src={photo.cover} alt={photo.alt} width={240} height={160} className="hidden h-32 w-48 rounded-lg object-cover sm:block" />}
      </header>

      {data.specific.length > 0 && (
        <section className="mt-6">
          <h2 className="mb-3 text-xl font-extrabold">Made for your {base.modelName}</h2>
          <ProductGrid>{data.specific.map((p, i) => <ProductCard key={p.id} product={p} fit="fits" priority={i < 1} />)}</ProductGrid>
          {data.allSpecific.length > 0 && <div className="mt-4 text-sm"><h3 className="font-bold">More products made for {base.modelName}</h3><ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1">{data.allSpecific.map((p) => <li key={p.slug}><Link to="/product/$slug" params={{ slug: p.slug }} className="text-primary hover:underline">{p.name}</Link></li>)}</ul></div>}
        </section>
      )}

      <section className="mt-8" aria-labelledby="shop-by-category">
        <h2 id="shop-by-category" className="mb-3 text-xl font-extrabold">Shop by category</h2>
        <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
          {data.tiles.map((t) => { const Icon = TILE_ICONS[t.slug] ?? Car; return (
            <li key={t.slug} id={t.slug} className="scroll-mt-24">
              <Link to="/$slug" params={{ slug: t.slug }} search={{ vehicle: vehicleSlug }} className="flex items-center gap-2 rounded-lg border border-border p-3 hover:border-primary">
                <Icon className="size-4 shrink-0 text-primary" aria-hidden /><span className="min-w-0 truncate text-sm font-bold">{t.name}</span><span className="ml-auto text-xs text-muted-foreground">{t.count}</span>
              </Link>
            </li>); })}
        </ul>
      </section>

      {data.addons.length > 0 && (
        <section className="mt-8">
          <h2 className="mb-3 text-xl font-extrabold">Popular universal add-ons</h2>
          <div className="-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2">{data.addons.map((p) => <ProductCard key={p.id} product={p} fit="universal" className="w-40 shrink-0 snap-start sm:w-48" />)}</div>
        </section>
      )}

      {initial.installations.length > 0 && (
        <section className="mt-8">
          <h2 className="mb-3 text-xl font-extrabold">Real {base.modelName} installations</h2>
          <ul className="grid grid-cols-3 gap-2">{initial.installations.map((i) => <li key={i.id}><a href={i.url} target="_blank" rel="noopener noreferrer"><img src={i.cover} alt={i.alt} width={240} height={240} loading="lazy" className="aspect-square w-full rounded-lg object-cover" /><span className="mt-1 block truncate text-xs">{i.title}</span></a></li>)}</ul>
        </section>
      )}

      <section className="mt-8 grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3 rounded-xl border border-border bg-secondary/50 p-4">
        <Gift className="size-6 text-primary" aria-hidden />
        <div className="min-w-0">
          <h2 className="font-extrabold">{base.modelName} starter pack</h2>
          <Link to="/collections/$slug" params={{ slug: "new-car-owner-essentials" }} className="inline-flex items-center gap-1 text-sm font-semibold text-primary">Shop new-car essentials <ArrowRight className="size-3.5" /></Link>
        </div>
      </section>

      <section className="mt-8 max-w-3xl border-t border-border pt-6">
        <h2 className="text-xl font-extrabold">{name} accessories FAQs</h2>
        <div className="mt-3 divide-y divide-border">{initial.faqs.map((f) => <details key={f.q} className="py-3"><summary className="cursor-pointer font-bold">{f.q}</summary><p className="mt-1 text-sm leading-relaxed text-muted-foreground">{f.a}</p></details>)}</div>
      </section>
    </div>
  );
}
