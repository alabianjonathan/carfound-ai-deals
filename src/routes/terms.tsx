import { createFileRoute } from "@tanstack/react-router";
import { breadcrumbLd, jsonLd, pageMeta, SITE_NAME } from "@/lib/seo";
import { Breadcrumbs } from "@/components/site/Shared";

const TITLE = `Terms of Service — ${SITE_NAME}`;
const DESC = "Terms and conditions for using CarAccessories.ng. By shopping with us you agree to these terms covering orders, payments, delivery, returns and use of our AI shopping assistant.";

export const Route = createFileRoute("/terms")({
  head: () => ({
    ...pageMeta({ title: TITLE, description: DESC, path: "/terms" }),
    scripts: [jsonLd(breadcrumbLd([{ name: "Home", path: "/" }, { name: "Terms of Service", path: "/terms" }]))],
  }),
  component: TermsPage,
});

function TermsPage() {
  return (
    <div className="container-page py-8">
      <Breadcrumbs items={[{ name: "Terms of Service" }]} />
      <header className="mb-10 max-w-2xl">
        <div className="eyebrow mb-2">Legal</div>
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Terms of Service</h1>
        <p className="mt-3 text-muted-foreground">These terms govern your use of CarAccessories.ng and your purchases from Carfanzy Accessories. Please read them carefully.</p>
      </header>

      <div className="max-w-3xl space-y-6">
        <TermSection title="1. Introduction" text={`Welcome to ${SITE_NAME}, operated by Carfanzy Accessories. By accessing or using our website, placing an order or communicating with us, you agree to be bound by these Terms of Service.`} />
        <TermSection title="2. Use of the website" text="You agree to use CarAccessories.ng for lawful purposes only. You may not misuse our AI assistant, attempt to manipulate prices, scrape product data, or interfere with the website's operation." />
        <TermSection title="3. Product information" text="We make every effort to display accurate product descriptions, images and prices. However, colours may vary slightly due to screen settings, and fitment recommendations depend on the vehicle information you provide." />
        <TermSection title="4. Orders and pricing" text="All prices are in Nigerian Naira (₦). An order is only confirmed after we verify stock and payment via WhatsApp. We reserve the right to cancel orders for unavailable items or pricing errors." />
        <TermSection title="5. Payment" text="Payment is made via bank transfer or other methods agreed during WhatsApp checkout. Your order is processed after payment confirmation." />
        <TermSection title="6. Delivery" text="Delivery timelines are estimates. Same-day delivery applies to Lagos orders confirmed before our daily cut-off. External factors such as traffic, weather or courier delays may affect delivery times." />
        <TermSection title="7. Returns and refunds" text="Returns are accepted within 7 days for unused, original items. Custom-fit and made-to-order items are non-returnable. See our Return Policy for full details." />
        <TermSection title="8. Intellectual property" text="All content on CarAccessories.ng, including product images, descriptions, logos and software, is the property of Carfanzy Accessories or its licensors and may not be reused without permission." />
        <TermSection title="9. Limitation of liability" text="Carfanzy Accessories is not liable for indirect, incidental or consequential damages arising from your use of the site or purchase of products beyond the amount paid for the relevant item." />
        <TermSection title="10. Changes to terms" text="We may update these terms at any time. Continued use of the website after changes means you accept the updated terms." />
        <TermSection title="11. Contact" text="For questions about these terms, contact us via WhatsApp or phone at 0816 738 6753, or visit our office at 98 Awolowo Way, Ikeja (Opposite MAN House, Adjacent SLOT HQ), Lagos." />
      </div>
    </div>
  );
}

function TermSection({ title, text }: { title: string; text: string }) {
  return (
    <section className="surface-card p-6 sm:p-8">
      <h2 className="text-lg font-extrabold tracking-tight">{title}</h2>
      <p className="mt-2 text-muted-foreground">{text}</p>
    </section>
  );
}
