import { Link } from "@tanstack/react-router";
import { ArrowRight, ShoppingBag, Sparkles } from "lucide-react";
import type { RecommendationResult } from "@/lib/types";
import { effectivePrice, formatNaira, vehicleLabel } from "@/lib/format";
import { useCart } from "@/lib/session";
import { Button } from "@/components/ui/button";
import { FitBadge } from "./FitBadge";
import { EmptyState, Skeleton } from "./Shared";

export function RecommendationSkeleton() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-20 w-full" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-72" />
        ))}
      </div>
    </div>
  );
}

export function RecommendationResults({
  result,
  title,
  addAllLabel = "Add All to Cart",
  groupLabels,
}: {
  result: RecommendationResult;
  title?: string;
  addAllLabel?: string;
  groupLabels?: Partial<Record<string, string>>;
}) {
  const { addItems, addOne, adding } = useCart();
  if (result.noMatch) {
    return (
      <EmptyState
        title="No matching products in our catalogue yet"
        description={result.intro}
        action={
          <Button asChild variant="outline">
            <Link to="/shop">Browse all products</Link>
          </Button>
        }
      />
    );
  }
  return (
    <div className="space-y-8">
      <div className="surface-panel flex flex-col gap-4 p-5 sm:flex-row sm:items-start sm:justify-between sm:p-6">
        <div className="flex gap-3">
          <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary">
            <Sparkles className="size-4" />
          </span>
          <div>
            {title && <h2 className="text-lg font-extrabold tracking-tight">{title}</h2>}
            <p className="text-sm leading-relaxed text-foreground/85">{result.intro}</p>
            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
              {result.vehicle && <span>Vehicle: <b className="text-foreground">{vehicleLabel(result.vehicle)}</b></span>}
              {result.useCase && <span>Use case: <b className="text-foreground">{result.useCase.replace("-", " ")}</b></span>}
              <span>{result.items.length} products</span>
            </div>
          </div>
        </div>
        {result.mode === "options" ? (
          <div className="shrink-0 rounded-xl bg-secondary p-4 sm:min-w-56">
            <div className="flex items-baseline justify-between gap-4 text-sm">
              <span className="text-muted-foreground">From</span>
              <span className="text-lg font-extrabold">{formatNaira(Math.min(...result.items.map((i) => effectivePrice(i.product))))}</span>
            </div>
            {result.budget != null && (
              <div className="mt-1 flex items-baseline justify-between gap-4 text-xs text-muted-foreground">
                <span>Your budget</span>
                <span>{formatNaira(result.budget)}</span>
              </div>
            )}
            <p className="mt-2 text-xs text-muted-foreground">These are alternatives — pick the one you like and add it to your cart.</p>
          </div>
        ) : (
          <div className="shrink-0 rounded-xl bg-secondary p-4 sm:min-w-56">
            <div className="flex items-baseline justify-between gap-4 text-sm">
              <span className="text-muted-foreground">Total</span>
              <span className="text-lg font-extrabold">{formatNaira(result.total)}</span>
            </div>
            {result.budget != null && (
              <>
                <div className="mt-1 flex items-baseline justify-between gap-4 text-xs text-muted-foreground">
                  <span>Budget</span>
                  <span>{formatNaira(result.budget)}</span>
                </div>
                <div className="flex items-baseline justify-between gap-4 text-xs">
                  <span className="text-muted-foreground">Remaining</span>
                  <span className="font-bold text-success">{formatNaira(result.remaining ?? 0)}</span>
                </div>
              </>
            )}
            <Button className="mt-3 w-full" disabled={adding} onClick={() => addItems(result.items.map((i) => ({ productId: i.product.id, quantity: 1 })))}>
              <ShoppingBag className="size-4" /> {addAllLabel}
            </Button>
          </div>
        )}
      </div>

      {result.groups.map((g) => (
        <section key={g.name}>
          <h3 className="mb-3 flex items-center gap-2 text-base font-extrabold tracking-tight">
            {groupLabels?.[g.name] ?? g.name}
            <span className="rounded-full bg-secondary px-2 py-0.5 text-[11px] font-bold text-muted-foreground">{g.items.length}</span>
          </h3>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {g.items.map((it) => (
              <article key={it.product.id} className="surface-card surface-card-hover flex gap-4 p-3.5">
                <Link to="/product/$slug" params={{ slug: it.product.slug }} className="block size-28 shrink-0 overflow-hidden rounded-lg bg-secondary sm:size-32">
                  {it.product.image && <img src={it.product.image} alt={it.product.name} loading="lazy" className="size-full object-cover" />}
                </Link>
                <div className="flex min-w-0 flex-1 flex-col">
                  <FitBadge fit={it.fit} product={it.product} className="mb-1.5 self-start" />
                  <Link to="/product/$slug" params={{ slug: it.product.slug }} className="line-clamp-2 text-sm font-bold leading-snug hover:text-primary">
                    {it.product.name}
                  </Link>
                  <p className="mt-1 line-clamp-3 text-xs leading-relaxed text-muted-foreground">{it.reason}</p>
                  <div className="mt-auto flex items-center justify-between gap-2 pt-2">
                    <span className="text-sm font-extrabold">{formatNaira(effectivePrice(it.product))}</span>
                    <Button size="sm" variant="ink" className="h-8" disabled={adding} onClick={() => addOne(it.product.id)}>
                      Add to Cart
                    </Button>
                  </div>
                </div>
              </article>
            ))}
          </div>
          {(() => {
            const cats = new Map<string, string>();
            for (const it of g.items) if (it.product.category_slug && it.product.category_name) cats.set(it.product.category_slug, it.product.category_name);
            if (!cats.size) return null;
            return (
              <div className="mt-3 flex flex-wrap gap-2">
                {[...cats].map(([slug, name]) => (
                  <Link
                    key={slug}
                    to="/$slug"
                    params={{ slug }}
                    className="inline-flex items-center gap-1 rounded-full border border-border bg-background px-3 py-1.5 text-xs font-bold text-foreground hover:border-primary hover:text-primary"
                  >
                    More {name.toLowerCase()} <ArrowRight className="size-3" />
                  </Link>
                ))}
              </div>
            );
          })()}
        </section>
      ))}
    </div>
  );
}
