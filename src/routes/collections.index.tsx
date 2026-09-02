import { createFileRoute } from "@tanstack/react-router";
import { breadcrumbLd, jsonLd, pageMeta } from "@/lib/seo";
import { CollectionLinks } from "@/components/site/CollectionLinks";
import { Breadcrumbs } from "@/components/site/Shared";

const TITLE = "Car Accessories Recommendations for Nigeria — Curated Lists | CarAccessories.ng";
const DESC = "Curated car accessory lists for Nigerian drivers: FRSC must-haves, new car essentials, accessories under ₦50k/₦100k/₦200k, best picks for Toyota, Lexus, SUVs, sedans and Uber/Bolt drivers.";

export const Route = createFileRoute("/collections/")({
  head: () => ({
    ...pageMeta({ title: TITLE, description: DESC, path: "/collections" }),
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
