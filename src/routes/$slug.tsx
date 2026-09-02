import { createFileRoute, notFound } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { z } from "zod";
import { getVehiclePageBySlug, listProducts } from "@/lib/catalog.functions";
import { breadcrumbLd, faqLd, itemListLd, jsonLd, pageMeta } from "@/lib/seo";
import { VehiclePageView, vehicleFaqs } from "@/components/site/VehiclePage";
import { Breadcrumbs, EmptyState, Pagination, paginate, SectionHeading } from "@/components/site/Shared";
import { ProductCard, ProductGrid } from "@/components/site/ProductCard";
import { VehicleChip } from "@/components/site/Header";
import { useVehicle } from "@/lib/session";
import { clientFit, sevenSeaterVisible } from "@/lib/fit";

/**
 * Top-level slug route serving two SEO page types:
 *  - /{make}-{model}-accessories  → vehicle landing page
 *  - /{category-slug}             → category page (e.g. /seat-covers)
 */
const vehicleQuery = (slug: string, year: number | null) => queryOptions({ queryKey: ["vehicle-page", slug, year], queryFn: () => getVehiclePageBySlug({ data: { slug, year } }), staleTime: 60_000 });
const catQuery = (slug: string) => queryOptions({ queryKey: ["category", slug], queryFn: () => listProducts({ data: { category: slug } }), staleTime: 60_000 });

const isVehicleSlug = (slug: string) => /-accessories$/.test(slug);

export const Route = createFileRoute("/$slug")({
  validateSearch: z.object({ year: z.coerce.number().int().optional(), page: z.number().int().min(1).optional() }),
  loaderDeps: ({ search }) => ({ year: search.year ?? null }),
  loader: async ({ context, params, deps }) => {
    if (isVehicleSlug(params.slug)) {
      const data = await context.queryClient.ensureQueryData(vehicleQuery(params.slug, deps.year));
      if (!data) throw notFound();
      return { kind: "vehicle" as const, vehicle: data };
    }
    const data = await context.queryClient.ensureQueryData(catQuery(params.slug));
    const category = data.categories.find((c) => c.slug === params.slug);
    if (!category) throw notFound();
    return { kind: "category" as const, category, count: data.total, products: data.products.slice(0, 20) };
  },
  head: ({ loaderData, params, match }) => {
    if (!loaderData) return { meta: [{ title: "Page not found" }, { name: "robots", content: "noindex" }] };
    const path = `/${params.slug}`;
    if (loaderData.kind === "category") {
      const { category, count, products } = loaderData;
      const page = match.search.page ?? 1;
      return {
        ...pageMeta({
          title: `${category.name} for Cars in Nigeria (${count})${page > 1 ? ` — Page ${page}` : ""} — CarAccessories.ng`,
          description: `${category.description ?? `Shop ${category.name.toLowerCase()} in Nigeria.`} ${count} products with prices in Naira. Check fitment for your car before you buy.`,
          path,
          ...(products[0]?.image ? { image: products[0].image } : {}),
        }),
        scripts: [jsonLd(breadcrumbLd([{ name: "Home", path: "/" }, { name: "Shop", path: "/shop" }, { name: category.name, path }])), jsonLd(itemListLd(products, category.name))],
      };
    }
    const d = loaderData.vehicle;
    const name = `${d.vehicle.makeName} ${d.vehicle.modelName}`;
    const total = d.specific.length + d.universal.length;
    const hero = d.specific[0]?.image ?? d.essentials[0]?.image;
    return {
      ...pageMeta({
        title: `${name} Accessories in Nigeria (${total} that fit) | CarAccessories.ng`,
        description: `Shop ${total} accessories that fit the ${name}: ${d.specific.length} ${d.vehicle.makeName}-specific items plus universal seat covers, mats, safety kits & more. Real Naira prices, fitment checked.`,
        path,
        ...(hero ? { image: hero } : {}),
      }),
      scripts: [
        jsonLd(breadcrumbLd([{ name: "Home", path: "/" }, { name: "Vehicles", path: "/vehicles" }, { name: `${name} accessories`, path }])),
        jsonLd(faqLd(vehicleFaqs(d))),
        jsonLd(itemListLd([...d.specific, ...d.essentials], `${name} accessories`)),
      ],
    };
  },
  notFoundComponent: () => (
    <div className="container-page py-16">
      <EmptyState title="Page not found" description="We don't have a page at this address." />
    </div>
  ),
  component: SlugPage,
});

function SlugPage() {
  const { slug } = Route.useParams();
  return isVehicleSlug(slug) ? <VehicleSlugPage slug={slug} /> : <CategoryPage slug={slug} />;
}

function VehicleSlugPage({ slug }: { slug: string }) {
  const { year } = Route.useSearch();
  const { data } = useSuspenseQuery(vehicleQuery(slug, year ?? null));
  if (!data) return null;
  return <VehiclePageView data={data} path={`/${slug}`} />;
}

function CategoryPage({ slug }: { slug: string }) {
  const { page = 1 } = Route.useSearch();
  const navigate = Route.useNavigate();
  const { data } = useSuspenseQuery(catQuery(slug));
  const category = data.categories.find((c) => c.slug === slug);
  const { vehicle } = useVehicle();
  const v = vehicle ? { makeId: vehicle.makeId, modelId: vehicle.modelId, year: vehicle.year } : null;
  if (!category) return null;
  const products = data.products
    .filter((p) => sevenSeaterVisible(p, !!v))
    .map((p) => ({ ...p, fit: clientFit(p, v) }))
    .filter((p) => p.fit !== "not_compatible");
  const paged = paginate(products, page);
  return (
    <div className="container-page py-8">
      <Breadcrumbs items={[{ name: "Shop", to: "/shop" }, { name: category.name }]} />
      <SectionHeading as="h1" title={category.name} description={`${category.description ?? ""}${paged.pages > 1 ? ` ${products.length} products · page ${paged.page} of ${paged.pages}.` : ""}`.trim() || undefined} action={<VehicleChip />} />
      {products.length === 0 ? (
        <EmptyState title="Nothing here yet" description="No products in this category fit the selected car." />
      ) : (
        <>
          <ProductGrid>
            {paged.items.map((p, i) => (
              <ProductCard key={p.id} product={p} fit={p.fit} priority={i < 4} />
            ))}
          </ProductGrid>
          <Pagination page={paged.page} pages={paged.pages} onPage={(n) => void navigate({ search: (prev) => ({ ...prev, page: n > 1 ? n : undefined }), resetScroll: true })} />
        </>
      )}
    </div>
  );
}
