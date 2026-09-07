import { createFileRoute } from "@tanstack/react-router";
import { breadcrumbLd, jsonLd } from "@/lib/seo";
import { loadSeo, seoMeta } from "@/lib/seo-pages";
import { CollectionLinks } from "@/components/site/CollectionLinks";
import { Breadcrumbs } from "@/components/site/Shared";

export const Route = createFileRoute("/collections/")({
  loader: async ({ context }) => ({ seo: await loadSeo(context) }),
  head: ({ loaderData }) => ({
    ...seoMeta(loaderData?.seo, "collections"),
    scripts: [jsonLd(breadcrumbLd([{ name: "Home", path: "/" }, { name: "Recommendations", path: "/collections" }]))],
  }),
  component: CollectionsIndex,
});

function CollectionsIndex() {
  return (
    <div className="container-page py-8">
      <Breadcrumbs items={[{ name: "Recommendations" }]} />
      <header className="mb-8 max-w-2xl">
        <div className="eyebrow mb-2">Car accessories recommendations</div>
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Curated accessory lists for Nigerian drivers</h1>
        <p className="mt-3 text-muted-foreground">Hand-picked from real products in our catalogue — by safety requirement, budget, car brand, body type and how you use your car.</p>
      </header>
      <CollectionLinks />
    </div>
  );
}
