import { createFileRoute, Link } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { ArrowRight, BadgeCheck, Database, ShieldCheck } from "lucide-react";
import { getHomeData } from "@/lib/catalog.functions";
import { pageMeta, jsonLd, SITE_NAME } from "@/lib/seo";
import { AiPromptBox } from "@/components/site/AiPromptBox";
import { QuickOptions } from "@/components/site/QuickOptions";
import { CollectionLinks } from "@/components/site/CollectionLinks";
import { ProductCard, ProductGrid } from "@/components/site/ProductCard";
import { SectionHeading } from "@/components/site/Shared";
import { useVehicle } from "@/lib/session";
import { vehicleLabel } from "@/lib/format";
import { Button } from "@/components/ui/button";

const homeQuery = queryOptions({ queryKey: ["home", "v3"], queryFn: () => getHomeData(), staleTime: 60_000 });

const TITLE = "CarAccessories.ng — Tell us your car. We'll find what fits.";
const DESC = "AI-powered car accessories shopping for Nigeria. Select your make, model and year to get accessories that actually fit — seat covers, mats, safety kits and more, within your budget.";

export const Route = createFileRoute("/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(homeQuery),
  head: () => ({
    ...pageMeta({ title: TITLE, description: DESC, path: "/" }),
    scripts: [
      jsonLd({
        "@context": "https://schema.org",
        "@type": "WebSite",
        name: SITE_NAME,
        url: "/",
        description: DESC,
        potentialAction: { "@type": "SearchAction", target: "/shop?q={search_term_string}", "query-input": "required name=search_term_string" },
      }),
      jsonLd({ "@context": "https://schema.org", "@type": "OnlineStore", name: SITE_NAME, url: "/", areaServed: "NG", currenciesAccepted: "NGN", slogan: "Your car. Your style." }),
    ],
  }),
  component: HomePage,
});

function HomePage() {
  const { data: raw } = useSuspenseQuery(homeQuery);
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
        <div className="container-page py-12 sm:py-16 lg:py-20">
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

          <div className="fade-up fade-up-delay-3 mx-auto mt-8 max-w-4xl">
            <div className="surface-panel p-4 sm:p-6">
              {hydrated && vehicle && (
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-primary-soft px-3 py-2 text-sm">
                  <span>
                    Shopping for: <b>{vehicleLabel(vehicle)}</b>
                  </span>
                  <Link to="/$vehicleSlug" params={{ vehicleSlug: `${vehicle.makeSlug}-${vehicle.modelSlug}-accessories` }} search={vehicle.year ? { year: vehicle.year } : {}} className="font-semibold text-primary hover:underline">
                    See what fits →
                  </Link>
                </div>
              )}
              <AiPromptBox />
            </div>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1.5"><Database className="size-3.5 text-primary" /> {data.productCount} real products in stock catalogue</span>
              <span className="inline-flex items-center gap-1.5"><BadgeCheck className="size-3.5 text-primary" /> Fitment checked against your vehicle</span>
              <span className="inline-flex items-center gap-1.5"><ShieldCheck className="size-3.5 text-primary" /> Recommendations never invented</span>
            </div>
          </div>
        </div>
      </section>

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
            <ProductCard key={p.id} product={p} priority={i < 5} />
          ))}
        </ProductGrid>
      </section>

      {/* Seat covers */}
      {data.seatCovers.length > 0 && (
        <section className="container-page pb-14">
          <SectionHeading
            eyebrow="Seat covers"
            title={settings["seat_covers_title"]?.trim() || "Most viewed car seat covers"}
            description="The leather seat covers Nigerian drivers look at most — universal fit for sedans and SUVs."
            action={
              <Button asChild variant="outline">
                <Link to="/category/$slug" params={{ slug: "seat-covers" }}>All seat covers <ArrowRight className="size-4" /></Link>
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
            description="Emergency, breakdown and security gear every Nigerian driver should carry — FRSC essentials first."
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
                to="/$vehicleSlug"
                params={{ vehicleSlug: `${m.makeSlug}-${m.slug}-accessories` }}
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
            <Link key={c.id} to="/category/$slug" params={{ slug: c.slug }} className="rounded-full border border-border bg-background px-4 py-2 text-sm font-semibold transition-colors hover:border-primary hover:text-primary">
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
    </div>
  );
}
