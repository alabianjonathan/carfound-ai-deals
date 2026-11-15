import { Link } from "@tanstack/react-router";
import { ArrowRight, Check, MapPin, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import type { InstallationView } from "@/lib/installations";
import { BUSINESS } from "@/lib/seo";
import { trackWhatsAppClick } from "@/lib/whatsapp-track";

export function InstallationBooking({ message, label, compact = false }: { message: string; label: string; compact?: boolean }) {
  return <Button asChild size={compact ? "default" : "lg"} className="h-auto min-h-12 whitespace-normal rounded-lg py-3 text-center"><a href={`https://wa.me/${BUSINESS.telephone.replace(/\D/g, "")}?text=${encodeURIComponent(message)}`} target="_blank" rel="noopener noreferrer" onClick={() => trackWhatsAppClick({ source: "installation", label })}><MessageCircle aria-hidden className="size-4" />{compact ? "Book installation" : "Book installation on WhatsApp"}</a></Button>;
}

export function InstallationHero({ heading, intro, eyebrow, photo, message, label, children }: { heading: string; intro: string; eyebrow: string; photo?: InstallationView | undefined; message: string; label: string; children?: React.ReactNode }) {
  return <header className="bg-installation-surface border-b border-border"><div className="container-page grid items-center gap-8 py-10 sm:py-14 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
    <div><p className="eyebrow mb-4">{eyebrow}</p><h1 className="text-3xl font-extrabold sm:text-4xl lg:text-5xl">{heading}</h1><p className="mt-5 max-w-xl text-muted-foreground">{intro}</p><p className="mt-5 flex items-center gap-2 font-semibold"><MapPin aria-hidden className="size-4 text-primary" /> Carfanzy Accessories · Ikeja, Lagos</p><div className="mt-7 flex flex-wrap items-center gap-4"><InstallationBooking message={message} label={label} /><Button asChild variant="link" className="px-0"><a href="#installation-gallery">See our installations <ArrowRight aria-hidden /></a></Button></div>{children}</div>
    {photo?.cover_image && <figure className="min-w-0"><img src={photo.cover_image} srcSet={photo.cover_small ? `${photo.cover_small} 360w, ${photo.cover_image} 720w` : undefined} sizes="(max-width: 1024px) 90vw, 520px" alt={photo.cover_alt || photo.title || heading} width={720} height={1280} fetchPriority="high" decoding="async" className="h-[360px] w-full rounded-lg object-cover sm:h-[420px]" /><figcaption className="mt-3 text-sm text-muted-foreground">{photo.title}</figcaption></figure>}
  </div></header>;
}

export function InstallationFAQs({ faqs }: { faqs: { q: string; a: string }[] }) {
  return <section className="container-page py-14 sm:py-20"><p className="eyebrow mb-3">Your questions, answered</p><h2 className="text-2xl font-extrabold sm:text-3xl">Before you book</h2><Accordion type="single" collapsible className="mt-7 border-t border-border">{faqs.map((f, i) => <AccordionItem key={f.q} value={String(i)}><AccordionTrigger className="gap-6 py-6 text-base font-bold hover:no-underline">{f.q}</AccordionTrigger><AccordionContent className="max-w-4xl pb-6 text-base leading-7 text-muted-foreground">{f.a}</AccordionContent></AccordionItem>)}</Accordion></section>;
}

export function InstallationFinalBooking({ message, label }: { message: string; label: string }) {
  return <><section className="bg-ink text-ink-foreground"><div className="container-page grid gap-8 py-12 sm:py-16 lg:grid-cols-[1.2fr_1fr] lg:items-center"><div><h2 className="text-2xl font-extrabold sm:text-3xl">Ready for a better-fitting car interior?</h2><p className="mt-4 text-ink-foreground/80">Tell our team your car’s make, model and year. We’ll confirm the product, fitting options and visit details with you.</p></div><div className="lg:justify-self-end"><InstallationBooking message={message} label={label} /><p className="mt-5 flex gap-2 text-base text-ink-foreground/80"><MapPin aria-hidden className="mt-1 size-4 shrink-0" /><span>Carfanzy Accessories<br />{BUSINESS.address.streetAddress}, Ikeja, Lagos<br />Opposite MAN House, adjacent SLOT HQ</span></p></div></div></section><div className="fixed inset-x-0 bottom-16 z-40 border-t border-border bg-background p-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] md:hidden"><div className="container-page flex justify-start"><InstallationBooking compact message={message} label={`${label}-mobile`} /></div></div></>;
}

export function InstallationList({ title, items }: { title: string; items: string[] }) {
  return <section><h2 className="text-2xl font-extrabold">{title}</h2><ul className="mt-6 space-y-4 text-muted-foreground">{items.map(item => <li key={item} className="flex gap-3"><Check aria-hidden className="mt-1 size-5 shrink-0 text-primary" /><span>{item}</span></li>)}</ul></section>;
}

export function InstallationServiceLinks() {
  return <nav aria-label="Installation services" className="mt-7 flex flex-wrap gap-3"><Button asChild variant="outline" className="h-auto whitespace-normal py-3"><Link to="/seat-cover-installation">Seat cover installation <ArrowRight aria-hidden /></Link></Button><Button asChild variant="outline" className="h-auto whitespace-normal py-3"><Link to="/floor-mat-installation">Floor mat fitting <ArrowRight aria-hidden /></Link></Button></nav>;
}