import { useState } from "react";
import { createFileRoute, Link, notFound, redirect } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { Check, MapPin, ShieldAlert, ShoppingBag, Sparkles, Wrench } from "lucide-react";
import { getProduct } from "@/lib/catalog.functions";
import { breadcrumbLd, faqLd, FRSC_URL, jsonLd, pageMeta, productFaqs, productLd, SITE_URL } from "@/lib/seo";
import { productTitle } from "@/lib/seo-limits";
import { effectivePrice, saleIsActive, formatNaira, stockLabel } from "@/lib/format";
import { useCart, useVehicle } from "@/lib/session";
import { clientFit } from "@/lib/fit";
import type { Product } from "@/lib/types";
import { Button } from "@/components/ui/button";

import { ProductCard, ProductGrid } from "@/components/site/ProductCard";
import { ProductReviews, Stars } from "@/components/site/ProductReviews";

import { WhatsAppCheckoutButton } from "@/components/site/WhatsAppCheckoutButton";
import { Breadcrumbs, EmptyState, SectionHeading } from "@/components/site/Shared";
import { cn } from "@/lib/utils";
import { StoreReservationDialog } from "@/components/site/StoreReservationDialog";
import { RETIRED_TYRE_PRODUCTS } from "@/lib/retired-content";
import { PRODUCT_SLUG_REDIRECTS } from "@/lib/product-redirects";
import { installationsQuery } from "@/lib/installations-query";
import { useSaleExpiry } from "@/lib/use-sale-expiry";

const productQuery = (slug: string) => queryOptions({ queryKey: ["product", slug], queryFn: () => getProduct({ data: { slug } }), staleTime: 60_000 });

const SAFETY_CATEGORIES = new Set(["emergency-kits", "safety-accessories"]);

/** First sentence of a description, trimmed to a max length for meta descriptions.
 * No lookbehind: Safari before 16.4 can't parse it and would reject the whole client bundle. */
export function firstSentence(text: string, max: number) {
  const m = text.match(/^[\s\S]*?[.!?](?=\s|$)/);
  const s = m ? m[0] : text;
  return s.length <= max ? s : `${s.slice(0, max).replace(/\s+\S*$/, "")}…`;
}

/** Search-term-led titles for products whose Search Console queries differ from the product name; price stays live. */
const PRODUCT_SEO_TITLE: Record<string, (price: string) => string> = {
  "4-way-universal-cross-wheel-spanner": (price) => `Wheel Spanner Price in Nigeria — 4-Way Cross Wrench, ${price}`,
  "3-ton-12v-electric-jack-kit-with-built-in": (price) => `Electric Car Jack Kit Price in Nigeria — 3-Ton 12V, ${price}`,
  "c-caution-warning-triangle-sign": (price) => `C-Caution Sign Price in Nigeria — Warning Triangle, ${price}`,
};

export const Route = createFileRoute("/product/$slug")({
  loader: async ({ context, params }) => {
    const target = PRODUCT_SLUG_REDIRECTS[params.slug];
    if (target) throw redirect({ to: "/product/$slug", params: { slug: target }, statusCode: 301 });
    if (RETIRED_TYRE_PRODUCTS.has(params.slug)) throw redirect({ to: "/shop", statusCode: 301 });
    const data = await context.queryClient.ensureQueryData(productQuery(params.slug));
    if (!data) throw notFound();
    await context.queryClient.ensureQueryData(installationsQuery);
    return { product: data.product, reviews: data.reviews, reviewSummary: data.reviewSummary };
  },
  head: ({ loaderData, params }) => {
    if (!loaderData) return { meta: [{ title: "Product not found" }, { name: "robots", content: "noindex" }] };
    const p = loaderData.product;
    const path = `/product/${params.slug}`;
    const price = formatNaira(effectivePrice(p));
    const searchTitle = PRODUCT_SEO_TITLE[p.slug];
    return {
      ...pageMeta({
        title: searchTitle ? searchTitle(price) : productTitle(p.name, p.seo_short_name, price),
        description: `${p.name}. ${price} in Nigeria. ${p.fitment_type === "universal" ? "Universal fit; confirm sizing before ordering." : "Check the listed make, model and year before ordering."}`,
        path,
        type: "product",
        ...(p.image ? { image: p.image } : {}),
      }),
      scripts: [
        jsonLd(productLd(p, path, { reviews: loaderData.reviews, summary: loaderData.reviewSummary })),

        jsonLd(faqLd(productFaqs(p, params.slug))),
        jsonLd(
          breadcrumbLd([
            { name: "Home", path: "/" },
            { name: "Shop", path: "/shop" },
            ...(p.category_slug && p.category_name ? [{ name: p.category_name, path: `/${p.category_slug}` }] : []),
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
  const { vehicle } = useVehicle();
  const { addOne, adding } = useCart();
  const [img, setImg] = useState(0);
  const [withInstall, setWithInstall] = useState(false);
  useSaleExpiry(data?.product.sale_ends_at);
  if (!data) return null;
  const { product: p, related, fitsVehicles, reviews, reviewSummary } = data;
  const images = p.images.length ? p.images : p.image ? [p.image] : [];
  const onSale = saleIsActive(p);
  const saleSaving = onSale && p.sale_price != null ? p.price - p.sale_price : 0;
  const fitmentNote = fitsVehicles.find((entry) => entry.note)?.note;
  const fit = clientFit(p, vehicle ? { makeId: vehicle.makeId, modelId: vehicle.modelId, year: vehicle.year } : null);

  return (
    <div className="container-page py-8">
      <Breadcrumbs items={[{ name: "Shop", to: "/shop" }, ...(p.category_name ? [{ name: p.category_name, to: `/${p.category_slug}` }] : []), { name: p.name }]} />
      <div className="grid gap-8 lg:grid-cols-[1.1fr_1fr] lg:gap-12">
        {/* Gallery */}
        <div>
          <div className="surface-card aspect-square overflow-hidden bg-secondary">
            {images[img] ? <img src={images[img]} alt={img === 0 ? p.name : `${p.name} — view ${img + 1}`} width={800} height={800} className="size-full object-cover" fetchPriority="high" decoding="async" /> : <div className="flex size-full items-center justify-center text-sm text-muted-foreground">No image available</div>}
          </div>
          {images.length > 1 && (
            <div className="mt-3 flex gap-2">
              {images.map((src, i) => (
                <button key={src} type="button" aria-label={`View image ${i + 1} of ${p.name}`} aria-pressed={i === img} onClick={() => setImg(i)} className={cn("size-16 overflow-hidden rounded-lg border-2", i === img ? "border-primary" : "border-transparent")}>
                  <img src={src} alt={i === 0 ? p.name : `${p.name} — view ${i + 1}`} width={96} height={96} className="size-full object-cover" loading="lazy" decoding="async" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details */}
        <div>
          <div className="mb-2 flex flex-wrap items-center gap-2">
            {p.category_slug && (
              <Link to="/$slug" params={{ slug: p.category_slug }} className="text-xs font-bold uppercase tracking-wider text-primary hover:underline">
                {p.category_name}
              </Link>
            )}
            {p.brand && <span className="text-xs font-semibold text-muted-foreground">· {p.brand}</span>}
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{p.name}</h1>
          {reviewSummary.count > 0 && (
            <a href="#reviews" className="mt-2 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary">
              <Stars value={reviewSummary.average} />
              <span className="font-semibold">{reviewSummary.average.toFixed(1)}</span>
              <span>({reviewSummary.count} {reviewSummary.count === 1 ? "review" : "reviews"})</span>
            </a>
          )}

          <div className="mt-4 flex items-end gap-3">
            <span className="text-3xl font-extrabold tracking-tight">{formatNaira(effectivePrice(p))}</span>
            {onSale && (
              <>
                <span className="pb-1 text-base text-muted-foreground line-through">{formatNaira(p.price)}</span>
                <span className="mb-1.5 rounded-full bg-primary px-2 py-0.5 text-xs font-bold text-primary-foreground">Save {formatNaira(saleSaving)}</span>
              </>
            )}
          </div>
          <p className={cn("mt-1 text-xs font-semibold", p.stock_status === "in_stock" ? "text-success" : "text-muted-foreground")}>{stockLabel(p.stock_status)}</p>
          {p.pickup_today_available && p.stock_status !== "out_of_stock" ? (
            <p className="mt-2 inline-flex items-center gap-1.5 text-sm font-bold text-success"><Check className="size-4" /> Pick up today at our Ikeja store</p>
          ) : null}

          {p.installation_available && (
            <label className="mt-5 flex cursor-pointer items-start gap-3 rounded-xl border border-border p-4">
              <input type="checkbox" checked={withInstall} onChange={(e) => setWithInstall(e.target.checked)} className="mt-1 size-4 accent-[hsl(var(--primary))]" />
              <span className="text-sm">
                <span className="flex items-center gap-2 font-bold">
                  <Wrench className="size-4 text-primary" /> Add professional installation
                </span>
                <span className="mt-0.5 block text-muted-foreground">
                  Fitted at our Ikeja store{p.installation_price != null ? ` for ${formatNaira(p.installation_price)} extra` : ""}. {p.installation_price != null && <b className="text-foreground">Total {formatNaira(effectivePrice(p) + p.installation_price)}.</b>}
                </span>
              </span>
            </label>
          )}

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Button size="xl" className="h-14 flex-1 text-base font-extrabold sm:h-14" disabled={adding || p.stock_status === "out_of_stock"} onClick={() => addOne(p.id)}>
              <ShoppingBag className="size-6" /> Add to Cart
            </Button>
            <WhatsAppCheckoutButton
              href={`https://wa.me/2348167386753?text=${encodeURIComponent(`Hello CarAccessories.ng, I'd like to order: ${p.name} (${formatNaira(effectivePrice(p))}).${withInstall ? ` Please include professional installation${p.installation_price != null ? ` (${formatNaira(p.installation_price)})` : ""}.` : ""}\n${SITE_URL}/product/${p.slug}`)}`}
              source="product_page"
              className="h-14 flex-1"
            />
          </div>
          {p.pickup_today_available && p.stock_status !== "out_of_stock" ? (
            <div className="mt-3">
              <StoreReservationDialog product={p} vehicle={vehicle} />
              <p className="mt-2 text-center text-xs text-muted-foreground">No online payment. We’ll confirm the item is held before you travel.</p>
              <div className="mt-3 rounded-xl border border-border p-4 text-sm">
                <p className="flex items-start gap-2">
                  <MapPin className="mt-0.5 size-4 shrink-0 text-primary" />
                  <span>
                    <b>Carfanzy Accessories</b>
                    <br />
                    98 Awolowo Way, Ikeja (Opposite MAN House, Adjacent SLOT HQ), Lagos
                  </span>
                </p>
                <p className="mt-2">
                  WhatsApp / call:{" "}
                  <a href="https://wa.me/2348167386753" target="_blank" rel="noopener noreferrer" className="font-semibold text-primary hover:underline">
                    0816 738 6753
                  </a>
                </p>
              </div>
            </div>
          ) : null}

          {p.description && <p className="mt-6 whitespace-pre-line text-[15px] leading-relaxed text-foreground/85">{p.description.split(/\n\s*\n|\n/)[0]?.trim()}</p>}

          {p.category_slug && SAFETY_CATEGORIES.has(p.category_slug) && (
            <div className="mt-5 flex gap-3 rounded-xl border border-primary/25 bg-primary-soft/60 p-4 text-sm">
              <ShieldAlert className="mt-0.5 size-5 shrink-0 text-primary" />
              <p>
                <b>Road safety essential:</b> the{" "}
                <a href={FRSC_URL} target="_blank" rel="noopener noreferrer" className="font-semibold text-primary hover:underline">
                  Federal Road Safety Corps (FRSC)
                </a>{" "}
                checks for basic safety equipment such as a fire extinguisher, C-caution triangle, spare tyre, jack and wheel spanner. Items beyond that list are recommended safety accessories, not a legal requirement.{" "}
                <Link to="/collections/$slug" params={{ slug: "frsc-must-have-car-accessories" }} className="font-semibold text-primary hover:underline">
                  See the road-safety list →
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

          {p.fitment_type === "universal" ? (
            <p className="mt-5 text-sm text-muted-foreground">Universal fit. Designed to work with most cars — please confirm sizing/specifications for your vehicle on WhatsApp before ordering.</p>
          ) : fitsVehicles.length > 0 ? (
            <div className="mt-5 text-sm text-muted-foreground">
              <span className="font-semibold text-foreground">Fits: </span>
              {fitsVehicles.map((f) => `${f.makeName}${f.modelName ? ` ${f.modelName}` : " (all models)"}${f.years ? ` ${f.years}` : ""}`).join(", ")}
              {fitmentNote ? ` — ${fitmentNote}` : ""}
            </div>
          ) : null}
          {p.fitment_notes && <p className="mt-2 text-sm text-muted-foreground">{p.fitment_notes}</p>}

          <AiWhy product={p} fit={fit} />

          <section className="mt-6 rounded-xl border border-border p-4">
            <h2 className="text-sm font-bold">Frequently asked questions</h2>
            <dl className="mt-3 space-y-3">
              {productFaqs(p, slug).map((f) => (
                <div key={f.q}>
                  <dt className="text-sm font-semibold">{f.q}</dt>
                  <dd className="mt-1 text-sm text-muted-foreground">{f.a}</dd>
                </div>
              ))}
            </dl>
          </section>
        </div>
      </div>

      <ProductReviews productId={p.id} productName={p.name} reviews={reviews} summary={reviewSummary} />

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
      <h2 className="flex items-center gap-2 text-sm font-bold">
        <Sparkles className="size-4 text-primary" /> Why drivers choose this
      </h2>
      <ul className="mt-2 space-y-1.5 text-sm text-foreground/85">
        {points.slice(0, 4).map((pt) => (
          <li key={pt}>• {pt}</li>
        ))}
      </ul>
    </div>
  );
}
