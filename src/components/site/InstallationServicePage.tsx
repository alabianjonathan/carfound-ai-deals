import { Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowRight, Clock, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { installationsQuery, installationProductsQuery } from "@/lib/installations-query";
import { InstallationGallery } from "@/components/site/InstallationGallery";
import { InstallationHero, InstallationFAQs, InstallationFinalBooking, InstallationList } from "./InstallationLayout";
import { matchesService, type InstallationService } from "@/lib/installation-services";
import { installationHero } from "@/lib/installation-presentation";
import { publicImageSrcSet } from "@/lib/responsive-image";

function OptionLink({ to, children }: { to: string; children: React.ReactNode }) {
  if (to.startsWith("/collections/")) return <Link to="/collections/$slug" params={{ slug: to.slice(13) }} className="flex items-center justify-between gap-3 font-bold hover:text-primary">{children}</Link>;
  return <Link to="/$slug" params={{ slug: to.slice(1) }} className="flex items-center justify-between gap-3 font-bold hover:text-primary">{children}</Link>;
}

export function InstallationServicePage({ service }: { service: InstallationService }) {
  const { data } = useSuspenseQuery(installationsQuery);
  const floor = service.slug === "floor-mat-installation";
  const { data: catalogue } = useSuspenseQuery(installationProductsQuery(floor ? "car-floor-mats" : "seat-covers"));
  const rows = data.filter(r => matchesService(service, r.category));
  const hero = installationHero(rows);
  const options = floor ? service.options.slice(1) : service.options;
  return <div className="installation-page">
    <div className="container-page py-5"><nav aria-label="Breadcrumb" className="text-sm text-muted-foreground"><Link to="/installations" className="hover:text-primary">Installations</Link> / <span>{floor ? "Floor mat fitting" : "Seat cover installation"}</span></nav></div>
    <InstallationHero heading={service.h1} intro={service.intro} eyebrow={service.eyebrow} photo={hero} message={service.whatsapp} label={service.slug} />
    <section className="container-page py-14 sm:py-20"><div className="flex flex-wrap items-end justify-between gap-4"><div><p className="eyebrow mb-3">Choose your finish</p><h2 className="text-2xl font-extrabold sm:text-3xl">{floor ? "Floor mats for your next upgrade" : "Find your next seat-cover set"}</h2></div>{floor && <Button asChild variant="link" className="px-0"><Link to="/$slug" params={{ slug: "car-floor-mats" }}>Browse all floor mats <ArrowRight aria-hidden /></Link></Button>}</div>
      <div className="mt-8 grid gap-6 sm:grid-cols-2">{options.map((o, index) => {
        const matching = catalogue.products.filter(p => p.image && (floor ? (o.label.includes("TPE") ? /tpe/i.test(p.name) : /leather/i.test(p.name)) : (index === 1 ? /leather/i.test(p.name) : true)));
        const product = matching[index] ?? matching[0];
        return <article key={o.to} className="overflow-hidden rounded-lg border border-border bg-card">{product?.image && <div className="border-b border-border bg-background p-6"><img src={product.image} srcSet={publicImageSrcSet(product.image)} sizes="(max-width: 640px) 90vw, 500px" alt={product.name} width={500} height={320} loading="lazy" decoding="async" className="h-64 w-full object-contain" /></div>}<div className="p-6"><h3 className="text-xl"><OptionLink to={o.to}>{o.label}<ArrowRight aria-hidden className="size-5 shrink-0" /></OptionLink></h3><p className="mt-3 text-muted-foreground">{o.note}. Confirm the right set for your model and year before booking.</p>{product && <Link to="/product/$slug" params={{ slug: product.slug }} className="mt-5 inline-flex items-center gap-2 font-semibold hover:text-primary">View {product.name} <ArrowRight aria-hidden className="size-4 shrink-0" /></Link>}</div></article>;
      })}</div>
    </section>
    <section id="installation-gallery" className="scroll-mt-24 border-y border-border bg-installation-surface"><div className="container-page py-14 sm:py-20"><p className="eyebrow mb-3">From our Ikeja store</p><h2 className="text-2xl font-extrabold sm:text-3xl">{floor ? "Real floor-mat fittings" : "Real seat-cover installations"}</h2><p className="mt-4 mb-8 max-w-2xl text-muted-foreground">{floor ? "See how different mat sets sit inside customers’ cars. Your own floor layout and model year still need a fit check." : "Explore the colours, seat layouts and finished sets in genuine Carfanzy customer installations."}</p>{rows.length ? <InstallationGallery key={service.slug} rows={rows} /> : <p className="text-muted-foreground">New fitting videos are coming soon.</p>}</div></section>
    <div className="container-page grid gap-12 py-14 sm:py-20 lg:grid-cols-2 lg:gap-20"><InstallationList title="Why choose Carfanzy fitting?" items={service.benefits} /><section><h2 className="text-2xl font-extrabold">Vehicle compatibility</h2><p className="mt-6 text-muted-foreground">{service.vehicles}</p></section></div>
    <section className="border-y border-border bg-installation-surface"><div className="container-page py-14 sm:py-20"><p className="eyebrow mb-3">At your appointment</p><h2 className="text-2xl font-extrabold sm:text-3xl">{floor ? "A careful floor-mat fit check" : "How our team fits your seat covers"}</h2><ol className="mt-8 grid gap-x-12 gap-y-8 sm:grid-cols-2">{service.process.map((step, i) => <li key={step} className="flex gap-5"><span className="flex size-10 shrink-0 items-center justify-center rounded-full border border-border bg-card font-extrabold text-primary">{i + 1}</span><p className="pt-1 text-muted-foreground">{step}</p></li>)}</ol></div></section>
    <div className="container-page grid gap-12 py-14 sm:py-20 lg:grid-cols-2 lg:gap-20"><InstallationList title="Before your visit" items={service.preparation} /><InstallationList title="Looking after your upgrade" items={service.aftercare} /></div>
    <section className="border-y border-border bg-installation-surface"><div className="container-page grid gap-10 py-12 sm:grid-cols-2"><div><Wallet aria-hidden className="mb-4 size-6 text-primary" /><h2 className="text-xl font-extrabold">Fitting cost</h2><p className="mt-4 text-muted-foreground">{service.cost}</p></div><div><Clock aria-hidden className="mb-4 size-6 text-primary" /><h2 className="text-xl font-extrabold">Time at the store</h2><p className="mt-4 text-muted-foreground">{service.duration}</p></div></div></section>
    <InstallationFAQs faqs={service.faqs} />
    <InstallationFinalBooking message={service.whatsapp} label={service.slug} />
  </div>;
}
