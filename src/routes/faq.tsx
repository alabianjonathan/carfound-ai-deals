import { createFileRoute, Link } from "@tanstack/react-router";
import { breadcrumbLd, faqLd, jsonLd, SITE_NAME } from "@/lib/seo";
import { loadSeo, seoMeta } from "@/lib/seo-pages";
import { Breadcrumbs } from "@/components/site/Shared";


const FAQS = [
  { q: "How does the AI shopping assistant work?", a: "Tell the assistant your car make, model, year, budget and what you need. It searches our real catalogue and ranks products by compatibility, price and relevance — never inventing items or prices." },
  { q: "Do you deliver outside Lagos?", a: "Yes. We deliver nationwide. Lagos orders placed before 2:00 PM get same-day delivery; orders outside Lagos arrive within 1–2 business days." },
  { q: "How do I pay?", a: "Checkout sends your order to WhatsApp. We confirm stock and total cost, then you pay by bank transfer or another agreed method." },
  { q: "Can I return a product?", a: "Yes. Unused items in original packaging can be returned within 3 days. Custom-fit and made-to-order products are non-returnable." },
  { q: "How do I know a product will fit my car?", a: "Use the vehicle selector or tell the AI assistant your car details. We only recommend products marked compatible with your make, model and year." },
  { q: "Are the products really in stock?", a: "We confirm availability during WhatsApp checkout before you pay. Catalogue availability is updated regularly." },
  { q: "Do you install accessories?", a: "Yes. Professional installation is available at Carfanzy Accessories in Ikeja for eligible products, including seat covers and floor mats. Contact us on WhatsApp with your car details and product choice to confirm fitment, appointment availability and fitting costs before visiting.", installation: true },
  { q: "Where is your office?", a: "Carfanzy Accessories is located at 98 Awolowo Way, Ikeja (Opposite MAN House, Adjacent SLOT HQ), Lagos, Nigeria." },
];

export const Route = createFileRoute("/faq")({
  loader: async ({ context }) => ({ seo: await loadSeo(context) }),
  head: ({ loaderData }) => ({
    ...seoMeta(loaderData?.seo, "faq"),
    scripts: [
      jsonLd(breadcrumbLd([{ name: "Home", path: "/" }, { name: "FAQ", path: "/faq" }])),
      jsonLd(faqLd(FAQS)),
    ],
  }),
  component: FaqPage,
});

function FaqPage() {
  return (
    <div className="container-page py-8">
      <Breadcrumbs items={[{ name: "FAQ" }]} />
      <header className="mb-10 max-w-2xl">
        <div className="eyebrow mb-2">Help centre</div>
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Frequently Asked Questions</h1>
        <p className="mt-3 text-muted-foreground">Quick answers about shopping, delivery, returns and fitment on CarAccessories.ng.</p>
      </header>

      <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
        <div className="space-y-4">
          {FAQS.map((f, i) => (
            <section key={i} className="surface-card p-6 sm:p-8">
              <h2 className="text-lg font-extrabold tracking-tight">{f.q}</h2>
              <p className="mt-2 text-muted-foreground">{f.a}</p>
              {"installation" in f && f.installation && <Link to="/installations" className="mt-3 inline-block font-semibold text-primary hover:underline">View real installations and booking options →</Link>}
            </section>
          ))}
        </div>

        <aside className="surface-panel h-fit p-6 sm:p-8">
          <h2 className="text-lg font-extrabold tracking-tight">Still have a question?</h2>
          <p className="mt-2 text-sm text-muted-foreground">Our team is available on WhatsApp to help with fitment, orders and anything else.</p>
          <a href="https://wa.me/2348167386753" className="mt-4 inline-flex w-full items-center justify-center rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90">Chat on WhatsApp</a>
          <div className="mt-6 border-t border-border pt-6 text-sm text-muted-foreground">
            <p className="font-semibold text-foreground">Carfanzy Accessories</p>
            <p className="mt-1">98 Awolowo Way, Ikeja (Opposite MAN House, Adjacent SLOT HQ), Lagos</p>
            <p className="mt-2">0816 738 6753</p>
          </div>
        </aside>
      </div>
    </div>
  );
}
