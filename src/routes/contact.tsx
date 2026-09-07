import { createFileRoute } from "@tanstack/react-router";
import { breadcrumbLd, jsonLd, SITE_NAME } from "@/lib/seo";
import { loadSeo, seoMeta, seoTextFor } from "@/lib/seo-pages";
import { Breadcrumbs } from "@/components/site/Shared";
import { MapPin, Phone, Clock, MessageCircle, Mail } from "lucide-react";

const TITLE = `Contact Us — ${SITE_NAME}`;
const DESC = "Contact CarAccessories.ng by WhatsApp, phone or in person. Visit us at 98 Obafemi Awolowo Way, Allen, Ikeja, Lagos. Same-day delivery in Lagos, 2–3 days nationwide.";

export const Route = createFileRoute("/contact")({
  loader: async ({ context }) => ({ seo: await loadSeo(context) }),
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
          address: {
            "@type": "PostalAddress",
            streetAddress: "98 Obafemi Awolowo Way, Allen",
            addressLocality: "Ikeja",
            addressRegion: "Lagos",
            postalCode: "100001",
            addressCountry: "NG",
          },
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
  return (
    <div className="container-page py-8">
      <Breadcrumbs items={[{ name: "Contact Us" }]} />
      <header className="mb-10 max-w-2xl">
        <div className="eyebrow mb-2">Get in touch</div>
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Contact CarAccessories.ng</h1>
        <p className="mt-3 text-muted-foreground">Have a question about fitment, delivery or an order? We are one WhatsApp message away.</p>
      </header>

      <div className="grid gap-8 lg:grid-cols-[1fr_420px]">
        <div className="grid gap-4 sm:grid-cols-2">
          <ContactCard icon={MessageCircle} title="WhatsApp" value="0816 738 6753" href="https://wa.me/2348167386753" label="Chat now" />
          <ContactCard icon={Phone} title="Phone" value="0816 738 6753" href="tel:+2348167386753" label="Call us" />
          <ContactCard icon={Mail} title="Email" value="support@caraccessories.ng" href="mailto:support@caraccessories.ng" label="Send email" />
          <ContactCard icon={Clock} title="Hours" value="Mon – Sat, 9am – 6pm" href="#" label="Lagos time (WAT)" />
        </div>

        <aside className="surface-panel h-fit p-6 sm:p-8">
          <h2 className="text-lg font-extrabold tracking-tight">Visit our office</h2>
          <address className="mt-4 not-italic text-sm leading-relaxed text-muted-foreground">
            <span className="flex items-start gap-3"><MapPin className="size-5 shrink-0 text-primary" /> Carfanzy Accessories<br />98 Obafemi Awolowo Way, Allen<br />Ikeja, Lagos 100001<br />Nigeria</span>
          </address>
          <div className="mt-6 border-t border-border pt-6">
            <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground">Delivery coverage</h3>
            <p className="mt-2 text-sm text-muted-foreground"><strong>Same day</strong> within Lagos</p>
            <p className="text-sm text-muted-foreground"><strong>2–3 days</strong> outside Lagos</p>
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
