import { useEffect } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, Sparkles } from "lucide-react";
import type { VehiclePageData } from "@/lib/catalog.functions";
import { useVehicle } from "@/lib/session";
import { formatNaira, effectivePrice } from "@/lib/format";
import { vcPath } from "@/lib/vc";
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
      a: `We currently list ${specific.length + universal.length} accessories that fit the ${name}: ${specific.length} made specifically for ${vehicle.makeName}${specific.length ? "" : " (none yet)"} and ${universal.length} universal-fit items across ${categoryCounts.length} categories including ${categoryCounts
        .slice(0, 4)
        .map((c) => c.category.name.toLowerCase())
        .join(", ")}.`,
    },
  ];
  if (mats.length) faqs.push({ q: `Are there custom floor mats for the ${name}?`, a: `Yes. ${mats.map((m) => `${m.name} (${formatNaira(effectivePrice(m))})`).join("; ")}. These are listed as ${vehicle.makeName}-specific fitment in our database.` });
  if (seat) faqs.push({ q: `Do seat covers fit the ${name}?`, a: `${seat.count} seat cover options are available. ${model.seats >= 7 ? "As a 7-seater, look for the SUV/Jeep 7-seater sets which are made for larger vehicles." : "Most are full-coverage universal sets; confirm your seat configuration and any airbag requirements before ordering."}` });
  if (cheapest) faqs.push({ q: `What is the cheapest accessory for the ${name}?`, a: `${cheapest.name} at ${formatNaira(effectivePrice(cheapest))}.` });
  faqs.push({ q: `How do I know if an accessory fits my ${vehicle.modelName}?`, a: `Every product shows a fitment badge: “Fits your car” means our compatibility data lists your ${vehicle.makeName}${vehicle.year ? ` ${vehicle.year}` : ""} ${vehicle.modelName}; “Universal fit” means it works across most cars but you should confirm specifications; we never claim compatibility we can't back with data.` });
  return faqs;
}

export function VehiclePageView({ data }: { data: VehiclePageData; path: string }) {
  const { vehicle, model, specific, universal, essentials, popular, relatedModels, categoryCounts } = data;
  const { setVehicle } = useVehicle();
  const name = `${vehicle.year ? vehicle.year + " " : ""}${vehicle.makeName} ${vehicle.modelName}`;
  const faqs = vehicleFaqs(data);

  // Remember this vehicle for the session when landing here.
  useEffect(() => {
    setVehicle(vehicle);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [vehicle.modelId, vehicle.year]);

  const years: number[] = [];
  for (let y = model.year_end; y >= model.year_start; y--) years.push(y);

  return (
    <div className="container-page py-8">
      <Breadcrumbs items={[{ name: "Vehicles", to: "/vehicles" }, { name: vehicle.makeName, to: "/vehicles" }, ...(vehicle.year ? [{ name: `${vehicle.makeName} ${vehicle.modelName}`, to: `/${vehicle.makeSlug}-${vehicle.modelSlug}-accessories` }] : []), { name: vehicle.year ? String(vehicle.year) : vehicle.modelName }]} />
      <header className="grid gap-6 lg:grid-cols-[1.4fr_1fr] lg:items-end">
        <div>
          <div className="eyebrow mb-2">Shopping for: {name}</div>
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl">{name} Accessories in Nigeria</h1>
          <p className="mt-3 max-w-2xl text-muted-foreground">
            {specific.length + universal.length} accessories that fit the {vehicle.makeName} {vehicle.modelName}
            {vehicle.year ? ` (${vehicle.year})` : ""} — {specific.length} made for {vehicle.makeName} and {universal.length} universal-fit items, with real Naira prices and fitment checked against our database.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <Button asChild>
              <Link to="/assistant" search={{}}>
                <Sparkles className="size-4" /> Get AI recommendations
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link to="/budget">Shop within a budget</Link>
            </Button>
            <Button asChild variant="outline">
              <Link to="/new-car">New-car starter pack</Link>
            </Button>
          </div>
        </div>
        <div className="surface-card p-4">
          <div className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Choose your year</div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {years.map((y) => (
              <Link
                key={y}
                to="/$make/$model/$year/accessories"
                params={{ make: vehicle.makeSlug, model: vehicle.modelSlug, year: String(y) }}
                className={y === vehicle.year ? "rounded-md bg-ink px-2 py-1 text-xs font-bold text-ink-foreground" : "rounded-md border border-border px-2 py-1 text-xs font-semibold hover:border-foreground/40"}
              >
                {y}
              </Link>
            ))}
          </div>
          <p className="mt-3 text-xs text-muted-foreground">
            {model.body_type === "suv" ? "SUV" : model.body_type.charAt(0).toUpperCase() + model.body_type.slice(1)} · {model.seats} seats · {model.year_start}–{model.year_end}
          </p>
        </div>
      </header>

      {specific.length > 0 && (
        <section className="mt-14">
          <SectionHeading eyebrow="Vehicle-specific" title={`Made for the ${vehicle.makeName} ${vehicle.modelName}`} description="Fitment data in our database lists these for your vehicle." />
          <ProductGrid>
            {specific.slice(0, 8).map((p, i) => (
              <ProductCard key={p.id} product={p} fit="fits" priority={i < 1} />
            ))}
          </ProductGrid>
        </section>
      )}

      {essentials.length > 0 && (
        <section className="mt-14">
          <SectionHeading eyebrow="Recommended essentials" title={`Essentials every ${vehicle.modelName} owner should have`} />
          <ProductGrid>
            {essentials.map((p) => (
              <ProductCard key={p.id} product={p} fit={p.fitment_type === "universal" ? "universal" : "fits"} />
            ))}
          </ProductGrid>
        </section>
      )}

      {popular.length > 0 && (
        <section className="mt-14">
          <SectionHeading eyebrow="Popular" title={`Popular accessories for ${vehicle.makeName} ${vehicle.modelName} drivers`} />
          <ProductGrid>
            {popular.map((p) => (
              <ProductCard key={p.id} product={p} fit={p.fitment_type === "universal" ? "universal" : "fits"} />
            ))}
          </ProductGrid>
        </section>
      )}

      <section className="mt-14">
        <SectionHeading
          eyebrow="Browse"
          title="Compatible products by category"
          action={
            <Button asChild variant="outline">
              <Link to="/shop">View all compatible <ArrowRight className="size-4" /></Link>
            </Button>
          }
        />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {categoryCounts.map(({ category, count }) => {
            // Vehicle × category combo pages are the crawlable SEO landing pages;
            // fall back to the plain category page when no combo page exists.
            const combo = vcPath(category.slug, { makeSlug: vehicle.makeSlug, modelSlug: vehicle.modelSlug });
            const label = (
              <>
                <span className="text-sm font-bold">{category.name}</span>
                <span className="rounded-full bg-secondary px-2 py-0.5 text-xs font-bold text-muted-foreground">{count}</span>
              </>
            );
            const cls = "surface-card surface-card-hover flex items-center justify-between p-4";
            return combo ? (
              <Link key={category.id} to="/$cat/$veh" params={{ cat: combo.split("/")[1]!, veh: combo.split("/")[2]! }} className={cls}>
                {label}
              </Link>
            ) : (
              <Link key={category.id} to="/$slug" params={{ slug: category.slug }} className={cls}>
                {label}
              </Link>
            );
          })}
        </div>
      </section>

      <section className="mt-14 grid gap-10 lg:grid-cols-[1.4fr_1fr]">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight">{vehicle.makeName} {vehicle.modelName} accessories FAQs</h2>
          <dl className="mt-4 divide-y divide-border">
            {faqs.map((f) => (
              <div key={f.q} className="py-4">
                <dt className="font-bold">{f.q}</dt>
                <dd className="mt-1 text-sm leading-relaxed text-muted-foreground">{f.a}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight">Related models</h2>
          <ul className="mt-4 space-y-2">
            {relatedModels.map((m) => (
              <li key={m.id}>
                <Link to="/$slug" params={{ slug: `${m.makeSlug}-${m.slug}-accessories` }} className="flex items-center justify-between rounded-xl border border-border px-4 py-3 text-sm font-semibold hover:border-primary hover:text-primary">
                  {m.makeName} {m.name} accessories <ArrowRight className="size-4" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
