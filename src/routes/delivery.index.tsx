import { createFileRoute, Link } from "@tanstack/react-router";
import { MapPin, Truck } from "lucide-react";
import { CITIES } from "@/lib/cities";
import { breadcrumbLd, jsonLd, pageMeta } from "@/lib/seo";
import { Breadcrumbs, SectionHeading } from "@/components/site/Shared";

const TITLE = "Car Accessories Delivery Across Nigeria | CarAccessories.ng";
const DESC =
  "CarAccessories.ng delivers car accessories to Lagos, Abuja, Port Harcourt, Ibadan, Enugu, Kano and more. See real delivery times per city and shop online.";

export const Route = createFileRoute("/delivery/")({
  head: () => ({
    ...pageMeta({ title: TITLE, description: DESC, path: "/delivery" }),
    scripts: [jsonLd(breadcrumbLd([{ name: "Home", path: "/" }, { name: "Delivery locations", path: "/delivery" }]))],
  }),
  component: CitiesHub,
});

function CitiesHub() {
  return (
    <div className="container-page py-8">
      <Breadcrumbs items={[{ name: "Delivery locations" }]} />
      <header className="max-w-2xl">
        <div className="eyebrow mb-2">Where we deliver</div>
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Car Accessories Delivery Across Nigeria</h1>
        <p className="mt-4 text-[15px] leading-relaxed text-foreground/85">
          CarAccessories.ng is an online car accessories store. We deliver nationwide, and these are the cities we ship to most — each with its own
          delivery route and realistic timing. Every city below is a delivery location, not a branch: our only walk-in shop is at 98 Awolowo Way, Ikeja,
          Lagos.
        </p>
      </header>

      <section className="mt-10">
        <SectionHeading title="Pick your city" description="Products, delivery times and ordering details for each city." />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {CITIES.map((c) => (
            <Link key={c.slug} to="/delivery/$city" params={{ city: c.slug }} className="surface-card surface-card-hover p-5">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                <MapPin className="size-4 text-primary" /> {c.state}
              </div>
              <h2 className="mt-2 text-lg font-extrabold tracking-tight">Car accessories in {c.name}</h2>
              <p className="mt-2 flex items-start gap-2 text-sm text-muted-foreground">
                <Truck className="mt-0.5 size-4 shrink-0 text-primary" /> {c.eta}
              </p>
              <p className="mt-2 text-sm text-muted-foreground">{c.dispatch}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="mt-14 max-w-3xl">
        <SectionHeading title="Not in one of these cities?" />
        <p className="text-sm leading-relaxed text-muted-foreground">
          We deliver to all 36 states. Message us on{" "}
          <a href="https://wa.me/2348167386753" target="_blank" rel="noopener noreferrer" className="font-semibold text-primary hover:underline">
            WhatsApp
          </a>{" "}
          with your location and we will confirm the delivery time and fee before you pay. See{" "}
          <Link to="/shipping" className="font-semibold text-primary hover:underline">shipping &amp; delivery</Link> for full details.
        </p>
      </section>
    </div>
  );
}
