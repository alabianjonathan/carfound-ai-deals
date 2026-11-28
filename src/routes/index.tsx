import { createFileRoute, Link } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { ArrowRight, BadgeCheck, Database, ShieldCheck } from "lucide-react";
import { getHomeData } from "@/lib/catalog.functions";
import { jsonLd, SITE_NAME, SITE_URL } from "@/lib/seo";
import { loadSeo, seoMeta, seoTextFor } from "@/lib/seo-pages";
import { AiPromptBox } from "@/components/site/AiPromptBox";
import { QuickOptions } from "@/components/site/QuickOptions";
import { CollectionLinks } from "@/components/site/CollectionLinks";
import { ProductCard, ProductGrid } from "@/components/site/ProductCard";
import { SectionHeading } from "@/components/site/Shared";
import { useVehicle } from "@/lib/session";
import { vehicleLabel } from "@/lib/format";
import { Button } from "@/components/ui/button";
import storeAsset from "@/assets/carfanzy-store-ikeja.webp.asset.json";
import { installationsQuery } from "@/lib/installations-query";
import { featuredInstallations } from "@/lib/installations";
import { InstallationGallery } from "@/components/site/InstallationGallery";
import { InstallationCarousel } from "@/components/site/InstallationCarousel";
import { HomeReviews } from "@/components/site/HomeReviews";
import { latestReviewsQuery } from "@/lib/reviews-query";

const homeQuery = queryOptions({ queryKey: ["home", "v4"], queryFn: () => getHomeData(), staleTime: 60_000 });

export const Route = createFileRoute("/")({
  loader: async ({ context }) => {
    await Promise.all([context.queryClient.ensureQueryData(homeQuery), context.queryClient.ensureQueryData(installationsQuery), context.queryClient.ensureQueryData(latestReviewsQuery)]);
    const rows = context.queryClient.getQueryData(installationsQuery.queryKey) ?? [];
    const heroImage = (featuredInstallations(rows).length ? featuredInstallations(rows) : rows).find(r => r.is_visible && r.cover_image)?.cover_image;
    return { seo: await loadSeo(context), heroImage: heroImage && /^https:\/\//.test(heroImage) ? heroImage : null };
  },
  head: ({ loaderData }) => ({
    ...seoMeta({ ...loaderData?.seo, seo_home_title: "Car Accessories in Nigeria | Seat Covers, Floor Mats & More", seo_default_image: loaderData?.heroImage ?? "" }, "home", loaderData?.heroImage ? { image: loaderData.heroImage } : {}),
    scripts: [
      jsonLd({
        "@context": "https://schema.org",
        "@type": "WebSite",
        name: SITE_NAME,
        url: SITE_URL,
        description: seoTextFor(loaderData?.seo, "home").description,
        potentialAction: { "@type": "SearchAction", target: `${SITE_URL}/shop?q={search_term_string}`, "query-input": "required name=search_term_string" },
      }),
      
    ],
  }),
  component: HomePage,
});

function HomePage() {
  const { data: raw } = useSuspenseQuery(homeQuery);
  const { data: installations } = useSuspenseQuery(installationsQuery);
  const data = {
    ...raw,
    featured: raw.featured ?? [],
    featuredModels: raw.featuredModels ?? [],
    categories: raw.categories ?? [],
    seatCovers: raw.seatCovers ?? [],
    roadSafety: raw.roadSafety ?? [],
  };
  const settings: Record<string, string> = raw.settings ?? {};
  const { vehicle, hydrated } = useVehicle();

  return (
    <div>
      {settings["announcement"]?.trim() && (
        <div className="bg-ink px-4 py-2 text-center text-sm font-semibold text-ink-foreground">{settings["announcement"]}</div>
      )}
      {/* Hero: vehicle selector + AI shopper are the stars */}
      <section className="relative overflow-hidden border-b border-border">
        <div className="dot-grid absolute inset-0 -z-10 [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]" />
        <div className="container-page py-6 sm:py-8 lg:py-10">
          <div className="mx-auto max-w-3xl text-center">
            <div className="eyebrow fade-up mb-4">AI car accessories finder · Nigeria</div>
            <h1 className="fade-up fade-up-delay-1 text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
              {settings["hero_title"]?.trim() ? (
                settings["hero_title"]
              ) : (
                <>
                  Tell us your car. <span className="text-primary">We'll find what fits.</span>
                </>
              )}
            </h1>
            <p className="fade-up fade-up-delay-2 mx-auto mt-4 max-w-xl text-base text-muted-foreground sm:text-lg">
              {settings["hero_subtitle"]?.trim() || "Get smarter car accessory recommendations based on your vehicle, budget and lifestyle."}
            </p>
          </div>

          <div className="fade-up fade-up-delay-3 mx-auto mt-6 grid max-w-6xl items-center gap-6 sm:grid-cols-2">
            <InstallationCarousel rows={featuredInstallations(installations).length ? featuredInstallations(installations) : installations} />
            <div>
              {hydrated && vehicle && (
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-primary-soft px-3 py-2 text-sm">
                  <span>
                    Shopping for: <b>{vehicleLabel(vehicle)}</b>
                  </span>
                  {raw.indexableModelIds.includes(vehicle.modelId) ? <Link to="/$slug" params={{ slug: `${vehicle.makeSlug}-${vehicle.modelSlug}-accessories` }} search={{}} className="font-semibold text-primary hover:underline">
                    See what fits →
                  </Link> : <Link to="/shop" className="font-semibold text-primary hover:underline">See what fits →</Link>}
                </div>
              )}
              <AiPromptBox />
              <nav aria-label="Shop popular accessories" className="mt-5 flex flex-wrap justify-center gap-3 border-t border-border pt-4">
                <Button asChild variant="outline"><Link to="/$slug" params={{ slug: "seat-covers" }}>Shop Seat Covers <ArrowRight className="size-4" /></Link></Button>
                <Button asChild variant="outline"><Link to="/$slug" params={{ slug: "car-floor-mats" }}>Shop Floor Mats <ArrowRight className="size-4" /></Link></Button>
                <Button asChild variant="outline"><Link to="/vehicles">Shop by Vehicle <ArrowRight className="size-4" /></Link></Button>
              </nav>
            </div>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-muted-foreground sm:col-span-2">
              <span className="inline-flex items-center gap-1.5"><Database className="size-3.5 text-primary" /> {data.productCount} real products in stock catalogue</span>
              <span className="inline-flex items-center gap-1.5"><BadgeCheck className="size-3.5 text-primary" /> Fitment checked against your vehicle</span>
              <span className="inline-flex items-center gap-1.5"><ShieldCheck className="size-3.5 text-primary" /> Only products we actually stock</span>
            </div>
          </div>
        </div>
      </section>

      <HomeReviews />

      {/* Quick options */}
      <section className="container-page py-14">
        <SectionHeading eyebrow="Quick shopping" title="What do you want to improve?" description="Pick a goal and we'll build recommendations from products that fit your car." />
        <QuickOptions />
      </section>

      {/* Essentials */}
      <section className="container-page py-14">
        <SectionHeading
          eyebrow="Essentials"
          title={settings["essentials_title"]?.trim() || "Every car owner's must-haves"}
          description="The accessories our assistant recommends most often — real products, real prices."
          action={
            <Button asChild variant="outline">
              <Link to="/shop">Browse all <ArrowRight className="size-4" /></Link>
            </Button>
          }
        />
        <ProductGrid className="md:grid-cols-5 lg:grid-cols-5">
          {data.featured.map((p, i) => (
            <ProductCard key={p.id} product={p} priority={i < 2} />
          ))}
        </ProductGrid>
      </section>

      {/* Seat covers */}
      {data.seatCovers.length > 0 && (
        <section className="container-page pb-14">
          <SectionHeading
            eyebrow="Seat covers"
            title={settings["seat_covers_title"]?.trim() || "Most viewed car seat covers"}
            description="Leather and quilted seat covers — universal and custom-fit sets for Nigerian cars."
            action={
              <Button asChild variant="outline">
                <Link to="/$slug" params={{ slug: "seat-covers" }}>All seat covers <ArrowRight className="size-4" /></Link>
              </Button>
            }
          />
          <ProductGrid className="md:grid-cols-5 lg:grid-cols-5">
            {data.seatCovers.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </ProductGrid>
        </section>
      )}

      {/* Road safety */}
      {data.roadSafety.length > 0 && (
        <section className="container-page pb-14">
          <SectionHeading
            eyebrow="Road safety"
            title="Recommended Road Safety Accessories"
            description="Emergency, breakdown and security gear every Nigerian driver should carry — the items FRSC checks for first, then recommended safety accessories."
            action={
              <Button asChild variant="outline">
                <Link to="/collections/$slug" params={{ slug: "frsc-must-have-car-accessories" }}>See the FRSC list <ArrowRight className="size-4" /></Link>
              </Button>
            }
          />
          <ProductGrid className="md:grid-cols-5 lg:grid-cols-5">
            {data.roadSafety.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </ProductGrid>
        </section>
      )}

      {/* Popular vehicles */}
      <section className="border-y border-border bg-secondary/40">
        <div className="container-page py-14">
          <SectionHeading
            eyebrow="Shop by vehicle"
            title="Popular cars in Nigeria"
            description="Dedicated accessory pages for the cars Nigerians actually drive."
            action={
              <Button asChild variant="outline">
                <Link to="/vehicles">All vehicles <ArrowRight className="size-4" /></Link>
              </Button>
            }
          />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {data.featuredModels.slice(0, 12).map((m) => (
              <Link
                key={m.id}
                to="/$slug"
                params={{ slug: `${m.makeSlug}-${m.slug}-accessories` }}
                className="surface-card surface-card-hover flex flex-col gap-1 p-4"
              >
                <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">{m.makeName}</span>
                <span className="text-base font-extrabold">{m.name}</span>
                <span className="text-xs text-muted-foreground">{m.body_type === "suv" ? "SUV" : m.body_type.charAt(0).toUpperCase() + m.body_type.slice(1)} · {m.seats} seats</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="container-page pb-6">
        <SectionHeading eyebrow="Categories" title="Browse by category" />
        <div className="flex flex-wrap gap-2">
          {data.categories.map((c) => (
            <Link key={c.id} to="/$slug" params={{ slug: c.slug }} className="rounded-full border border-border bg-background px-4 py-2 text-sm font-semibold transition-colors hover:border-primary hover:text-primary">
              {c.name}
            </Link>
          ))}
        </div>
      </section>

      {/* New car CTA */}
      <section className="container-page py-14">
        <div className="surface-panel flex flex-col items-start gap-6 overflow-hidden p-8 sm:flex-row sm:items-center sm:justify-between sm:p-10">
          <div className="max-w-xl">
            <div className="eyebrow mb-2">New car owner?</div>
            <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Just bought a car? Get your starter pack.</h2>
            <p className="mt-2 text-muted-foreground">Safety essentials, interior protection, comfort and tech — prioritised so you know exactly what to buy first.</p>
          </div>
          <Button asChild size="xl" className="shrink-0">
            <Link to="/new-car">I Just Bought a Car <ArrowRight className="size-4" /></Link>
          </Button>
        </div>
      </section>

      {/* Curated recommendation collections */}
      <section className="container-page pb-16">
        <SectionHeading
          eyebrow="Car accessories recommendations"
          title="Curated lists for how you drive"
          description="FRSC must-haves, budget picks, brand and body-type guides — all built from real products and prices."
          action={
            <Button asChild variant="outline">
              <Link to="/collections">All lists <ArrowRight className="size-4" /></Link>
            </Button>
          }
        />
        <CollectionLinks />
      </section>

      {!!featuredInstallations(installations).length && <section className="container-page pb-14"><SectionHeading eyebrow="Real Carfanzy installations" title="Real cars. Real upgrades." description="See Carfanzy installations and find inspiration for your next interior upgrade." action={<Button asChild variant="outline"><Link to="/installations">View all installations <ArrowRight className="size-4" /></Link></Button>} /><InstallationGallery rows={featuredInstallations(installations)} compact /></section>}

      {/* Store trust */}
      <section className="border-t border-border bg-secondary/30">
        <div className="container-page grid items-stretch gap-8 py-14 lg:grid-cols-2 lg:gap-10 lg:py-20">
          <figure className="min-h-[320px] overflow-hidden rounded-lg border border-border bg-muted sm:min-h-[440px] lg:min-h-[560px]">
            <img
              src={storeAsset.url}
              alt="Carfanzy Accessories physical store at 98 Awolowo Way, Ikeja (Opposite MAN House, Adjacent SLOT HQ), Lagos"
              width={1448}
              height={1086}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover"
            />
          </figure>

          <div className="flex flex-col justify-center">
            <div className="eyebrow mb-4">Shop with confidence</div>
            <h2 className="max-w-xl text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">
              Why Choose CarAccessories.ng?
            </h2>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              CarAccessories.ng is a brand of Carfanzy Accessories — combining a physical Ikeja store, practical product guidance and nationwide order support for Nigerian car owners.
            </p>

            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              <div className="rounded-lg border border-border bg-background p-5">
                <h3 className="text-lg font-extrabold">Physical Store</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">Inspect products at 98 Awolowo Way, Ikeja (Opposite MAN House, Adjacent SLOT HQ), Lagos.</p>
              </div>
              <div className="rounded-lg border border-border bg-background p-5">
                <h3 className="text-lg font-extrabold">Fitment Support</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">Confirm your car model before purchase.</p>
              </div>
              <div className="rounded-lg border border-border bg-background p-5">
                <h3 className="text-lg font-extrabold">Fast Delivery</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">Same-day in Lagos, with convenient nationwide delivery.</p>
              </div>
              <div className="rounded-lg border border-border bg-background p-5">
                <h3 className="text-lg font-extrabold">WhatsApp Ordering</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">Every product sends its exact URL and details.</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
