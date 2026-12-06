import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { installationsQuery } from "@/lib/installations-query";
import { InstallationGallery } from "@/components/site/InstallationGallery";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { InstallationHero, InstallationServiceLinks, InstallationFAQs, InstallationFinalBooking } from "@/components/site/InstallationLayout";
import { installationHero } from "@/lib/installation-presentation";
import { breadcrumbLd, faqLd, jsonLd } from "@/lib/seo";
import { INSTALLATION_SERVICES } from "@/lib/installation-services";
import installationShareImage from "@/assets/installations/seat-cover-installations-share.jpg.asset.json";

const installationShareUrl = new URL(installationShareImage.url, "https://caraccessories.ng").href;

const bookingMessage = "Hello Carfanzy, I'd like to book an installation at your Ikeja store.\nMy car model: ___\nYear: ___\nUpgrade I want: ___\nPreferred day: ___";
const galleryFAQs = [
  { q: "Which installation services can I book?", a: "Explore our seat-cover installation and floor-mat fitting pages for product options, preparation and fitting details. For another upgrade shown here, send the original video to our team on WhatsApp so we can confirm what is available." },
  { q: "Where can I see the products and have them fitted?", a: "Visit Carfanzy Accessories at 98 Awolowo Way, Ikeja, Lagos, opposite MAN House and adjacent SLOT HQ. Send your make, model and year before visiting so we can confirm a suitable product." },
  { q: "How much does fitting cost and how long does it take?", a: "Seat-cover fitting for sets bought from us is ₦5,000 in addition to the product price. Other fitting charges and appointment durations are confirmed on WhatsApp before your visit." },
  { q: "Does a video mean the same upgrade fits my car?", a: "No. The videos show real examples, but your model, year, trim and interior layout may differ. Check the matching product page and ask our team to confirm before ordering." },
];

export const Route = createFileRoute("/installations")({
  loader: async ({ context }) => { const rows = await context.queryClient.ensureQueryData(installationsQuery); return { hero: installationHero(rows)?.cover_image }; },
  head: () => ({ meta: [
    { title: "Car Accessories Installation in Lagos | CarAccessories.ng" },
    { name: "description", content: "See real Carfanzy seat-cover and interior installations in Lagos. Watch our videos and enquire about suitable upgrades for your car at our Ikeja store." },
    { property: "og:title", content: "Car Accessories Installation in Lagos | CarAccessories.ng" },
    { property: "og:description", content: "Real cars, real upgrades. Explore Carfanzy installation videos and ask about products and fitting for your vehicle." },
    { property: "og:type", content: "website" }, { property: "og:url", content: "https://caraccessories.ng/installations" }, { name: "twitter:card", content: "summary_large_image" },
    { property: "og:image", content: installationShareUrl },
    { name: "twitter:image", content: installationShareUrl },
    { property: "og:image:width", content: "1200" },
    { property: "og:image:height", content: "630" },
    { property: "og:image:alt", content: "CarAccessories.ng seat-cover installations at the Ikeja, Lagos store" },
  ], links: [{ rel: "canonical", href: "https://caraccessories.ng/installations" }], scripts: [jsonLd(breadcrumbLd([{ name: "Home", path: "/" }, { name: "Installations", path: "/installations" }])), jsonLd(faqLd(galleryFAQs))] }),
  component: InstallationsPage,
});
function InstallationsPage() {
  const { data } = useSuspenseQuery(installationsQuery);
  const [category, setCategory] = useState<string | null>(null);
  const categories = [...new Set(data.map(r => r.category).filter((value): value is string => !!value))];
  const rows = category ? data.filter(r => r.category === category) : data;
  return <div className="installation-page">
    <InstallationHero heading="Real cars. Real upgrades." eyebrow="Car accessory installations in Lagos" intro="See genuine Carfanzy installation work, from a fresh set of seat covers to floor mats placed in a customer’s car. Find your next upgrade and speak with our Ikeja team about the right products and fitting options." photo={installationHero(data)} message={bookingMessage} label="installations"><InstallationServiceLinks /></InstallationHero>
    <section id="installation-gallery" className="container-page scroll-mt-24 py-14 sm:py-20"><div className="mb-8"><p className="eyebrow mb-3">The Carfanzy fitting gallery</p><h2 className="text-2xl font-extrabold sm:text-3xl">Find an upgrade for your car</h2></div>
      {categories.length > 1 && <div className="mb-8 flex flex-wrap gap-2" role="group" aria-label="Installation category"><Button variant={category === null ? "ink" : "outline"} aria-pressed={category === null} onClick={() => setCategory(null)}>All installations</Button>{categories.map(c => <Button key={c} variant={category === c ? "ink" : "outline"} aria-pressed={category === c} onClick={() => setCategory(c)}>{c}</Button>)}</div>}
      {rows.length ? <InstallationGallery key={category ?? "all"} rows={rows} /> : <p className="text-muted-foreground">New installation videos are coming soon.</p>}
    </section>
    <section className="border-y border-border bg-installation-surface"><div className="container-page py-14 sm:py-20"><p className="eyebrow mb-3">Plan your visit</p><h2 className="text-2xl font-extrabold sm:text-3xl">Choose your installation service</h2><div className="mt-8 grid gap-10 sm:grid-cols-2">{INSTALLATION_SERVICES.map(s => <div key={s.slug}><h3 className="text-xl font-extrabold">{s.slug === "floor-mat-installation" ? "Floor-mat fitting" : "Seat-cover installation"}</h3><p className="mt-4 text-muted-foreground">{s.slug === "floor-mat-installation" ? "Check TPE or leather mats against your car’s floor layout, including the driver’s pedal clearance." : "Compare seat-cover options and see how our team checks headrests, openings and the finished fit."}</p></div>)}</div><InstallationServiceLinks />
      <div className="mt-10 max-w-3xl space-y-3 text-muted-foreground"><h3 className="text-xl font-extrabold text-foreground">Before you book</h3><p>Send your car’s make, model and year on WhatsApp, with a photo of the seats or floor if you can. Our team checks the matching products, confirms what is in stock and agrees a time for your visit to our Ikeja store.</p><p>Remove personal items, child seats and loose mats before you arrive so fitting can start straight away. After fitting, check the finished result with our team before you leave, and ask how to clean and care for your new seat covers or mats.</p></div></div></section>
    <InstallationFAQs faqs={galleryFAQs} />
    <InstallationFinalBooking message={bookingMessage} label="installations" />
  </div>;
}
