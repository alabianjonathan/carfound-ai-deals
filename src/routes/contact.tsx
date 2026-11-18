import { createFileRoute, Link } from "@tanstack/react-router";
import { queryOptions } from "@tanstack/react-query";
import { getVehicleCategoryPage } from "@/lib/vc.functions";
import { formatNaira } from "@/lib/format";
import { trackWhatsAppClick } from "@/lib/whatsapp-track";
import { Button } from "@/components/ui/button";
import storeAsset from "@/assets/carfanzy-store-ikeja.webp.asset.json";
import { breadcrumbLd, BUSINESS, jsonLd, SITE_NAME } from "@/lib/seo";
import { loadSeo, seoMeta, seoTextFor } from "@/lib/seo-pages";
import { Breadcrumbs } from "@/components/site/Shared";
import { MapPin, Phone, Clock, MessageCircle, Mail } from "lucide-react";


export const Route = createFileRoute("/contact")({
  loader: async ({ context }) => ({ seo: await loadSeo(context), fitting: await context.queryClient.ensureQueryData(queryOptions({ queryKey: ["vc-page", "seat-covers", "toyota-camry"], queryFn: () => getVehicleCategoryPage({ data: { prefix: "seat-covers", vehicleParam: "toyota-camry" } }), staleTime: 60_000 })) }),
  head: ({ loaderData }) => ({
    ...seoMeta(loaderData?.seo, "contact"),
    scripts: [
      jsonLd(breadcrumbLd([{ name: "Home", path: "/" }, { name: "Contact Us", path: "/contact" }])),
      jsonLd({
        "@context": "https://schema.org",
        "@type": "ContactPage",
        name: seoTextFor(loaderData?.seo, "contact").title,
        url: "https://caraccessories.ng/contact",
        mainEntity: {
          "@type": "Organization",
          name: "Carfanzy Accessories",
          telephone: "+2348167386753",
          url: "https://caraccessories.ng",
          address: BUSINESS.address,
          contactPoint: {
            "@type": "ContactPoint",
            telephone: "+2348167386753",
            contactType: "Customer Service",
            availableLanguage: ["English"],
            areaServed: "NG",
          },
        },
      }),
    ],
  }),
  component: ContactPage,
});

function ContactPage() {
  const { fitting } = Route.useLoaderData();
  const confirmedFees = fitting && "data" in fitting ? fitting.data.specific.filter((product) => product.installation_available && product.installation_price != null) : [];
  const bookingMessage = encodeURIComponent("Hello CarAccessories.ng, I would like to book fitting at the Ikeja store. Please ask me for my car make, model, year and trim, the product I want fitted, and seat or dashboard photos. Please confirm compatibility, available appointment times and the total fitting fee before I visit.");
  return (
    <div className="container-page py-8">
      <Breadcrumbs items={[{ name: "Contact Us" }]} />
      <header className="mb-10 max-w-2xl">
        <div className="eyebrow mb-2">Get in touch</div>
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Contact CarAccessories.ng</h1>
        <p className="mt-3 text-muted-foreground">Have a question about fitment, delivery or an order? We are one WhatsApp message away.</p>
      </header>

      <section className="mb-10 border-y border-border py-6">
        <h2 className="text-2xl font-extrabold">Book fitting at our Ikeja store</h2>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-muted-foreground">Visit 98 Awolowo Way, Ikeja — opposite MAN House, adjacent SLOT HQ. Monday–Saturday, 9am–6:30pm; Sunday closed. Send your car details and product choice before visiting so we can confirm fit, parts, appointment availability and labour charges.</p>
        {confirmedFees.length > 0 && <div className="mt-4"><h3 className="text-sm font-bold">Confirmed catalogue fitting fees</h3><ul className="mt-2 space-y-2 text-sm">{confirmedFees.map((product) => <li key={product.id}><Link to="/product/$slug" params={{ slug: product.slug }} className="text-primary hover:underline">{product.name}</Link> — {formatNaira(product.installation_price ?? 0)} fitting, separate from the product price.</li>)}</ul></div>}
        <p className="mt-3 text-sm text-muted-foreground">Android-screen fitting, adapters and any other unlisted charges: confirm on WhatsApp. Catalogue product photos are not installation photographs; ask for recent installation photos before booking.</p>
        <div className="mt-5 flex flex-wrap gap-3"><Button asChild><a href={`https://wa.me/2348167386753?text=${bookingMessage}`} onClick={() => trackWhatsAppClick({ source: "installation_booking", label: "ikeja" })} target="_blank" rel="noopener noreferrer"><MessageCircle className="size-4" /> Book on WhatsApp</a></Button><Button asChild variant="outline"><a href="https://www.google.com/maps/dir/?api=1&destination=98+Awolowo+Way+Ikeja+Lagos+Nigeria" target="_blank" rel="noopener noreferrer"><MapPin className="size-4" /> Directions to the store</a></Button></div>
        <figure className="mt-6 max-w-xl"><img src={storeAsset.url} alt="Carfanzy Accessories store at 98 Awolowo Way, Ikeja" width={1448} height={1086} loading="lazy" className="aspect-[4/3] w-full rounded-lg object-cover" /><figcaption className="mt-2 text-xs text-muted-foreground">Our Ikeja storefront</figcaption></figure>
      </section>
      <div className="grid gap-8 lg:grid-cols-[1fr_420px]">
        <div className="grid gap-4 sm:grid-cols-2">
          <ContactCard icon={MessageCircle} title="WhatsApp" value="0816 738 6753" href="https://wa.me/2348167386753" label="Chat now" />
          <ContactCard icon={Phone} title="Phone" value="0816 738 6753" href="tel:+2348167386753" label="Call us" />
          <ContactCard icon={Mail} title="Email" value="support@caraccessories.ng" href="mailto:support@caraccessories.ng" label="Send email" />
          <ContactCard icon={Clock} title="Hours" value="Mon–Sat, 9am–6:30pm · Sunday closed" href="#" label="Lagos time (WAT)" />
        </div>

        <aside className="surface-panel h-fit p-6 sm:p-8">
          <h2 className="text-lg font-extrabold tracking-tight">Visit our office</h2>
          <address className="mt-4 not-italic text-sm leading-relaxed text-muted-foreground">
            <span className="flex items-start gap-3"><MapPin className="size-5 shrink-0 text-primary" /> Carfanzy Accessories<br />98 Awolowo Way, Ikeja (Opposite MAN House, Adjacent SLOT HQ), Lagos<br />Nigeria</span>
          </address>
          <div className="mt-6 border-t border-border pt-6">
            <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground">Delivery coverage</h3>
            <p className="mt-2 text-sm text-muted-foreground"><strong>Same day</strong> within Lagos</p>
            <p className="text-sm text-muted-foreground"><strong>1–2 days</strong> outside Lagos</p>
          </div>
          <a href="https://wa.me/2348167386753" className="mt-6 inline-flex w-full items-center justify-center rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90">Start a WhatsApp chat</a>
        </aside>
      </div>
    </div>
  );
}

function ContactCard({ icon: Icon, title, value, href, label }: { icon: typeof Phone; title: string; value: string; href: string; label: string }) {
  return (
    <a href={href} className="surface-card surface-card-hover flex flex-col p-6">
      <Icon className="size-7 text-primary" />
      <h2 className="mt-4 text-base font-extrabold tracking-tight">{title}</h2>
      <p className="mt-1 text-sm font-semibold text-foreground">{value}</p>
      <span className="mt-auto pt-4 text-sm font-semibold text-primary">{label} →</span>
    </a>
  );
}
