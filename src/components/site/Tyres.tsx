import { useMemo, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { ChevronDown, Search, ShieldCheck } from "lucide-react";
import type { TyreListing, TyreSnapshot } from "@/lib/tyres.functions";
import { cheapest, groupModels, makesFrom, priceRange, sizesForModel, sortListings, TIER_LABEL, tyreQuoteHref, tyreSizeSlug } from "@/lib/tyres";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { formatNaira } from "@/lib/format";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="relative flex flex-1 flex-col gap-1">
      <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">{label}</span>
      <span className="relative">
        {children}
        <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
      </span>
    </label>
  );
}

const selectClass =
  "h-12 w-full appearance-none rounded-xl border border-input bg-background px-3.5 pr-9 text-sm font-semibold text-foreground outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/30 disabled:cursor-not-allowed disabled:opacity-50";

/** Fitment-driven tyre finder: Make → Model → Year, or a direct tyre size. */
export function TyreFinder({ snap, className }: { snap: TyreSnapshot; className?: string }) {
  const navigate = useNavigate();
  const models = useMemo(() => groupModels(snap.fitments), [snap.fitments]);
  const makes = useMemo(() => makesFrom(snap.fitments), [snap.fitments]);
  const [makeSlug, setMakeSlug] = useState("");
  const [modelSlug, setModelSlug] = useState("");
  const [year, setYear] = useState("");
  const [sizeInput, setSizeInput] = useState("");
  const [sizeError, setSizeError] = useState("");

  const modelOptions = models.filter((m) => m.makeSlug === makeSlug);
  const model = modelOptions.find((m) => m.modelSlug === modelSlug);
  const years = model ? Array.from({ length: model.yearEnd - model.yearStart + 1 }, (_, i) => model.yearEnd - i) : [];

  return (
    <div className={cn("rounded-3xl border border-border bg-card p-5 shadow-sm sm:p-6", className)}>
      <h2 className="text-lg font-extrabold tracking-tight">Find tyres for your car</h2>
      <p className="mt-1 text-sm text-muted-foreground">Pick your car and we show only the sizes that actually fit it.</p>
      <form
        className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end"
        onSubmit={(e) => {
          e.preventDefault();
          if (!makeSlug || !modelSlug) return;
          void navigate({ to: "/car-tyres/$slug/$model", params: { slug: makeSlug, model: modelSlug }, search: year ? { year: Number(year) } : {} });
        }}
      >
        <Field label="Make">
          <select
            className={selectClass}
            value={makeSlug}
            onChange={(e) => {
              setMakeSlug(e.target.value);
              setModelSlug("");
              setYear("");
            }}
          >
            <option value="">Select make</option>
            {makes.map((m) => (
              <option key={m.slug} value={m.slug}>
                {m.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Model">
          <select
            className={selectClass}
            value={modelSlug}
            disabled={!makeSlug}
            onChange={(e) => {
              setModelSlug(e.target.value);
              setYear("");
            }}
          >
            <option value="">Select model</option>
            {modelOptions.map((m) => (
              <option key={m.modelSlug} value={m.modelSlug}>
                {m.modelName}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Year">
          <select className={selectClass} value={year} disabled={!modelSlug} onChange={(e) => setYear(e.target.value)}>
            <option value="">Any year</option>
            {years.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </Field>
        <Button type="submit" size="lg" disabled={!modelSlug} className="h-12 shrink-0 sm:min-w-40">
          Find tyres
        </Button>
      </form>

      <div className="my-4 flex items-center gap-3 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
        <span className="h-px flex-1 bg-border" />
        or enter tyre size
        <span className="h-px flex-1 bg-border" />
      </div>

      <form
        className="flex flex-col gap-3 sm:flex-row"
        onSubmit={(e) => {
          e.preventDefault();
          const slug = tyreSizeSlug(sizeInput);
          if (!slug || !snap.sizes.some((s) => s.slug === slug)) {
            setSizeError("We don't have that size listed yet — message us and we'll source it.");
            return;
          }
          setSizeError("");
          void navigate({ to: "/car-tyres/$slug", params: { slug } });
        }}
      >
        <div className="flex h-12 flex-1 items-center gap-2 rounded-xl border border-input bg-background px-3.5 focus-within:border-primary">
          <Search className="size-4 text-muted-foreground" />
          <input
            value={sizeInput}
            onChange={(e) => setSizeInput(e.target.value)}
            placeholder="e.g. 225/65 R17"
            aria-label="Tyre size"
            className="w-full bg-transparent text-sm font-semibold outline-none"
          />
        </div>
        <Button type="submit" size="lg" variant="secondary" className="h-12 shrink-0 sm:min-w-40">
          Check size
        </Button>
      </form>
      {sizeError ? <p className="mt-2 text-xs font-semibold text-destructive">{sizeError}</p> : null}
      <p className="mt-3 flex items-center gap-1.5 text-xs text-muted-foreground">
        <ShieldCheck className="size-3.5" /> The size is printed on your tyre sidewall, e.g. 225/65 R17.
      </p>
    </div>
  );
}

export function TyreCard({ t, vehicle }: { t: TyreListing; vehicle?: string }) {
  return (
    <div className="flex flex-col rounded-2xl border border-border bg-card p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <Link to="/car-tyres/$slug" params={{ slug: t.brandSlug }} className="text-sm font-extrabold tracking-tight hover:text-primary">
            {t.brandName}
          </Link>
          <div className="mt-0.5 text-xs font-semibold text-muted-foreground">
            <Link to="/car-tyres/$slug" params={{ slug: t.sizeSlug }} className="hover:text-foreground">
              {t.size}
            </Link>
            {t.origin ? ` · ${t.origin}` : ""}
            {t.warranty ? ` · ${t.warranty} warranty` : ""}
          </div>
        </div>
        <span className="shrink-0 rounded-full border border-border px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-muted-foreground">{TIER_LABEL[t.tier]}</span>
      </div>
      <div className="mt-3 text-base font-extrabold">{priceRange(t)}</div>
      <p className="text-[11px] font-medium text-muted-foreground">Indicative market price per tyre. Confirm today's price before ordering.</p>
      <a
        href={tyreQuoteHref(t, vehicle)}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-3 inline-flex h-11 items-center justify-center rounded-xl bg-primary px-4 text-sm font-bold text-primary-foreground transition-colors hover:bg-primary/90"
      >
        Get today's price
      </a>
    </div>
  );
}

export function TyreList({ items, vehicle }: { items: TyreListing[]; vehicle?: string }) {
  const sorted = sortListings(items);
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {sorted.map((t) => (
        <TyreCard key={t.id} t={t} {...(vehicle ? { vehicle } : {})} />
      ))}
    </div>
  );
}

export function SizeChips({ sizes }: { sizes: { size: string; slug: string }[] }) {
  return (
    <div className="flex flex-wrap gap-2">
      {sizes.map((s) => (
        <Link
          key={s.slug}
          to="/car-tyres/$slug"
          params={{ slug: s.slug }}
          className="rounded-full border border-border px-3.5 py-1.5 text-xs font-bold hover:border-foreground/40 hover:bg-muted"
        >
          {s.size}
        </Link>
      ))}
    </div>
  );
}

export function FromPrice({ items }: { items: TyreListing[] }) {
  const min = cheapest(items);
  if (!min) return null;
  return <span className="text-xs font-bold text-muted-foreground">from {formatNaira(min.priceFrom)}</span>;
}
