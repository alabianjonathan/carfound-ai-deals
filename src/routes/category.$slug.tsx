import { createFileRoute, notFound } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { listProducts } from "@/lib/catalog.functions";
import { breadcrumbLd, itemListLd, jsonLd, pageMeta } from "@/lib/seo";
import { useVehicle } from "@/lib/session";
import { clientFit } from "@/lib/fit";
import { ProductCard, ProductGrid } from "@/components/site/ProductCard";
import { Breadcrumbs, EmptyState, SectionHeading } from "@/components/site/Shared";
import { VehicleChip } from "@/components/site/Header";

const catQuery = (slug: string) => queryOptions({ queryKey: ["category", slug], queryFn: () => listProducts({ data: { category: slug } }), staleTime: 60_000 });

export const Route = createFileRoute("/category/$slug")({
  loader: async ({ context, params }) => {
    const data = await context.queryClient.ensureQueryData(catQuery(params.slug));
    const category = data.categories.find((c) => c.slug === params.slug);
    if (!category) throw notFound();
    return { category, count: data.total, products: data.products.slice(0, 20) };
  },
  head: ({ loaderData, params }) => {
    if (!loaderData) return { meta: [{ title: "Category not found" }, { name: "robots", content: "noindex" }] };
    const { category, count, products } = loaderData;
    const path = `/category/${params.slug}`;
    return {
      ...pageMeta({
        title: `${category.name} for Cars in Nigeria (${count}) — CarAccessories.ng`,
        description: `${category.description ?? `Shop ${category.name.toLowerCase()} in Nigeria.`} ${count} products with prices in Naira. Check fitment for your car before you buy.`,
        path,
        ...(products[0]?.image ? { image: products[0].image } : {}),
      }),
      scripts: [jsonLd(breadcrumbLd([{ name: "Home", path: "/" }, { name: "Shop", path: "/shop" }, { name: category.name, path }])), jsonLd(itemListLd(products, category.name))],
    };
  },
  notFoundComponent: () => (
    <div className="container-page py-16">
      <EmptyState title="Category not found" description="This category doesn't exist." />
    </div>
  ),
  component: CategoryPage,
});

function CategoryPage() {
  const { slug } = Route.useParams();
  const { category } = Route.useLoaderData();
  const { data } = useSuspenseQuery(catQuery(slug));
  const { vehicle } = useVehicle();
  const v = vehicle ? { makeId: vehicle.makeId, modelId: vehicle.modelId, year: vehicle.year } : null;
  const products = data.products.map((p) => ({ ...p, fit: clientFit(p, v) })).filter((p) => p.fit !== "not_compatible");
  return (
    <div className="container-page py-8">
      <Breadcrumbs items={[{ name: "Shop", to: "/shop" }, { name: category.name }]} />
      <SectionHeading title={category.name} description={category.description ?? undefined} action={<VehicleChip />} />
      {products.length === 0 ? (
        <EmptyState title="Nothing here yet" description="No products in this category fit the selected car." />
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
