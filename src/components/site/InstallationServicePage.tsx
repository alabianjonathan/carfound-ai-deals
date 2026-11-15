import { Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { MessageCircle, MapPin, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { installationsQuery } from "@/lib/installations-query";
import { InstallationGallery } from "@/components/site/InstallationGallery";
import { matchesService, type InstallationService } from "@/lib/installation-services";
import { BUSINESS } from "@/lib/seo";
import { trackWhatsAppClick } from "@/lib/whatsapp-track";

function OptionLink({ to, children }: { to: string; children: React.ReactNode }) {
  const cls = "font-bold hover:text-primary";
  if (to.startsWith("/collections/")) return <Link to="/collections/$slug" params={{ slug: to.slice(13) }} className={cls}>{children}</Link>;
  return <Link to="/$slug" params={{ slug: to.slice(1) }} className={cls}>{children}</Link>;
}

function List({ title, items, ordered }: { title: string; items: string[]; ordered?: boolean }) {
  const Tag = ordered ? "ol" : "ul";
  return <section><h2 className="text-xl font-extrabold">{title}</h2><Tag className={`mt-3 space-y-2 pl-5 text-muted-foreground ${ordered ? "list-decimal" : "list-disc"}`}>{items.map(i => <li key={i}>{i}</li>)}</Tag></section>;
}

export function InstallationServicePage({ service }: { service: InstallationService }) {
  const { data } = useSuspenseQuery(installationsQuery);
  const rows = data.filter(r => matchesService(service, r.category));
  const wa = `https://wa.me/${BUSINESS.telephone.replace(/\D/g, "")}?text=${encodeURIComponent(service.whatsapp)}`;
  const book = <Button asChild size="lg"><a href={wa} target="_blank" rel="noopener noreferrer" onClick={() => trackWhatsAppClick({ source: "installation", label: service.slug })}><MessageCircle className="size-4" /> Book installation on WhatsApp</a></Button>;
  return <main className="container-page py-10 sm:py-14">
    <nav aria-label="Breadcrumb" className="mb-4 text-sm text-muted-foreground"><Link to="/installations" className="hover:text-primary">Installations</Link> / <span>{service.h1}</span></nav>
    <header className="max-w-2xl"><p className="eyebrow mb-3">{service.eyebrow}</p><h1 className="text-3xl font-extrabold sm:text-4xl">{service.h1}</h1><p className="mt-4 text-muted-foreground">{service.intro}</p><div className="mt-6 flex flex-wrap items-center gap-4">{book}<span className="flex items-center gap-1 text-sm text-muted-foreground"><MapPin className="size-4" /> 98 Obafemi Awolowo Way, Allen, Ikeja</span></div></header>
    <div className="mt-12 grid gap-10 lg:grid-cols-2">
      <List title="Why have it fitted by us" items={service.benefits} />
      <section><h2 className="text-xl font-extrabold">Compatible vehicles</h2><p className="mt-3 text-muted-foreground">{service.vehicles}</p></section>
    </div>
    <section className="mt-12"><h2 className="text-xl font-extrabold">Product options</h2><ul className="mt-4 grid gap-4 sm:grid-cols-3">{service.options.map(o => <li key={o.to} className="rounded-lg border border-border p-4"><OptionLink to={o.to}>{o.label} <ArrowRight className="inline size-4" /></OptionLink><p className="mt-1 text-sm text-muted-foreground">{o.note}</p></li>)}</ul></section>
    <section className="mt-12"><h2 className="text-xl font-extrabold">Real Carfanzy fittings</h2><p className="mt-2 mb-6 text-sm text-muted-foreground">Videos open only when you tap them.</p>{rows.length ? <InstallationGallery rows={rows} /> : <p className="text-muted-foreground">New fitting videos are coming soon.</p>}</section>
    <div className="mt-12 grid gap-10 lg:grid-cols-3">
      <List title="Before your visit" items={service.preparation} />
      <List title="How our team fits it" items={service.process} ordered />
      <List title="Aftercare" items={service.aftercare} />
    </div>
    <section className="mt-12 grid gap-6 rounded-lg border border-border p-6 sm:grid-cols-2"><div><h2 className="text-lg font-extrabold">Cost</h2><p className="mt-2 text-muted-foreground">{service.cost}</p></div><div><h2 className="text-lg font-extrabold">How long it takes</h2><p className="mt-2 text-muted-foreground">{service.duration}</p></div></section>
    <section className="mt-12 max-w-3xl"><h2 className="text-xl font-extrabold">Questions customers ask</h2><div className="mt-4 divide-y divide-border">{service.faqs.map(f => <details key={f.q} className="py-3"><summary className="cursor-pointer font-bold">{f.q}</summary><p className="mt-2 text-muted-foreground">{f.a}</p></details>)}</div></section>
    <div className="mt-10">{book}</div>
  </main>;
}
