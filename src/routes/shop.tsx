import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Search } from "lucide-react";
import { z } from "zod";
import { listProducts } from "@/lib/catalog.functions";
import { loadSeo, seoMeta, seoTextFor } from "@/lib/seo-pages";
import { useVehicle } from "@/lib/session";
import { ProductCard, ProductGrid } from "@/components/site/ProductCard";
import { Breadcrumbs, EmptyState, Pagination, paginate, SectionHeading } from "@/components/site/Shared";
import { VehicleChip } from "@/components/site/Header";
import { cn } from "@/lib/utils";
import { clientFit, sevenSeaterVisible } from "@/lib/fit";

const searchSchema = z.object({
  q: z.string().max(120).optional(),
  category: z.string().max(80).optional(),
  sort: z.enum(["relevance", "price_asc", "price_desc", "name"]).optional(),
  page: z.number().int().min(1).optional(),
});

const shopQuery = (s: z.infer<typeof searchSchema>) =>
  queryOptions({
    queryKey: ["shop", s.q, s.category, s.sort],
    queryFn: () => listProducts({ data: { ...(s.q ? { q: s.q } : {}), ...(s.category ? { category: s.category } : {}), ...(s.sort ? { sort: s.sort } : {}) } }),
    staleTime: 60_000,
  });

export const Route = createFileRoute("/shop")({
  validateSearch: searchSchema,
  loaderDeps: ({ search }) => ({ q: search.q, category: search.category, sort: search.sort, page: search.page }),
  loader: ({ context, deps }) => {
    // Filtered listings duplicate the clean category pages (/seat-covers). Send crawlers and
    // shoppers to the canonical URL instead of indexing /shop?category=... variants.
    if (deps.category) {
      throw redirect({ to: "/$slug", params: { slug: deps.category }, search: deps.page && deps.page > 1 ? { page: deps.page } : {}, statusCode: 301 });
    }
    return (async () => {
      await context.queryClient.ensureQueryData(shopQuery({ ...(deps.q ? { q: deps.q } : {}), ...(deps.sort ? { sort: deps.sort } : {}) }));
      return { seo: await loadSeo(context) };
    })();
  },
  head: ({ match, loaderData }) => {
    const q = match.search.q;
    const page = match.search.page ?? 1;
    const filtered = !!q || !!match.search.sort;
    const text = seoTextFor(loaderData?.seo, "shop");
    const base = q
      ? { ...seoMeta(loaderData?.seo, "shop"), meta: seoMeta(loaderData?.seo, "shop").meta.map((m) => (m['title'] ? { title: `Search: ${q} — CarAccessories.ng` } : m)) }
      : page > 1
        ? { ...seoMeta(loaderData?.seo, "shop"), meta: seoMeta(loaderData?.seo, "shop").meta.map((m) => (m['title'] ? { title: `${text.title} — Page ${page}` } : m)) }
        : seoMeta(loaderData?.seo, "shop");
    // Search / sort variants: keep the links crawlable but out of the index (canonical stays /shop).
    return filtered ? { ...base, meta: [...base.meta, { name: "robots", content: "noindex,follow" }] } : base;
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
    .filter((p) => sevenSeaterVisible(p, !!vehicleFilter, search.q))
    .map((p) => ({ ...p, fit: vehicleFilter ? clientFit(p, vehicleFilter) : ("unknown" as const) }))
    .filter((p) => p.fit !== "not_compatible");
  const paged = paginate(products, search.page ?? 1);
  const goPage = (page: number) => {
    void navigate({ search: (prev) => ({ ...prev, page: page > 1 ? page : undefined }), resetScroll: true });
  };

  return (
    <div className="container-page py-8">
      <Breadcrumbs items={[{ name: "Shop" }]} />
      <SectionHeading
        as="h1"
        title={search.q ? `Results for “${search.q}”` : "All accessories"}
        description={`${products.length} products${vehicle ? ` that fit or are universal for your ${vehicle.makeName} ${vehicle.modelName}` : ""}${paged.pages > 1 ? ` · page ${paged.page} of ${paged.pages}` : ""}.`}
        action={<VehicleChip />}
      />
      <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-center">
        <form
          className="flex h-11 flex-1 items-center gap-2 rounded-xl border border-input bg-background px-3 focus-within:border-primary"
          onSubmit={(e) => {
            e.preventDefault();
            void navigate({ search: (prev) => ({ ...prev, q: q.trim() || undefined, page: undefined }) });
          }}
        >
          <Search className="size-4 text-muted-foreground" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search seat covers, mats, chargers…" className="w-full bg-transparent text-sm outline-none" aria-label="Search products" />
        </form>
        <select
          value={search.sort ?? "relevance"}
          onChange={(e) => void navigate({ search: (prev) => ({ ...prev, sort: e.target.value as NonNullable<typeof search.sort>, page: undefined }) })}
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
        <Link to="/shop" className={cn("shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-semibold", "border-ink bg-ink text-ink-foreground")}>
          All
        </Link>
        {data.categories.map((c) => (
          <Link key={c.id} to="/$slug" params={{ slug: c.slug }} className="shrink-0 rounded-full border border-border px-3.5 py-1.5 text-xs font-semibold hover:border-foreground/40">
            {c.name}
          </Link>
        ))}
      </div>
      {products.length === 0 ? (
        <EmptyState title="No products found" description="Try a different search term or category." />
      ) : (
        <>
          <ProductGrid>
            {paged.items.map((p, i) => (
              <ProductCard key={p.id} product={p} fit={p.fit} priority={i < 4} />
            ))}
          </ProductGrid>
          <Pagination page={paged.page} pages={paged.pages} onPage={goPage} />
        </>
      )}
    </div>
  );
}
