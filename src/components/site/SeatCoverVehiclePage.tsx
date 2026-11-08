import { useEffect, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, Check, MapPin, MessageCircle, RotateCcw, ShieldCheck } from "lucide-react";
import type { VehicleCategoryData } from "@/lib/vc";
import { effectivePrice, formatNaira } from "@/lib/format";
import { SEAT_COLORS, matchesSeatColor } from "@/lib/seat-colors";
import { filterSeatCovers, seatCoverFaqs, seatCoverOptions } from "@/lib/seat-cover-shopping";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Breadcrumbs, EmptyState, Pagination, paginate } from "./Shared";
import { ProductCard } from "./ProductCard";
import { FitBadge } from "./FitBadge";
import { VehicleChip } from "./Header";
import { useVehicle } from "@/lib/session";
import { ProductComparison } from "./ProductComparison";
import { trackWhatsAppClick } from "@/lib/whatsapp-track";

const defaults = { colour: "all", fit: "all", budget: "all", sort: "recommended" };

export function SeatCoverVehiclePage({ data: d, page = 1 }: { data: VehicleCategoryData; page?: number }) {
  const { vehicle: v, model } = d;
  const navigate = useNavigate();
  const { setVehicle } = useVehicle();
  const [filters, setFilters] = useState(defaults);
  const [filtersOpen, setFiltersOpen] = useState(false);
  useEffect(() => { setVehicle(v); }, [v, setVehicle]);
  const name = `${v.year ? `${v.year} ` : ""}${v.makeName} ${v.modelName}`;
  const options = seatCoverOptions(d);
  const visible = filterSeatCovers(options, filters);
  const paged = paginate(visible, page, 12);
  const colours = SEAT_COLORS.filter((c) => options.some(({ product }) => matchesSeatColor(product.name, c)));
  const min = Math.min(...options.map(({ product }) => effectivePrice(product)));
  const faqs = seatCoverFaqs(d);
  const message = encodeURIComponent(`Hello Carfanzy, I’m looking for seat covers for my ${name}. Please ask me for my year and trim, plus front and rear seat photos, to check fit, headrests and airbag compatibility. My colour preference is ${colours.find((c) => c.slug === filters.colour)?.label ?? "not decided"}. Please confirm stock, price and fitting options.`);
  const related = [...d.otherVehicles].sort((a, b) => Number(b.label.startsWith(v.makeName)) - Number(a.label.startsWith(v.makeName)));
  const update = (key: keyof typeof defaults, value: string) => { setFilters((previous) => ({ ...previous, [key]: value })); void navigate({ to: "/$cat/$veh", params: { cat: "seat-covers", veh: `${v.makeSlug}-${v.modelSlug}${v.year ? `-${v.year}` : ""}` }, search: { page: undefined } }); };
  const isCamry = v.makeSlug === "toyota" && v.modelSlug === "camry";
  const trackFit = () => trackWhatsAppClick({ source: "vehicle_fit_check", label: "seat-covers" });

  return (
    <div className="container-page py-8">
      <Breadcrumbs items={[{ name: "Seat covers", to: "/seat-covers" }, { name: `${name} seat covers` }]} />
      <header className="border-b border-border pb-7">
        <div className="eyebrow mb-2">{v.makeName} / {v.modelName} / Seat covers</div>
        <h1 className="max-w-4xl text-3xl font-extrabold leading-tight sm:text-4xl">{name} Seat Covers in Nigeria</h1>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-muted-foreground">
          Give your {v.modelName} interior a look that suits you. Compare real seat-cover photos, colours and prices from {formatNaira(min)}.
          {d.specific.length ? " Vehicle-listed options come first, followed by universal sets to check against your seats." : ` These are universal sets to check for your ${v.modelName}, not custom-made ${name} covers.`}
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-semibold">
          <span className="flex items-center gap-1.5"><Check className="size-4 text-primary" /> {options.length} catalogue options</span>
          <span className="flex items-center gap-1.5"><ShieldCheck className="size-4 text-primary" /> Confirm seat & airbag compatibility</span>
          <span className="flex items-center gap-1.5"><MapPin className="size-4 text-primary" /> Inspect & pay in Ikeja</span>
        </div>
        {isCamry && d.specific.some((product) => product.compatibility.some((row) => /non-removable rear headrests/i.test(row.note ?? ""))) && <p className="mt-4 max-w-3xl border-l-2 border-primary pl-3 text-sm font-semibold">The listed 2012–2017 Camry custom sets are designed for fixed (non-removable) rear headrests. Confirm your trim and seat layout; this does not establish fit for other years or removable rear headrests.</p>}
        <Button asChild className="mt-4"><a href={`https://wa.me/2348167386753?text=${message}`} onClick={trackFit} target="_blank" rel="noopener noreferrer"><MessageCircle className="size-4" /> Check fit on WhatsApp</a></Button>
      </header>

      <div className="flex flex-wrap items-end gap-4 border-b border-border py-5">
        <div className="min-w-0 flex-1 sm:flex-none">
          <p className="mb-2 text-xs font-bold">Your car</p>
          <VehicleChip destination="seat-covers" />
        </div>
        {d.availableYears.length > 0 && (
          <div className="w-40">
            <p className="mb-2 text-xs font-bold">{v.modelName} year</p>
            <Select value={v.year ? String(v.year) : "all"} onValueChange={(year) => void navigate({ to: "/$cat/$veh", params: { cat: "seat-covers", veh: `${v.makeSlug}-${v.modelSlug}${year === "all" ? "" : `-${year}`}` } })}>
              <SelectTrigger aria-label="Choose vehicle year"><SelectValue /></SelectTrigger>
              <SelectContent><SelectItem value="all">All listed years</SelectItem>{d.availableYears.map((y) => <SelectItem key={y} value={String(y)}>{y}</SelectItem>)}</SelectContent>
            </Select>
          </div>
        )}
        <p className="max-w-sm text-xs leading-relaxed text-muted-foreground">{model.seats} seats in our vehicle record · Confirm your trim, headrests and rear-seat layout before ordering.</p>
      </div>

      {d.specific.length > 0 && <section className="mt-7"><h2 className="text-xl font-extrabold">Compare vehicle-listed sets</h2><ProductComparison products={d.specific} vehicle={v} /></section>}

      <div className="mt-7 grid gap-7 lg:grid-cols-[220px_minmax(0,1fr)]">
        <aside aria-label="Seat cover filters">
          <Button variant="outline" className="w-full justify-between lg:hidden" aria-expanded={filtersOpen} onClick={() => setFiltersOpen((open) => !open)}>Colour, budget & fitment filters <span>{filtersOpen ? "−" : "+"}</span></Button>
          <div className={`${filtersOpen ? "block" : "hidden"} space-y-5 pt-4 lg:block lg:pt-0`}>
          <div className="flex items-center justify-between"><h2 className="font-extrabold">Refine your options</h2><Button variant="ghost" size="icon" aria-label="Reset seat cover filters" title="Reset filters" onClick={() => setFilters(defaults)}><RotateCcw className="size-4" /></Button></div>
          <div>
            <p className="mb-2 text-xs font-bold">Colour</p>
            <Select value={filters.colour} onValueChange={(value) => update("colour", value)}>
              <SelectTrigger aria-label="Seat cover colour"><SelectValue /></SelectTrigger>
              <SelectContent><SelectItem value="all">All colours</SelectItem>{colours.map((c) => <SelectItem key={c.slug} value={c.slug}>{c.label}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div>
            <p className="mb-2 text-xs font-bold">Product budget</p>
            <Select value={filters.budget} onValueChange={(value) => update("budget", value)}>
              <SelectTrigger aria-label="Seat cover budget"><SelectValue /></SelectTrigger>
              <SelectContent><SelectItem value="all">Any price</SelectItem>{[75000, 100000, 150000, 200000].map((p) => <SelectItem key={p} value={String(p)}>Up to {formatNaira(p)}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div>
            <p className="mb-2 text-xs font-bold">Fitment</p>
            <Select value={filters.fit} onValueChange={(value) => update("fit", value)}>
              <SelectTrigger aria-label="Seat cover fitment"><SelectValue /></SelectTrigger>
              <SelectContent><SelectItem value="all">All options</SelectItem>{d.specific.length > 0 && <SelectItem value="fits">Vehicle-listed fit</SelectItem>}{d.universal.length > 0 && <SelectItem value="universal">Universal — check seats</SelectItem>}</SelectContent>
            </Select>
          </div>
          <div className="border-t border-border pt-5">
            <h3 className="text-sm font-bold">Check your {v.modelName}</h3>
            <ul className="mt-3 space-y-2 text-xs leading-relaxed text-muted-foreground">
              <li>Year, trim and actual seating rows</li><li>Headrests, rear split and armrest</li><li>Side airbags and child-seat anchors</li><li>Seat belts and adjustment controls</li>
            </ul>
            <Button asChild className="mt-4 h-auto w-full whitespace-normal py-2.5 text-xs"><a href={`https://wa.me/2348167386753?text=${message}`} onClick={trackFit} target="_blank" rel="noopener noreferrer"><MessageCircle className="size-4 shrink-0" /> Check my {v.modelName} seats</a></Button>
          </div>
          </div>
        </aside>

        <section aria-label={`${name} seat cover products`} className="min-w-0">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div><h2 className="text-lg font-extrabold">Seat covers for your {v.modelName}</h2><p aria-live="polite" className="mt-1 text-xs text-muted-foreground">{visible.length} of {options.length} options</p></div>
            <Select value={filters.sort} onValueChange={(value) => update("sort", value)}><SelectTrigger className="w-44" aria-label="Sort seat covers"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="recommended">Vehicle-listed first</SelectItem><SelectItem value="price-low">Price: low to high</SelectItem><SelectItem value="price-high">Price: high to low</SelectItem></SelectContent></Select>
          </div>
          {!visible.length ? <EmptyState title="No covers match these choices" description={`Try another colour or budget for your ${v.modelName}.`} action={<Button variant="outline" onClick={() => setFilters(defaults)}>Clear filters</Button>} /> : (
            <>
              {(["fits", "universal"] as const).map((group) => {
                const items = paged.items.filter((item) => item.fit === group);
                if (!items.length) return null;
                return <section key={group} className="mb-8">
                  <h3 className="mb-2 text-base font-extrabold">{group === "fits" ? "Vehicle-listed sets" : "Universal options — confirm your seats"}</h3>
                  {group === "universal" && <p className="mb-4 text-xs leading-relaxed text-muted-foreground">These are not custom-made {v.modelName} patterns. Confirm year, trim, headrests, rear bench, seat belts and airbag openings using front and rear seat photos before ordering.</p>}
                  <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3">{items.map(({ product, fit }, i) => <div key={product.id} className="flex min-w-0 flex-col gap-2"><FitBadge fit={fit} vehicleSelected className="self-start" /><ProductCard product={product} fit={fit} priority={paged.page === 1 && i === 0} className="flex-1" /></div>)}</div>
                </section>;
              })}
              <Pagination page={paged.page} pages={paged.pages} />
            </>
          )}
        </section>
      </div>

      <section className="mt-14 border-y border-border py-8">
        <h2 className="text-xl font-extrabold">Choosing covers for your {name}</h2>
        <div className="mt-5 grid gap-7 md:grid-cols-3">
          <div><h3 className="text-sm font-bold">Start with the seats, not just the badge</h3><p className="mt-2 text-sm leading-relaxed text-muted-foreground">A {v.makeName} badge alone does not confirm fit. Share photos of your {v.modelName}’s front seats and rear bench, plus its year and trim. {model.seats >= 7 ? "Check third-row coverage and access as well as the front and middle rows." : "Check rear armrest openings, split-folding sections and headrest shapes."}</p></div>
          <div><h3 className="text-sm font-bold">Compare the actual finish</h3><p className="mt-2 text-sm leading-relaxed text-muted-foreground">Look at each listing’s material description, stitching and included pieces. Match the colour to your {v.modelName} dashboard and door trim. Product photos are real catalogue images, not previews of a made-to-order interior.</p></div>
          <div><h3 className="text-sm font-bold">Inspect in Ikeja</h3><p className="mt-2 text-sm leading-relaxed text-muted-foreground">Carfanzy Accessories, 98 Awolowo Way, Ikeja (Opposite MAN House, Adjacent SLOT HQ), Lagos. Confirm stock and fitting on WhatsApp: 0816 738 6753. Lagos home delivery and waybill outside Lagos are available by arrangement.</p></div>
        </div>
      </section>
      <section className="mt-10 max-w-3xl"><h2 className="text-xl font-extrabold">{v.makeName} {v.modelName} seat-cover questions</h2><div className="mt-4 divide-y divide-border">{faqs.map((f) => <details key={f.q} className="py-4"><summary className="cursor-pointer text-sm font-bold">{f.q}</summary><p className="mt-2 text-sm leading-relaxed text-muted-foreground">{f.a}</p></details>)}</div></section>
      <section className="mt-10 border-t border-border pt-7"><h2 className="text-lg font-extrabold">Shop another car or explore your {v.modelName}</h2><div className="mt-4 flex flex-wrap gap-3">{related.map((o) => { const [, cat, veh] = o.path.split("/"); return cat && veh ? <Button key={o.path} asChild variant="outline"><Link to="/$cat/$veh" params={{ cat, veh }}>{o.label}<ArrowRight className="size-3.5" /></Link></Button> : null; })}<Button asChild variant="outline"><Link to="/$slug" params={{ slug: `${v.makeSlug}-${v.modelSlug}-accessories` }}>All {v.modelName} accessories <ArrowRight className="size-3.5" /></Link></Button></div></section>
    </div>
  );
}