import { useState } from "react";
import { MessageCircle, RotateCcw } from "lucide-react";
import type { VehicleCategoryData } from "@/lib/vc";
import { formatNaira } from "@/lib/format";
import { SEAT_COLORS, matchesSeatColor } from "@/lib/seat-colors";
import { filterSeatCovers, seatCoverFaqs, seatCoverOptions } from "@/lib/seat-cover-shopping";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { EmptyState } from "./Shared";
import { ProductCard, ProductGrid } from "./ProductCard";
import { ProductComparison } from "./ProductComparison";
import { trackWhatsAppClick } from "@/lib/whatsapp-track";

const defaults = { colour: "all", fit: "all", budget: "all", sort: "recommended" };

/** Personalised shopping embedded in the single model page; all filters are local. */
export function SeatCoverVehiclePage({ data: d }: { data: VehicleCategoryData }) {
  const { vehicle: v, model } = d;
  const [filters, setFilters] = useState(defaults);
  const [expanded, setExpanded] = useState(false);
  const name = `${v.makeName} ${v.modelName}`;
  const options = seatCoverOptions(d);
  const visible = filterSeatCovers(options, filters);
  const colours = SEAT_COLORS.filter((c) => options.some(({ product }) => matchesSeatColor(product.name, c)));
  const update = (key: keyof typeof defaults, value: string) => { setFilters((previous) => ({ ...previous, [key]: value })); setExpanded(false); };
  const message = encodeURIComponent(`Hello Carfanzy, I’m looking for seat covers for my ${name}${v.year ? ` ${v.year}` : ""}. Please check year, trim, headrests and airbag compatibility using my front and rear seat photos. Please confirm stock, price and fitting options.`);
  return <>
    <h2 className="text-2xl font-extrabold">Seat Covers</h2>
    <p className="mt-3 max-w-3xl text-sm leading-relaxed text-muted-foreground">Compare real seat-cover photos, colours and prices for your {v.modelName}. Vehicle-listed sets come first; universal sets are not custom-made {name} patterns. Our record lists {model.seats} seats: confirm actual seating rows, headrests, rear splits and airbag openings before ordering.</p>
    {v.makeSlug === "toyota" && v.modelSlug === "camry" && d.specific.some((p) => p.compatibility.some((r) => /non-removable rear headrests/i.test(r.note ?? ""))) && <p className="mt-4 border-l-2 border-primary pl-3 text-sm font-semibold">The listed 2012–2017 Camry custom sets are designed for fixed (non-removable) rear headrests. Confirm your trim and seat layout; this does not establish fit for other years or removable rear headrests.</p>}
    <Button asChild className="mt-4"><a href={`https://wa.me/2348167386753?text=${message}`} onClick={() => trackWhatsAppClick({ source: "vehicle_fit_check", label: "seat-covers" })} target="_blank" rel="noopener noreferrer"><MessageCircle className="size-4" /> Check seat fit on WhatsApp</a></Button>
    {!visible.length ? <EmptyState title="No covers match these choices" description={`Try another colour, budget or fitment for your ${v.modelName}.`} action={<Button variant="outline" onClick={() => setFilters(defaults)}>Clear filters</Button>} /> : <>
      {(() => {
        let remaining = expanded ? Infinity : 4;
        return (["fits", "universal"] as const).map((group) => {
          const all = visible.filter((item) => item.fit === group);
          const items = all.slice(0, remaining);
          remaining -= items.length;
          if (!items.length) return null;
          return <div key={group} className="mt-8"><h3 className="mb-3 text-base font-bold">{group === "fits" ? "Vehicle-listed sets" : "Universal fit — confirm your seats"}</h3><ProductGrid>{items.map(({ product, fit }) => <ProductCard key={product.id} product={product} fit={fit} />)}</ProductGrid></div>;
        });
      })()}
      {visible.length > 4 && <Button variant="outline" className="mt-4" aria-expanded={expanded} onClick={() => setExpanded((value) => !value)}>{expanded ? "Show fewer" : `View all seat covers for ${v.modelName}`}</Button>}
    </>}
    <div className="mt-8 max-w-3xl divide-y divide-border">{seatCoverFaqs(d).map((f) => <details key={f.q} className="py-3"><summary className="cursor-pointer text-sm font-bold">{f.q}</summary><p className="mt-2 text-sm leading-relaxed text-muted-foreground">{f.a}</p></details>)}</div>
  </>;
}
