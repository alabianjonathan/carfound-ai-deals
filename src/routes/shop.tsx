import { createFileRoute, Link } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Search } from "lucide-react";
import { z } from "zod";
import { listProducts } from "@/lib/catalog.functions";
import { pageMeta } from "@/lib/seo";
import { useVehicle } from "@/lib/session";
import { ProductCard, ProductGrid } from "@/components/site/ProductCard";
import { Breadcrumbs, EmptyState, SectionHeading } from "@/components/site/Shared";
import { VehicleChip } from "@/components/site/Header";
import { cn } from "@/lib/utils";

const searchSchema = z.object({
  q: z.string().max(120).optional(),
  category: z.string().max(80).optional(),
  sort: z.enum(["relevance", "price_asc", "price_desc", "name"]).optional(),
});

const shopQuery = (s: z.infer<typeof searchSchema>) =>
  queryOptions({
    queryKey: ["shop", s],
    queryFn: () => listProducts({ data: { ...(s.q ? { q: s.q } : {}), ...(s.category ? { category: s.category } : {}), ...(s.sort ? { sort: s.sort } : {}) } }),
    staleTime: 60_000,
  });

export const Route = createFileRoute("/shop")({
  validateSearch: searchSchema,
  loaderDeps: ({ search }) => search,
  loader: ({ context, deps }) => context.queryClient.ensureQueryData(shopQuery(deps)),
  head: ({ match }) => {
    const q = match.search.q;
    return pageMeta({
      title: q ? `Search: ${q} — CarAccessories.ng` : "Shop All Car Accessories in Nigeria — CarAccessories.ng",
      description: "Browse every car accessory in our catalogue — seat covers, floor mats, safety kits, electronics and more. Filter by category and see what fits your car.",
      path: "/shop",
    });
  },
  component: ShopPage,
});

function ShopPage() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const { data } = useSuspenseQuery(shopQuery(search));
  const { vehicle } = useVehicle();
  const [q, setQ] = useState(search.q ?? "");
  const vehicleFilter = vehicle ? { makeId: vehicle.makeId, modelId: vehicle.modelId, year: vehicle.year } : null;

  // Client-side fit annotation uses the compat rows included on each product.
  const products = data.products
    .map((p) => ({ ...p, fit: vehicleFilter ? clientFit(p, vehicleFilter) : ("unknown" as const) }))
    .filter((p) => p.fit !== "not_compatible");

  return (
    <div className="container-page py-8">
      <Breadcrumbs items={[{ name: "Shop" }]} />
      <SectionHeading
        title={search.q ? `Results for “${search.q}”` : "All accessories"}
        description={`${products.length} products${vehicle ? ` that fit or are universal for your ${vehicle.makeName} ${vehicle.modelName}` : ""}.`}
        action={<VehicleChip />}
      />
      <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-center">
        <form
          className="flex h-11 flex-1 items-center gap-2 rounded-xl border border-input bg-background px-3 focus-within:border-primary"
          onSubmit={(e) => {
            e.preventDefault();
            void navigate({ search: (prev) => ({ ...prev, q: q.trim() || undefined }) });
          }}
        >
          <Search className="size-4 text-muted-foreground" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search seat covers, mats, chargers…" className="w-full bg-transparent text-sm outline-none" aria-label="Search products" />
        </form>
        <select
          value={search.sort ?? "relevance"}
          onChange={(e) => void navigate({ search: (prev) => ({ ...prev, sort: e.target.value as NonNullable<typeof search.sort> }) })}
          className="h-11 rounded-xl border border-input bg-background px-3 text-sm font-semibold outline-none"
          aria-label="Sort"
        >
          <option value="relevance">Best match</option>
          <option value="price_asc">Price: low to high</option>
          <option value="price_desc">Price: high to low</option>
          <option value="name">Name A–Z</option>
        </select>
      </div>
      <div className="mb-6 flex gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <Link to="/shop" search={{ ...search, category: undefined }} className={cn("shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-semibold", !search.category ? "border-ink bg-ink text-ink-foreground" : "border-border hover:border-foreground/40")}>
          All
        </Link>
        {data.categories.map((c) => (
          <Link key={c.id} to="/shop" search={{ ...search, category: c.slug }} className={cn("shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-semibold", search.category === c.slug ? "border-ink bg-ink text-ink-foreground" : "border-border hover:border-foreground/40")}>
            {c.name}
          </Link>
        ))}
      </div>
      {products.length === 0 ? (
        <EmptyState title="No products found" description="Try a different search term or category." />
      ) : (
        <ProductGrid>
          {products.map((p, i) => (
            <ProductCard key={p.id} product={p} fit={p.fit} priority={i < 4} />
          ))}
        </ProductGrid>
      )}
    </div>
  );
}

import type { FitVerdict, Product } from "@/lib/types";
/** Mirror of server fitVerdict for client-side re-filtering after the vehicle changes. */
export function clientFit(product: Product, v: { makeId: string; modelId: string | null; year: number | null }): FitVerdict {
  if (product.fitment_type === "universal") return "universal";
  const rows = product.compatibility;
  if (rows.length === 0) return "unknown";
  const makeRows = rows.filter((r) => r.make_id === v.makeId);
  if (makeRows.length === 0) return "not_compatible";
  if (product.fitment_type === "make_specific") return "fits";
  if (!v.modelId) return makeRows.some((r) => r.model_id == null) ? "fits" : "unknown";
  const modelRows = makeRows.filter((r) => r.model_id == null || r.model_id === v.modelId);
  if (modelRows.length === 0) return "not_compatible";
  if (v.year == null) return "fits";
  return modelRows.some((r) => (r.year_start == null || v.year! >= r.year_start) && (r.year_end == null || v.year! <= r.year_end)) ? "fits" : "not_compatible";
}
