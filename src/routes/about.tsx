import { createFileRoute, Link } from "@tanstack/react-router";
import { breadcrumbLd, BUSINESS, jsonLd, SITE_NAME } from "@/lib/seo";
import { loadSeo, seoMeta, seoTextFor } from "@/lib/seo-pages";
import storeAsset from "@/assets/carfanzy-store-ikeja.webp.asset.json";
import { Breadcrumbs } from "@/components/site/Shared";
import { MapPin, Phone, Truck, ShieldCheck, Users, Headphones } from "lucide-react";


export const Route = createFileRoute("/about")({
  loader: async ({ context }) => ({ seo: await loadSeo(context) }),
  head: ({ loaderData }) => ({
    ...seoMeta(loaderData?.seo, "about", { image: BUSINESS.storeImage }),
    scripts: [
      jsonLd(breadcrumbLd([{ name: "Home", path: "/" }, { name: "About Us", path: "/about" }])),
      jsonLd({
        "@context": "https://schema.org",
        "@type": "AboutPage",
        name: seoTextFor(loaderData?.seo, "about").title,
        url: "https://caraccessories.ng/about",
        primaryImageOfPage: BUSINESS.storeImage,
        mainEntity: {
          "@type": ["Organization", "AutoPartsStore"],
          name: BUSINESS.legalName,
          url: "https://caraccessories.ng",
          image: BUSINESS.storeImage,
          brand: { "@type": "Brand", name: SITE_NAME },
          address: BUSINESS.address,
          telephone: BUSINESS.telephone,
          sameAs: [...BUSINESS.sameAs],
          areaServed: "Nigeria",
        },
      }),
    ],
  }),
  component: AboutPage,
});

function AboutPage() {
  return (
    <div className="container-page py-8">
      <Breadcrumbs items={[{ name: "About Us" }]} />
      <header className="mb-10 max-w-2xl">
        <div className="eyebrow mb-2">About us</div>
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Your car. Your style. Smarter shopping for Nigeria.</h1>
        <p className="mt-3 text-muted-foreground"><strong>CarAccessories.ng</strong> is an automotive accessories shopping and product discovery platform operated by <strong>Carfanzy Accessories</strong>. Browse vehicle-specific products, buying guides and shopping assistance for Nigerian car owners.</p>
        <p className="mt-3 text-muted-foreground"><a href="https://carfanzy.com/" className="font-semibold text-primary hover:underline">Carfanzy.com</a> is the official website of Carfanzy Accessories, covering product sales, our physical shop and professional installation. Both websites connect you with the same Ikeja team.</p>
      </header>

      <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
        <div className="space-y-8">
          <figure className="overflow-hidden rounded-2xl border border-border">
            <img
              src={storeAsset.url}
              alt="Carfanzy Accessories shop front at 98 Awolowo Way, Ikeja (Opposite MAN House, Adjacent SLOT HQ), Lagos — seat covers, floor mats, car electronics and safety accessories"
              width={1448}
              height={1086}
              loading="lazy"
              decoding="async"
              className="aspect-[4/3] w-full object-cover"
            />
            <figcaption className="px-4 py-2 text-xs text-muted-foreground">Our physical store at 98 Awolowo Way, Ikeja (Opposite MAN House, Adjacent SLOT HQ), Lagos.</figcaption>
          </figure>

          <section className="surface-card p-6 sm:p-8">
            <h2 className="text-xl font-extrabold tracking-tight">What we do</h2>
            <p className="mt-3 text-muted-foreground">
              We help Nigerian car owners find the right accessories without the guesswork. Tell us your make, model, year and budget, and our AI shopping assistant recommends products that actually fit your car — from seat covers and floor mats to FRSC safety kits, jacks, phone holders and more.
            </p>
            <p className="mt-3 text-muted-foreground">
              Our catalogue shows real products and prices in Nigerian Naira. Check each product’s stock status and vehicle compatibility guidance; our team confirms availability and suitability before payment. Universal-fit products may still need sizing checks.
            </p>
          </section>

          <section className="surface-card p-6 sm:p-8">
            <h2 className="text-xl font-extrabold tracking-tight">Why shop with us</h2>
            <ul className="mt-4 grid gap-4 sm:grid-cols-2">
              <li className="flex gap-3"><ShieldCheck className="size-5 shrink-0 text-primary" /><span className="text-sm text-muted-foreground"><strong>Fitment-first.</strong> We check compatibility before we recommend.</span></li>
              <li className="flex gap-3"><Truck className="size-5 shrink-0 text-primary" /><span className="text-sm text-muted-foreground"><strong>Fast delivery.</strong> Same day in Lagos; 1–2 days outside Lagos.</span></li>
              <li className="flex gap-3"><Users className="size-5 shrink-0 text-primary" /><span className="text-sm text-muted-foreground"><strong>Local support.</strong> A Nigerian team that understands Nigerian roads.</span></li>
              <li className="flex gap-3"><Headphones className="size-5 shrink-0 text-primary" /><span className="text-sm text-muted-foreground"><strong>WhatsApp checkout.</strong> Order and pay securely via WhatsApp.</span></li>
            </ul>
          </section>

          <section className="surface-card p-6 sm:p-8">
            <h2 className="text-xl font-extrabold tracking-tight">Our promise</h2>
            <p className="mt-3 text-muted-foreground">
              We believe buying car accessories should be as easy as ordering food. No fake discounts, no misleading claims, no compatibility confusion. Just the right product, delivered fast.
            </p>
          </section>
        </div>

        <aside className="surface-panel h-fit p-6 sm:p-8">
          <h2 className="text-lg font-extrabold tracking-tight">Carfanzy Accessories</h2>
          <address className="mt-4 not-italic text-sm leading-relaxed text-muted-foreground">
            <span className="flex items-start gap-3"><MapPin className="size-5 shrink-0 text-primary" /> 98 Awolowo Way, Ikeja (Opposite MAN House, Adjacent SLOT HQ), Lagos, Nigeria</span>
          </address>
          <div className="mt-4 flex items-center gap-3 text-sm text-muted-foreground">
            <Phone className="size-5 shrink-0 text-primary" />
            <a href="tel:+2348167386753" className="font-semibold hover:text-primary">0816 738 6753</a>
          </div>
          <p className="mt-4 text-sm text-muted-foreground">Mon–Sat, 9am–6:30pm WAT. Sunday closed.</p>
          <div className="mt-6 space-y-3 border-t border-border pt-6 text-sm text-muted-foreground">
            <p><strong>Same-day delivery</strong> within Lagos</p>
            <p><strong>1–2 day delivery</strong> outside Lagos</p>
            <p>WhatsApp checkout to <strong>0816 738 6753</strong></p>
          </div>
          <div className="mt-6 flex flex-col gap-2">
            <Link to="/contact" className="inline-flex items-center justify-center rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90">Contact us</Link>
            <Link to="/shop" className="inline-flex items-center justify-center rounded-lg border border-input bg-background px-4 py-2.5 text-sm font-semibold text-foreground hover:bg-accent">Browse products</Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
