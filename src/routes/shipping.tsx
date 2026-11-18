import { createFileRoute } from "@tanstack/react-router";
import { breadcrumbLd, jsonLd, pageMeta, SITE_NAME } from "@/lib/seo";
import { Breadcrumbs } from "@/components/site/Shared";
import { Truck, Clock, MapPin, PackageCheck } from "lucide-react";
import { STORE_POLICY } from "@/lib/store-policy";

const TITLE = `Shipping & Delivery — ${SITE_NAME}`;
const DESC = "CarAccessories.ng offers same-day delivery within Lagos and 1–2 day delivery to other Nigerian states. Free delivery on eligible orders. Track your order via WhatsApp.";

export const Route = createFileRoute("/shipping")({
  head: () => ({
    ...pageMeta({ title: TITLE, description: DESC, path: "/shipping" }),
    scripts: [
      jsonLd(breadcrumbLd([{ name: "Home", path: "/" }, { name: "Shipping & Delivery", path: "/shipping" }])),
      jsonLd({
        "@context": "https://schema.org",
        "@type": "ShippingRateSettings",
        shippingLabel: "Nationwide delivery",
        shippingRate: { "@type": "MonetaryAmount", value: "0", currency: "NGN" },
        doesNotShip: "false",
        shippingDestination: { "@type": "DefinedRegion", addressCountry: "NG" },
        deliveryTime: {
          "@type": "ShippingDeliveryTime",
          handlingTime: { "@type": "QuantitativeValue", minValue: "0", maxValue: "1", unitCode: "DAY" },
          transitTime: { "@type": "QuantitativeValue", minValue: "0", maxValue: String(STORE_POLICY.outsideLagosDelivery.maxDays), unitCode: "DAY" },
        },
      }),
    ],
  }),
  component: ShippingPage,
});

function ShippingPage() {
  return (
    <div className="container-page py-8">
      <Breadcrumbs items={[{ name: "Shipping & Delivery" }]} />
      <header className="mb-10 max-w-2xl">
        <div className="eyebrow mb-2">Delivery</div>
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Shipping & Delivery Information</h1>
        <p className="mt-3 text-muted-foreground">Fast, reliable delivery across Nigeria. Same-day service in Lagos and 1–2 day delivery everywhere else.</p>
      </header>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <DeliveryCard icon={Truck} title="Same-day Lagos" text="Orders placed and confirmed before 2:00 PM are delivered the same day within Lagos." />
        <DeliveryCard icon={Clock} title="1–2 days nationwide" text="Orders outside Lagos are dispatched within 24 hours and delivered within 1–2 business days." />
        <DeliveryCard icon={PackageCheck} title="Order confirmation" text="We confirm availability and total cost via WhatsApp before dispatch." />
        <DeliveryCard icon={MapPin} title="Track your order" text="Get delivery updates and rider details directly on WhatsApp at 0816 738 6753." />
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          <section className="surface-card p-6 sm:p-8">
            <h2 className="text-xl font-extrabold tracking-tight">Delivery areas</h2>
            <p className="mt-3 text-muted-foreground">We deliver to all 36 states in Nigeria. Lagos orders enjoy same-day delivery where the address is accessible before our cut-off time. Remote or hard-to-reach locations may take an extra day.</p>
          </section>

          <section className="surface-card p-6 sm:p-8">
            <h2 className="text-xl font-extrabold tracking-tight">Shipping costs</h2>
            <p className="mt-3 text-muted-foreground">Shipping fees depend on your location and order size. We will show the exact delivery cost when we confirm your order on WhatsApp. Free delivery may apply to large orders or selected promotions.</p>
          </section>

          <section className="surface-card p-6 sm:p-8">
            <h2 className="text-xl font-extrabold tracking-tight">What happens after you order</h2>
            <ol className="mt-4 list-decimal space-y-3 pl-5 text-muted-foreground">
              <li>Add items to cart and tap <strong>WhatsApp Check out</strong>.</li>
              <li>We receive your order list and location on WhatsApp.</li>
              <li>We confirm stock, total price and delivery fee.</li>
              <li>You make payment and we dispatch the same or next business day.</li>
              <li>You receive your items with a delivery update.</li>
            </ol>
          </section>

          <section className="surface-card p-6 sm:p-8">
            <h2 className="text-xl font-extrabold tracking-tight">Failed or rescheduled delivery</h2>
            <p className="mt-3 text-muted-foreground">If you are not available to receive your order, we will attempt redelivery once at no extra charge. Subsequent attempts may attract a redelivery fee.</p>
          </section>
        </div>

        <aside className="surface-panel h-fit p-6 sm:p-8">
          <h2 className="text-lg font-extrabold tracking-tight">Delivery estimates</h2>
          <ul className="mt-4 space-y-4 text-sm text-muted-foreground">
            <li className="flex justify-between border-b border-border pb-3"><span>Lagos (same day)</span><span className="font-semibold text-foreground">0–1 day</span></li>
            <li className="flex justify-between border-b border-border pb-3"><span>South-West</span><span className="font-semibold text-foreground">1–2 days</span></li>
            <li className="flex justify-between border-b border-border pb-3"><span>Abuja & South-South</span><span className="font-semibold text-foreground">1–2 days</span></li>
            <li className="flex justify-between border-b border-border pb-3"><span>North & East</span><span className="font-semibold text-foreground">1–2 days</span></li>
          </ul>
          <div className="mt-6">
            <p className="text-sm text-muted-foreground">Questions about your delivery?</p>
            <a href="https://wa.me/2348167386753" className="mt-3 inline-flex w-full items-center justify-center rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90">Message us on WhatsApp</a>
          </div>
        </aside>
      </div>
    </div>
  );
}

function DeliveryCard({ icon: Icon, title, text }: { icon: typeof Truck; title: string; text: string }) {
  return (
    <div className="surface-card surface-card-hover p-6">
      <Icon className="size-7 text-primary" />
      <h2 className="mt-4 text-base font-extrabold tracking-tight">{title}</h2>
      <p className="mt-2 text-sm text-muted-foreground">{text}</p>
    </div>
  );
}
