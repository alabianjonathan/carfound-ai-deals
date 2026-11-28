import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, Sparkles } from "lucide-react";
import type { VehiclePageData } from "@/lib/catalog.functions";
import { useVehicle } from "@/lib/session";
import { formatNaira, effectivePrice } from "@/lib/format";
import { universalFitNote } from "@/lib/vc";
import { modelPageYear, vehicleCategorySections } from "@/lib/vehicle-consolidation";
import type { VehicleSelection } from "@/lib/types";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { SeatCoverVehiclePage } from "./SeatCoverVehiclePage";
import { ProductComparison } from "./ProductComparison";
import { Button } from "@/components/ui/button";
import { ProductCard, ProductGrid } from "./ProductCard";
import { Breadcrumbs, SectionHeading } from "./Shared";

export function vehicleFaqs(d: VehiclePageData) {
  const { vehicle, model, specific, universal, categoryCounts } = d;
  const name = `${vehicle.makeName} ${vehicle.modelName}`;
  const cheapest = [...specific, ...universal].sort((a, b) => effectivePrice(a) - effectivePrice(b))[0];
  const seat = categoryCounts.find((c) => c.category.slug === "seat-covers");
  const mats = specific.filter((p) => p.category_slug === "car-floor-mats");
  const faqs: { q: string; a: string }[] = [
    {
      q: `What accessories are available for the ${name}?`,
      a: `We currently list ${specific.length + universal.length} accessories that fit the ${name}: ${specific.length} listed for ${vehicle.makeName} ${vehicle.modelName}${specific.length ? "" : " (none yet)"} and ${universal.length} universal-fit items across ${categoryCounts.length} categories including ${categoryCounts
        .slice(0, 4)
        .map((c) => c.category.name.toLowerCase())
        .join(", ")}.`,
    },
  ];
  if (mats.length) faqs.push({ q: `Are there custom floor mats for the ${name}?`, a: `Yes. ${mats.map((m) => `${m.name} (${formatNaira(effectivePrice(m))})`).join("; ")}. These have recorded fitment for ${vehicle.makeName} ${vehicle.modelName} in our database.` });
  if (seat) faqs.push({ q: `Do seat covers fit the ${name}?`, a: `${seat.count} seat cover options are available. ${model.seats >= 7 ? "As a 7-seater, look for the SUV/Jeep 7-seater sets which are made for larger vehicles." : "Most are full-coverage universal sets; confirm your seat configuration and any airbag requirements before ordering."}` });
  if (cheapest) faqs.push({ q: `What is the cheapest accessory for the ${name}?`, a: `${cheapest.name} at ${formatNaira(effectivePrice(cheapest))}.` });
  faqs.push({ q: `How do I know if an accessory fits my ${vehicle.modelName}?`, a: `Every product shows a fitment badge: “Fits your car” means our compatibility data lists your ${vehicle.makeName}${vehicle.year ? ` ${vehicle.year}` : ""} ${vehicle.modelName}; “Universal fit” means it works across most cars but you should confirm specifications; we never claim compatibility we can't back with data.` });
  return faqs;
}

export function VehiclePageView({ data }: { data: VehiclePageData; path: string }) {
  const { vehicle: baseVehicle, model, specific, universal, relatedModels, categoryCounts } = data;
  const thin = data.modelSpecificCount < 3;
  const { vehicle: saved, setVehicle } = useVehicle();
  const [year, setYear] = useState<number | null>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const initialYear = saved?.modelId === baseVehicle.modelId ? saved.year : null;
    setYear(modelPageYear(data.modelSpecificCount, initialYear != null && initialYear >= model.year_start && initialYear <= model.year_end ? initialYear : null));
    setReady(true);
    // Initial session preference only; subsequent selection is local to this page.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [baseVehicle.modelId]);
  const selectedYear = modelPageYear(data.modelSpecificCount, year);
  const vehicle = { ...baseVehicle, year: selectedYear };
  useEffect(() => { if (ready) setVehicle({ ...baseVehicle, year: selectedYear }); }, [baseVehicle, selectedYear, ready, setVehicle]);
  const name = `${baseVehicle.makeName} ${baseVehicle.modelName}`;
  const categories = categoryCounts.map(({ category }) => category);
  const sections = vehicleCategorySections([...specific, ...universal], categories, vehicle);
  const years = Array.from({ length: model.year_end - model.year_start + 1 }, (_, i) => model.year_end - i);
  const faqs = vehicleFaqs({ ...data, vehicle });
  return (
    <div className="container-page py-8">
      <Breadcrumbs items={[{ name: "Vehicles", to: "/vehicles" }, { name }]} />
      <header className="border-b border-border pb-8">
        <div className="eyebrow mb-2">{baseVehicle.makeName} / {baseVehicle.modelName}</div>
        <h1 className="text-3xl font-extrabold sm:text-4xl">{name} Accessories in Nigeria</h1>
        <p className="mt-3 max-w-3xl text-muted-foreground">Compare seat covers, floor mats, electronics and everyday essentials for your {baseVehicle.modelName}. Vehicle-listed products and universal-fit options are shown separately; {thin ? "confirm your actual trim and product compatibility before ordering." : "check recorded year ranges and your actual trim before ordering."}</p>
        <div className="mt-5 flex flex-wrap items-end gap-4">
          {!thin && <div className="w-48"><p className="mb-2 text-xs font-bold">Choose your year</p><Select value={selectedYear == null ? "all" : String(selectedYear)} onValueChange={(value) => setYear(value === "all" ? null : Number(value))}><SelectTrigger aria-label="Choose vehicle year"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">All listed years</SelectItem>{years.map((y) => <SelectItem key={y} value={String(y)}>{y}</SelectItem>)}</SelectContent></Select></div>}
          <Button asChild><Link to="/assistant" search={{}}><Sparkles className="size-4" /> Get AI recommendations</Link></Button>
          <Button asChild variant="outline"><Link to="/budget">Shop within a budget</Link></Button>
        </div>
        <p className="mt-4 text-xs text-muted-foreground">{model.seats} seats in our vehicle record{!thin && <> · {model.year_start}–{model.year_end}</>} · Confirm your trim and actual seat layout.</p>
      </header>
      <nav aria-label="Accessory categories" className="flex flex-wrap gap-2 border-b border-border py-5">{sections.map(({ category }) => <Button asChild variant="outline" size="sm" key={category.id}><a href={`#${category.slug}`}>{category.name}</a></Button>)}</nav>
      <div className="mt-10 space-y-14">
        {sections.map((section) => section.category.slug === "seat-covers" ? <section id="seat-covers" key={`seat-${selectedYear}`} className="scroll-mt-24"><SeatCoverVehiclePage data={{ ...section, vehicle, model, otherCategories: [], otherVehicles: [], hasYearBounds: false, availableYears: [] }} /></section> : <VehicleProductSection key={`${section.category.id}-${selectedYear}`} section={section} vehicle={vehicle} />)}
      </div>
      <section className="mt-14 grid gap-10 border-t border-border pt-8 lg:grid-cols-2">
        <div><h2 className="text-2xl font-extrabold">{name} accessories FAQs</h2><dl className="mt-4 divide-y divide-border">{faqs.map((f) => <div key={f.q} className="py-4"><dt className="font-bold">{f.q}</dt><dd className="mt-1 text-sm leading-relaxed text-muted-foreground">{f.a}</dd></div>)}</dl></div>
        <div><h2 className="text-2xl font-extrabold">Related models</h2><ul className="mt-4 space-y-2">{relatedModels.map((m) => <li key={m.id}><Link to="/$slug" params={{ slug: `${m.makeSlug}-${m.slug}-accessories` }} search={{}} className="flex items-center justify-between rounded-lg border border-border px-4 py-3 text-sm font-semibold hover:text-primary">{m.makeName} {m.name} accessories <ArrowRight className="size-4" /></Link></li>)}</ul></div>
      </section>
    </div>
  );
}

/** Model-page sections render at most this many cards until the shopper expands them (no new URL). */
export const MODEL_SECTION_LIMIT = 8;

function VehicleProductSection({ section, vehicle }: { section: ReturnType<typeof vehicleCategorySections>[number]; vehicle: VehicleSelection }) {
  const [expanded, setExpanded] = useState(false);
  const { category, specific, universal } = section;
  const shownSpecific = expanded ? specific : specific.slice(0, MODEL_SECTION_LIMIT);
  const shownUniversal = expanded ? universal : universal.slice(0, Math.max(0, MODEL_SECTION_LIMIT - shownSpecific.length));
  const total = specific.length + universal.length;
  return <section id={category.slug} className="scroll-mt-24">
    <SectionHeading title={category.name} description={`Compare ${category.name.toLowerCase()} for your ${vehicle.makeName} ${vehicle.modelName}.`} />
    {specific.length > 0 && <><h3 className="mb-4 text-base font-bold">Vehicle-listed options</h3>{category.slug === "car-floor-mats" && <ProductComparison products={specific} vehicle={vehicle} />}<ProductGrid>{shownSpecific.map((p) => <ProductCard key={p.id} product={p} fit="fits" />)}</ProductGrid></>}
    {shownUniversal.length > 0 && <div className={specific.length ? "mt-8" : ""}><h3 className="text-base font-bold">Universal fit</h3><p className="mb-4 mt-2 text-sm text-muted-foreground">{universalFitNote(category.slug)}</p><ProductGrid>{shownUniversal.map((p) => <ProductCard key={p.id} product={p} fit="universal" />)}</ProductGrid></div>}
    {total > MODEL_SECTION_LIMIT && <Button variant="outline" className="mt-4" aria-expanded={expanded} onClick={() => setExpanded((value) => !value)}>{expanded ? "Show fewer" : `View all ${category.name.toLowerCase()} for ${vehicle.modelName}`}</Button>}
  </section>;
}
