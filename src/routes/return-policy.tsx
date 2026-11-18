import { createFileRoute } from "@tanstack/react-router";
import { breadcrumbLd, faqLd, jsonLd, pageMeta, SITE_NAME } from "@/lib/seo";
import { Breadcrumbs } from "@/components/site/Shared";

const TITLE = `Return & Refund Policy — ${SITE_NAME}`;
const DESC = "Read CarAccessories.ng's return and refund policy. We accept returns within 3 days for unused, original items with proof of purchase. Same-day Lagos delivery, 1–2 days nationwide.";

const FAQS = [
  { q: "How long do I have to return an item?", a: "You have 3 calendar days from the date of delivery to request a return, provided the item is unused and in its original packaging." },
  { q: "Can I return a product if it does not fit my car?", a: "Yes. If our compatibility check incorrectly confirmed fitment, we will accept the return and cover return shipping within Lagos. Please include photos and your vehicle details." },
  { q: "How do I start a return?", a: "Message us on WhatsApp at 0816 738 6753 or call the same number. Provide your order details and reason for return. We will confirm eligibility and arrange pickup or drop-off." },
  { q: "When will I receive my refund?", a: "Refunds are processed within 3–5 business days after we receive and inspect the returned item. The funds will be returned to the original payment method or via bank transfer." },
  { q: "What items cannot be returned?", a: "Opened or used items, custom-fit products made to order, electrical items with broken seals, and items damaged by misuse are not eligible for return." },
];

export const Route = createFileRoute("/return-policy")({
  head: () => ({
    ...pageMeta({ title: TITLE, description: DESC, path: "/return-policy" }),
    scripts: [
      jsonLd(breadcrumbLd([{ name: "Home", path: "/" }, { name: "Return Policy", path: "/return-policy" }])),
      jsonLd(faqLd(FAQS)),
    ],
  }),
  component: ReturnPolicyPage,
});

function ReturnPolicyPage() {
  return (
    <div className="container-page py-8">
      <Breadcrumbs items={[{ name: "Return Policy" }]} />
      <header className="mb-10 max-w-2xl">
        <div className="eyebrow mb-2">Returns & refunds</div>
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Return & Refund Policy</h1>
        <p className="mt-3 text-muted-foreground">We want you to be happy with every purchase. If something is wrong, we will make it right.</p>
      </header>

      <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          <PolicySection title="1. Eligibility" text="Items may be returned within 3 days of delivery if they are unused, uninstalled, in original packaging and include all accessories, manuals and tags." />
          <PolicySection title="2. How to request a return" text="Contact us via WhatsApp or phone at 0816 738 6753 with your order number, item name and reason for return. Our team will review and guide you through the next steps." />
          <PolicySection title="3. Inspection & approval" text="Returned items are inspected within 48 hours of receipt. Approved returns are refunded or exchanged based on your preference and stock availability." />
          <PolicySection title="4. Refunds" text="Refunds are issued to the original payment method or by bank transfer within 3–5 business days after approval. Shipping fees are non-refundable unless the return is due to our error." />
          <PolicySection title="5. Non-returnable items" text="Custom-fit or made-to-order products, opened electrical items, used or damaged-by-misuse items, and products missing original packaging are not eligible for return." />
          <PolicySection title="6. Exchange" text="If you prefer an exchange, we will ship the replacement item once the returned product is received and inspected. You may need to pay any price difference." />
        </div>

        <aside className="surface-panel h-fit space-y-6 p-6 sm:p-8">
          <div>
            <h2 className="text-lg font-extrabold tracking-tight">Need help with a return?</h2>
            <p className="mt-2 text-sm text-muted-foreground">Message us on WhatsApp and we will sort it out quickly.</p>
            <a href="https://wa.me/2348167386753" className="mt-4 inline-flex w-full items-center justify-center rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90">Chat on WhatsApp</a>
          </div>
          <div className="border-t border-border pt-6">
            <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground">Quick facts</h3>
            <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
              <li>• Return window: 3 days</li>
              <li>• Refund timeline: 3–5 business days</li>
              <li>• Condition: unused, original packaging</li>
              <li>• Contact: 0816 738 6753</li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}

function PolicySection({ title, text }: { title: string; text: string }) {
  return (
    <section className="surface-card p-6 sm:p-8">
      <h2 className="text-lg font-extrabold tracking-tight">{title}</h2>
      <p className="mt-2 text-muted-foreground">{text}</p>
    </section>
  );
}
