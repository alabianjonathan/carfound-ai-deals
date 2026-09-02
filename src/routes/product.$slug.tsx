import { useState } from "react";
import { createFileRoute, Link, notFound, redirect, useNavigate } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { Check, ExternalLink, ShieldAlert, ShoppingBag, Sparkles, Zap } from "lucide-react";
import { getProduct } from "@/lib/catalog.functions";
import { breadcrumbLd, jsonLd, pageMeta, productLd } from "@/lib/seo";
import { effectivePrice, formatNaira, stockLabel, vehicleLabel } from "@/lib/format";
import { useCart, useVehicle } from "@/lib/session";
import { clientFit } from "@/lib/fit";
import type { Product } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { FitBadge } from "@/components/site/FitBadge";
import { ProductCard, ProductGrid } from "@/components/site/ProductCard";
import { VehicleSelector } from "@/components/site/VehicleSelector";
import { Breadcrumbs, EmptyState, SectionHeading } from "@/components/site/Shared";
import { cn } from "@/lib/utils";

const productQuery = (slug: string) => queryOptions({ queryKey: ["product", slug], queryFn: () => getProduct({ data: { slug } }), staleTime: 60_000 });

/** Old slugs that were replaced — permanently redirect so links/rankings carry over. */
const SLUG_REDIRECTS: Record<string, string> = {
  "scissor-jack-3-ton-heavy-duty-steel-lifting-jack": "big-red-10-ton-hydraulic-jack",
};

const SAFETY_CATEGORIES = new Set(["emergency-kits", "safety-accessories"]);

export const Route = createFileRoute("/product/$slug")({
  loader: async ({ context, params }) => {
    const target = SLUG_REDIRECTS[params.slug];
    if (target) throw redirect({ to: "/product/$slug", params: { slug: target }, statusCode: 301 });
    const data = await context.queryClient.ensureQueryData(productQuery(params.slug));
    if (!data) throw notFound();
    return { product: data.product };
  },
  head: ({ loaderData, params }) => {
    if (!loaderData) return { meta: [{ title: "Product not found" }, { name: "robots", content: "noindex" }] };
    const p = loaderData.product;
    const path = `/product/${params.slug}`;
    const price = formatNaira(effectivePrice(p));
    return {
      ...pageMeta({
        title: `${p.name} — ${price} | CarAccessories.ng`.slice(0, 70),
        description: `${p.description ?? p.name} Buy in Nigeria for ${price}. ${p.fitment_type === "universal" ? "Universal fit." : "Check if it fits your car."}`.slice(0, 160),
        path,
        type: "product",
        ...(p.image ? { image: p.image } : {}),
      }),
      scripts: [
        jsonLd(productLd(p, path)),
        jsonLd(
          breadcrumbLd([
            { name: "Home", path: "/" },
            { name: "Shop", path: "/shop" },
            ...(p.category_slug && p.category_name ? [{ name: p.category_name, path: `/category/${p.category_slug}` }] : []),
            { name: p.name, path },
          ]),
        ),
      ],
    };
  },
  notFoundComponent: () => (
    <div className="container-page py-16">
      <EmptyState title="Product not found" description="This product may have been removed from the catalogue." />
    </div>
  ),
  component: ProductPage,
});

function ProductPage() {
  const { slug } = Route.useParams();
  const { data } = useSuspenseQuery(productQuery(slug));
  const navigate = useNavigate();
  const { vehicle } = useVehicle();
  const { addOne, adding } = useCart();
  const [img, setImg] = useState(0);
  if (!data) return null;
  const { product: p, related, fitsVehicles } = data;
  const images = p.images.length ? p.images : p.image ? [p.image] : [];
  const onSale = p.sale_price != null && p.sale_price < p.price;
  const fit = clientFit(p, vehicle ? { makeId: vehicle.makeId, modelId: vehicle.modelId, year: vehicle.year } : null);

  return (
    <div className="container-page py-8">
      <Breadcrumbs items={[{ name: "Shop", to: "/shop" }, ...(p.category_name ? [{ name: p.category_name, to: `/category/${p.category_slug}` }] : []), { name: p.name }]} />
      <div className="grid gap-8 lg:grid-cols-[1.1fr_1fr] lg:gap-12">
        {/* Gallery */}
        <div>
          <div className="surface-card aspect-square overflow-hidden bg-secondary">
            {images[img] ? <img src={images[img]} alt={p.name} className="size-full object-cover" fetchPriority="high" /> : <div className="flex size-full items-center justify-center text-sm text-muted-foreground">No image available</div>}
          </div>
          {images.length > 1 && (
            <div className="mt-3 flex gap-2">
              {images.map((src, i) => (
                <button key={src} type="button" onClick={() => setImg(i)} className={cn("size-16 overflow-hidden rounded-lg border-2", i === img ? "border-primary" : "border-transparent")}>
                  <img src={src} alt="" className="size-full object-cover" loading="lazy" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details */}
        <div>
          <div className="mb-2 flex flex-wrap items-center gap-2">
            {p.category_slug && (
              <Link to="/category/$slug" params={{ slug: p.category_slug }} className="text-xs font-bold uppercase tracking-wider text-primary hover:underline">
                {p.category_name}
              </Link>
            )}
            {p.brand && <span className="text-xs font-semibold text-muted-foreground">· {p.brand}</span>}
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{p.name}</h1>
          <div className="mt-4 flex items-end gap-3">
            <span className="text-3xl font-extrabold tracking-tight">{formatNaira(effectivePrice(p))}</span>
            {onSale && (
              <>
                <span className="pb-1 text-base text-muted-foreground line-through">{formatNaira(p.price)}</span>
                <span className="mb-1.5 rounded-full bg-primary px-2 py-0.5 text-xs font-bold text-primary-foreground">Save {formatNaira(p.price - p.sale_price!)}</span>
              </>
            )}
          </div>
          <p className={cn("mt-1 text-xs font-semibold", p.stock_status === "in_stock" ? "text-success" : "text-muted-foreground")}>{stockLabel(p.stock_status)}</p>

          <div className="mt-5 flex flex-wrap items-center gap-2">
            <FitBadge fit={fit} size="md" longLabel />
            {vehicle && <span className="text-xs text-muted-foreground">for your {vehicleLabel(vehicle)}</span>}
          </div>

          <div className="mt-6 flex flex-col gap-2 sm:flex-row">
            <Button size="xl" className="flex-1" disabled={adding || p.stock_status === "out_of_stock"} onClick={() => addOne(p.id)}>
              <ShoppingBag className="size-5" /> Add to Cart
            </Button>
            <Button
              size="xl"
              variant="ink"
              className="flex-1"
              disabled={adding || p.stock_status === "out_of_stock"}
              onClick={() => {
                addOne(p.id);
                void navigate({ to: "/cart" });
              }}
            >
              <Zap className="size-5" /> Buy Now
            </Button>
          </div>

          {p.description && <p className="mt-6 text-[15px] leading-relaxed text-foreground/85">{p.description}</p>}

          {p.category_slug && SAFETY_CATEGORIES.has(p.category_slug) && (
            <div className="mt-5 flex gap-3 rounded-xl border border-primary/25 bg-primary-soft/60 p-4 text-sm">
              <ShieldAlert className="mt-0.5 size-5 shrink-0 text-primary" />
              <p>
                <b>Note:</b> emergency kits and safety accessories are a must for every car owner and are generally recommended by the FRSC.{" "}
                <Link to="/collections/$slug" params={{ slug: "frsc-must-have-car-accessories" }} className="font-semibold text-primary hover:underline">
                  See the full FRSC must-have list →
                </Link>
              </p>
            </div>
          )}

          {p.features.length > 0 && (
            <ul className="mt-5 grid gap-2 sm:grid-cols-2">
              {p.features.map((f) => (
                <li key={f} className="flex items-start gap-2 text-sm text-foreground/80">
                  <Check className="mt-0.5 size-4 shrink-0 text-primary" /> {f}
                </li>
              ))}
            </ul>
          )}

          {/* Fit checker */}
          <FitChecker product={p} />

          {/* Fitment data */}
          <div className="mt-6 rounded-xl border border-border p-4">
            <h3 className="text-sm font-bold">Vehicle fitment</h3>
            {p.fitment_type === "universal" ? (
              <p className="mt-1 text-sm text-muted-foreground">Universal fit. Designed to work with most cars — please confirm sizing/specifications for your vehicle before ordering.</p>
            ) : fitsVehicles.length ? (
              <ul className="mt-2 flex flex-wrap gap-1.5">
                {fitsVehicles.map((f, i) => (
                  <li key={i} className="rounded-full bg-secondary px-2.5 py-1 text-xs font-semibold">
                    {f.makeName}
                    {f.modelName ? ` ${f.modelName}` : " (all models)"}
                    {f.years ? ` · ${f.years}` : ""}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-1 text-sm text-muted-foreground">Fitment data not available for this product.</p>
            )}
            {fitsVehicles.find((f) => f.note)?.note && <p className="mt-2 text-xs text-muted-foreground">{fitsVehicles.find((f) => f.note)!.note}</p>}
          </div>

          <AiWhy product={p} fit={fit} />

          {p.source_url && (
            <p className="mt-6 text-xs text-muted-foreground">
              Product data sourced from our supplier catalogue.{" "}
              <a href={p.source_url} target="_blank" rel="noopener noreferrer nofollow" className="inline-flex items-center gap-1 underline-offset-2 hover:underline">
                View source <ExternalLink className="size-3" />
              </a>
            </p>
          )}
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-16">
          <SectionHeading eyebrow="You may also like" title="Related compatible accessories" />
          <ProductGrid>
            {related
              .map((r) => ({ r, fit: clientFit(r, vehicle ? { makeId: vehicle.makeId, modelId: vehicle.modelId, year: vehicle.year } : null) }))
              .filter((x) => x.fit !== "not_compatible")
              .slice(0, 4)
              .map(({ r, fit }) => (
                <ProductCard key={r.id} product={r} fit={fit} />
              ))}
          </ProductGrid>
        </section>
      )}
    </div>
  );
}

function FitChecker({ product }: { product: Product }) {
  const { vehicle } = useVehicle();
  const [checked, setChecked] = useState<{ label: string; fit: ReturnType<typeof clientFit> } | null>(null);
  const [open, setOpen] = useState(!vehicle);
  return (
    <div className="mt-6 rounded-xl border border-border bg-secondary/40 p-4">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-sm font-bold">Will this fit my car?</h3>
        <button type="button" className="text-xs font-semibold text-primary hover:underline" onClick={() => setOpen((o) => !o)}>
          {open ? "Hide" : vehicle ? "Check another car" : "Check"}
        </button>
      </div>
      {open && (
        <div className="mt-3">
          <VehicleSelector
            layout="stack"
            submitLabel="Check fit"
            onSelect={(v) => setChecked({ label: vehicleLabel(v), fit: clientFit(product, { makeId: v.makeId, modelId: v.modelId, year: v.year }) })}
          />
        </div>
      )}
      {checked && (
        <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
          <FitBadge fit={checked.fit} size="md" longLabel />
          <span className="text-muted-foreground">{checked.label}</span>
        </div>
      )}
      {checked?.fit === "not_compatible" && <p className="mt-2 text-xs text-muted-foreground">Our fitment data doesn't list this vehicle for this product. Try a universal alternative instead.</p>}
    </div>
  );
}

function AiWhy({ product: p, fit }: { product: Product; fit: ReturnType<typeof clientFit> }) {
  const { vehicle } = useVehicle();
  const tags = new Set(p.tags.map((t) => t.slug));
  const points: string[] = [];
  if (fit === "fits" && vehicle) points.push(`Fitment data confirms it is designed for the ${vehicle.makeName} ${vehicle.modelName}.`);
  if (p.fitment_type === "universal") points.push("Universal fit, so it works across most cars in our vehicle list.");
  if (tags.has("must-have")) points.push("Tagged as a must-have — one of the accessories our assistant recommends most.");
  if (tags.has("safety")) points.push("Improves safety and roadside readiness.");
  if (tags.has("ride-hailing")) points.push("Popular with Uber/Bolt drivers for durability and passenger comfort.");
  if (tags.has("luxury")) points.push("Elevates the cabin toward a premium look.");
  if (tags.has("new-car")) points.push("Commonly bought as a new-car essential.");
  if (tags.has("budget")) points.push("Budget-friendly way to make a noticeable improvement.");
  if (!points.length) return null;
  return (
    <div className="mt-6 rounded-xl border border-primary/20 bg-primary-soft/60 p-4">
      <h3 className="flex items-center gap-2 text-sm font-bold">
        <Sparkles className="size-4 text-primary" /> Why our assistant recommends this
      </h3>
      <ul className="mt-2 space-y-1.5 text-sm text-foreground/85">
        {points.slice(0, 4).map((pt) => (
          <li key={pt}>• {pt}</li>
        ))}
      </ul>
    </div>
  );
}
