import { createFileRoute } from "@tanstack/react-router";
import { breadcrumbLd, jsonLd, pageMeta, SITE_NAME } from "@/lib/seo";
import { Breadcrumbs } from "@/components/site/Shared";

const TITLE = `Privacy Policy — ${SITE_NAME}`;
const DESC = "CarAccessories.ng respects your privacy. Learn how we collect, use and protect your personal information when you shop, browse or use our AI assistant.";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    ...pageMeta({ title: TITLE, description: DESC, path: "/privacy" }),
    scripts: [jsonLd(breadcrumbLd([{ name: "Home", path: "/" }, { name: "Privacy Policy", path: "/privacy" }]))],
  }),
  component: PrivacyPage,
});

function PrivacyPage() {
  return (
    <div className="container-page py-8">
      <Breadcrumbs items={[{ name: "Privacy Policy" }]} />
      <header className="mb-10 max-w-2xl">
        <div className="eyebrow mb-2">Your data</div>
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Privacy Policy</h1>
        <p className="mt-3 text-muted-foreground">We are committed to protecting your personal information. This policy explains what we collect, why we collect it and how we keep it safe.</p>
      </header>

      <div className="max-w-3xl space-y-6">
        <PrivacySection title="1. Information we collect" text="We collect your name, phone number, delivery address, vehicle details and order history when you shop or use our AI assistant. We also collect basic browsing data to improve the website experience." />
        <PrivacySection title="2. How we use your information" text="We use your information to process orders, confirm fitment, arrange delivery, communicate via WhatsApp, prevent fraud and improve our product recommendations." />
        <PrivacySection title="3. Vehicle data" text="Your vehicle make, model and year are used solely to show compatible accessories. This data is stored securely and is not sold to third parties." />
        <PrivacySection title="4. Cookies and analytics" text="We may use cookies and analytics tools to understand how visitors use the site. You can disable cookies in your browser settings, but some features may not work correctly." />
        <PrivacySection title="5. Sharing your information" text="We do not sell your personal data. We only share information with delivery partners and payment processors as needed to fulfil your order." />
        <PrivacySection title="6. Data security" text="We use industry-standard security measures to protect your data. However, no online service is completely secure, so we encourage you to keep your account details confidential." />
        <PrivacySection title="7. Your rights" text="You can request access to, correction of or deletion of your personal data by contacting us on WhatsApp at 0816 738 6753." />
        <PrivacySection title="8. Changes to this policy" text="We may update this Privacy Policy from time to time. The latest version will always be available on this page." />
        <PrivacySection title="9. Contact us" text="If you have any questions about this policy, contact Carfanzy Accessories at 98 Awolowo Way, Ikeja (Opposite MAN House, Adjacent SLOT HQ), Lagos, or via WhatsApp at 0816 738 6753." />
      </div>
    </div>
  );
}

function PrivacySection({ title, text }: { title: string; text: string }) {
  return (
    <section className="surface-card p-6 sm:p-8">
      <h2 className="text-lg font-extrabold tracking-tight">{title}</h2>
      <p className="mt-2 text-muted-foreground">{text}</p>
    </section>
  );
}
