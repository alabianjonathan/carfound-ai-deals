import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { keepPreviousData, queryOptions, useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import { MapPin, Search } from "lucide-react";
import { z } from "zod";
import { listProducts } from "@/lib/catalog.functions";
import { pageMeta, paginatedTitle } from "@/lib/seo";
import { loadSeo, seoTextFor, SEO_IMAGE_KEY } from "@/lib/seo-pages";
import { useVehicle } from "@/lib/session";
import { ProductCard, ProductGrid } from "@/components/site/ProductCard";
import { Breadcrumbs, EmptyState, Pagination, SectionHeading } from "@/components/site/Shared";
import { VehicleChip } from "@/components/site/Header";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

const searchSchema = z.object({
  q: z.string().max(120).optional(),
  category: z.string().max(80).optional(),
  sort: z.enum(["relevance", "price_asc", "price_desc", "name"]).optional(),
  page: z.number().int().min(1).optional(),
  pickup: z.boolean().optional(),
});

const SHOP_PAGE_SIZE = 24;
type ShopVehicle = { makeId: string; modelId: string; year: number | null } | null;

const shopQuery = (s: z.infer<typeof searchSchema>, v: ShopVehicle = null) =>
  queryOptions({
    queryKey: ["shop", s.q, s.category, s.sort, s.pickup, s.page ?? 1, v?.makeId, v?.modelId, v?.year],
    queryFn: () =>
      listProducts({
        data: {
          ...(s.q ? { q: s.q } : {}),
          ...(s.category ? { category: s.category } : {}),
          ...(s.sort ? { sort: s.sort } : {}),
          ...(s.pickup ? { pickupToday: true } : {}),
          page: s.page ?? 1,
          pageSize: SHOP_PAGE_SIZE,
          ...(v ? { vehicleMakeId: v.makeId, vehicleModelId: v.modelId, ...(v.year != null ? { vehicleYear: v.year } : {}) } : {}),
        },
      }),
    staleTime: 60_000,
  });

export const Route = createFileRoute("/shop")({
  validateSearch: searchSchema,
  loaderDeps: ({ search }) => ({ q: search.q, category: search.category, sort: search.sort, page: search.page, pickup: search.pickup }),
  loader: ({ context, deps }) => {
    // Filtered listings duplicate the clean category pages (/seat-covers). Send crawlers and
    // shoppers to the canonical URL instead of indexing /shop?category=... variants.
    if (deps.category) {
      throw redirect({ to: "/$slug", params: { slug: deps.category }, search: deps.page && deps.page > 1 ? { page: deps.page } : {}, statusCode: 301 });
    }
    return (async () => {
      await context.queryClient.ensureQueryData(shopQuery({ ...(deps.q ? { q: deps.q } : {}), ...(deps.sort ? { sort: deps.sort } : {}), ...(deps.pickup ? { pickup: true } : {}), ...(deps.page ? { page: deps.page } : {}) }));
      return { seo: await loadSeo(context) };
    })();
  },
  head: ({ match, loaderData }) => {
    const q = match.search.q;
    const page = match.search.page ?? 1;
    const filtered = !!q || !!match.search.sort || !!match.search.pickup;
    const text = seoTextFor(loaderData?.seo, "shop");
    const image = loaderData?.seo?.[SEO_IMAGE_KEY]?.trim();
    const base = pageMeta({
      title: q ? `Search: ${q} — CarAccessories.ng` : page > 1 ? `${text.title} — Page ${page}` : text.title,
      description: text.description,
      // Self-referencing canonical per page — page 2+ is never folded back into page 1.
      path: page > 1 ? `/shop?page=${page}` : "/shop",
      ...(image ? { image } : {}),
    });
    // Search / sort variants: keep the links crawlable but out of the index (canonical stays /shop).
    return filtered ? { ...base, meta: [...base.meta, { name: "robots", content: "noindex,follow" }] } : base;
  },
  component: ShopPage,
});

function ShopPage() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const { data: base } = useSuspenseQuery(shopQuery(search));
  const { vehicle } = useVehicle();
  const [q, setQ] = useState(search.q ?? "");
  const vehicleFilter = vehicle ? { makeId: vehicle.makeId, modelId: vehicle.modelId, year: vehicle.year } : null;
  // The server renders the no-vehicle page; a saved car re-asks the server for its own fit-filtered page.
  const { data: forVehicle } = useQuery({ ...shopQuery(search, vehicleFilter), enabled: !!vehicleFilter, placeholderData: keepPreviousData });
  const data = vehicleFilter && forVehicle ? forVehicle : base;
  const products = data.products;
  const paged = { items: products, page: data.page ?? 1, pages: data.pages ?? 1 };

  return (
    <div className="container-page py-8">
      <Breadcrumbs items={[{ name: "Shop" }]} />
      <SectionHeading
        as="h1"
        title={paginatedTitle(search.q ? `Results for “${search.q}”` : "All accessories", search.page ?? 1)}
        description={`${data.total} products${vehicle ? ` that fit or are universal for your ${vehicle.makeName} ${vehicle.modelName}` : ""}${paged.pages > 1 ? ` · page ${paged.page} of ${paged.pages}` : ""}.`}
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
        <Button
          type="button"
          variant={search.pickup ? "default" : "outline"}
          aria-pressed={!!search.pickup}
          onClick={() => void navigate({ search: (prev) => ({ ...prev, pickup: prev.pickup ? undefined : true, page: undefined }) })}
          className="h-11 shrink-0"
        >
          <MapPin className="size-4" /> Pick Up Today in Ikeja
        </Button>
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
        <EmptyState
          title={search.pickup ? "No products marked for pickup today" : "No products found"}
          description={search.pickup ? "Same-day Ikeja availability is updated by our store team. Turn off the filter to browse every product." : "Try a different search term or category."}
          action={search.pickup ? <Button type="button" variant="outline" onClick={() => void navigate({ search: (prev) => ({ ...prev, pickup: undefined, page: undefined }) })}>Show all products</Button> : undefined}
        />
      ) : (
        <>
          <ProductGrid>
            {paged.items.map((p, i) => (
              <ProductCard key={p.id} product={p} fit={p.fit} priority={i < 1} />
            ))}
          </ProductGrid>
          <Pagination page={paged.page} pages={paged.pages} />
        </>
      )}
    </div>
  );
}
