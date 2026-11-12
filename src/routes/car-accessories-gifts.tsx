import { useState } from 'react';
import { createFileRoute, Link } from '@tanstack/react-router';
import { queryOptions, useSuspenseQuery } from '@tanstack/react-query';
import { Gift, SlidersHorizontal, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ProductCard, ProductGrid } from '@/components/site/ProductCard';
import { Breadcrumbs, EmptyState } from '@/components/site/Shared';
import { CorporateGiftDialog, GiftFinder } from '@/components/site/GiftFinder';
import { GIFT_BUDGETS, GIFT_OCCASIONS, filterGifts, giftGuidance } from '@/lib/gifts';
import { getGiftCatalog } from '@/lib/gift-requests.functions';
import type { VehicleSelection } from '@/lib/types';
import { useSiteSettings } from '@/lib/site-settings';
import { breadcrumbLd, jsonLd, SITE_URL } from '@/lib/seo';
const giftsQuery = queryOptions({ queryKey: ['gift-catalog'], queryFn: () => getGiftCatalog(), staleTime: 60000 });
const description = 'Shop car accessories gifts in Nigeria. Explore cleaning kits, everyday essentials and interior upgrades by budget and occasion.';
export const Route = createFileRoute('/car-accessories-gifts')({
  validateSearch: (s: Record<string, unknown>) => ({ budget: typeof s['budget'] === 'string' ? s['budget'] : 'all', occasion: typeof s['occasion'] === 'string' ? s['occasion'] : 'all', group: typeof s['group'] === 'string' ? s['group'] : 'all' }),
  loader: ({ context }) => context.queryClient.ensureQueryData(giftsQuery),
  head: ({ loaderData }) => {
    const title = 'Car Accessories Gifts in Nigeria | CarAccessories.ng';
    const image = loaderData?.products.find(p => p.image && p.stock_status !== 'out_of_stock')?.image;
    return { meta: [{ title }, { name: 'description', content: description }, { property: 'og:title', content: title }, { property: 'og:description', content: description }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary_large_image' }, ...(image?.startsWith('https://') ? [{ property: 'og:image', content: image }, { name: 'twitter:image', content: image }] : [])], links: [{ rel: 'canonical', href: `${SITE_URL}/car-accessories-gifts/` }], scripts: [jsonLd(breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'Car Gifts', path: '/car-accessories-gifts/' }])), jsonLd({ '@context': 'https://schema.org', '@type': 'CollectionPage', name: 'Car Accessories Gifts in Nigeria', description, url: `${SITE_URL}/car-accessories-gifts/` })] };
  },
  errorComponent: () => <div className="container-page py-10"><EmptyState title="Gift ideas are temporarily unavailable" description="Please try again or contact our store." action={<Button asChild><Link to="/contact">Contact us</Link></Button>} /></div>,
  notFoundComponent: () => <div className="container-page py-10"><EmptyState title="Gift page unavailable" description="Please contact our store for help." /></div>,
  component: GiftsPage,
});
function GiftsPage() {
  const { data } = useSuspenseQuery(giftsQuery); const search = Route.useSearch(); const navigate = Route.useNavigate();
  const [finder, setFinder] = useState(false); const [corporate, setCorporate] = useState(false);
  const [vehicle, setVehicle] = useState<VehicleSelection | null>(null); const [simple, setSimple] = useState(false);
  const settings = useSiteSettings();
  const digits = (settings['whatsapp_number'] ?? '').replace(/\D/g, '');
  const whatsapp = /^0\d{10}$/.test(digits) ? `234${digits.slice(1)}` : /^234\d{10}$/.test(digits) ? digits : null;
  const budget = GIFT_BUDGETS.some(b => b.value === search.budget) ? search.budget : 'all';
  const occasion = GIFT_OCCASIONS.some(o => o === search.occasion) ? search.occasion : 'all';
  const group = ['care', 'everyday', 'interior'].includes(search.group) ? search.group : 'all';
  const products = filterGifts(data.products, { budget, occasion, group, vehicle, simple });
  const photo = data.products.find(p => p.image && p.stock_status !== 'out_of_stock');
  const update = (values: Partial<typeof search>) => { void navigate({ search: prev => ({ ...prev, ...values }), replace: true }); };
  const scroll = () => document.getElementById('gift-products')?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  return <div className="container-page py-6 sm:py-8">
    <Breadcrumbs items={[{ name: 'Car Gifts' }]} />
    <section className="relative mb-7 overflow-hidden border-b border-border pb-7">
      {photo?.image && <img src={photo.image} alt={photo.name} width={180} height={180} className="float-right mb-3 ml-3 size-24 object-contain sm:size-40" fetchPriority="high" />}
      <p className="eyebrow flex items-center gap-2"><Gift className="size-4" />A thoughtful upgrade</p>
      <h1 className="mt-2 text-3xl font-extrabold sm:text-4xl">Car Accessories Gifts in Nigeria</h1>
      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">Find a thoughtful gift for someone who loves their car. Explore cleaning essentials, everyday accessories and interior upgrades for birthdays, new car celebrations and special occasions.</p>
      <div className="mt-5 flex flex-wrap gap-3"><Button onClick={scroll}>Shop Gifts</Button><Button variant="outline" onClick={() => setFinder(true)}>Help Me Choose</Button></div>
    </section>
    <section className="mb-6"><h2 className="text-lg font-bold">Shop by budget</h2><div className="mt-3 flex flex-wrap gap-2">{GIFT_BUDGETS.map(b => <Button key={b.value} size="sm" variant={budget === b.value ? 'ink' : 'outline'} aria-pressed={budget === b.value} onClick={() => update({ budget: b.value })}>{b.label}</Button>)}</div></section>
    <section className="mb-6"><h2 className="text-lg font-bold">Shop by occasion</h2><div className="mt-3 flex flex-wrap gap-2"><Button size="sm" variant={occasion === 'all' ? 'ink' : 'outline'} aria-pressed={occasion === 'all'} onClick={() => update({ occasion: 'all' })}>All occasions</Button>{GIFT_OCCASIONS.map(o => <Button key={o} size="sm" variant={occasion === o ? 'ink' : 'outline'} aria-pressed={occasion === o} onClick={() => update({ occasion: o })}>{o} Gifts</Button>)}<Button size="sm" variant="outline" onClick={() => setCorporate(true)}>Corporate Gifts</Button></div></section>
    <section className="mb-7 border-y border-border py-5"><h2 className="text-lg font-bold">Build Your Gift</h2><p className="mt-1 text-sm text-muted-foreground">Choose individual accessories. Each item is priced separately; these are not packaged gift boxes.</p><div className="mt-3 flex flex-wrap gap-2">{[{ value: 'care', label: 'Car Care Gift Box ideas' }, { value: 'everyday', label: 'Everyday Drive Gift Set ideas' }, { value: 'interior', label: 'Interior Upgrade Gift ideas' }].map(g => <Button key={g.value} variant={group === g.value ? 'ink' : 'outline'} size="sm" aria-pressed={group === g.value} onClick={() => update({ group: group === g.value ? 'all' : g.value })}>{g.label}</Button>)}</div></section>
    <section id="gift-products" className="scroll-mt-24"><div className="mb-4 flex flex-wrap items-center justify-between gap-3"><h2 className="text-xl font-extrabold">Gift ideas <span className="text-sm font-normal text-muted-foreground">({products.length})</span></h2><Button variant="ghost" size="sm" onClick={() => { update({ budget: 'all', occasion: 'all', group: 'all' }); setVehicle(null); setSimple(false); }}><SlidersHorizontal className="size-4" />Reset filters</Button></div>
      {(vehicle || simple) && <div className="mb-4 flex items-center gap-3 text-sm"><span>{vehicle ? `Gift ideas for ${vehicle.makeName} ${vehicle.modelName} ${vehicle.year ?? '— confirm year'}` : 'Fewer vehicle-specific checks first'}</span><Button variant="ghost" size="icon" aria-label="Clear gift finder selection" onClick={() => { setVehicle(null); setSimple(false); }}><X className="size-4" /></Button></div>}
      {products.length ? <ProductGrid>{products.map((p, i) => <ProductCard key={p.id} product={p} priority={i === 0} reason={giftGuidance(p, vehicle)} />)}</ProductGrid> : <EmptyState title="No gifts match these filters" description="Try another budget or occasion, or ask us for help." action={<Button onClick={() => setFinder(true)}>Help Me Choose</Button>} />}
    </section>
    <section className="mt-10 border-t border-border pt-6"><h2 className="text-xl font-extrabold">Gift shopping questions</h2><div className="mt-4 divide-y divide-border">{[
      ['What can I buy if I don’t know the recipient’s car model?', 'Start with car-care products. Check surface-use instructions; phone accessories still need device and charging checks. The gift finder puts products requiring fewer vehicle details first.'],
      ['Can I add a gift message?', 'Yes. Select “This is a gift” in your cart or checkout and add a message of up to 250 characters. Your message is saved with the order request.'],
      ['Can I send the gift directly to the recipient?', 'Use the recipient’s delivery address at checkout and choose who we should contact. Purchaser contact details stay separate. We confirm stock, delivery costs and fulfilment before payment; surprise or scheduled delivery is not guaranteed.'],
      ['How do I confirm that seat covers or floor mats will fit?', 'Provide the car make, model and year. Check the product’s listed compatibility and fitment notes, and ask the store to confirm before ordering.'],
      ['Can I order gifts in bulk?', 'Yes, submit a Corporate Gifts enquiry with quantity, budget and required date. The store will review availability; a request is not a confirmed bulk order.'],
    ].map(([q, a]) => <details key={q} className="py-4"><summary className="cursor-pointer text-sm font-bold">{q}</summary><p className="mt-2 text-sm leading-relaxed text-muted-foreground">{a}</p></details>)}</div><div className="mt-5 flex flex-wrap gap-4 text-sm font-semibold text-primary"><Link to="/$slug" params={{ slug: 'cleaning-products' }}>Car care</Link><Link to="/$slug" params={{ slug: 'seat-covers' }}>Seat covers</Link><Link to="/$slug" params={{ slug: 'car-floor-mats' }}>Floor mats</Link><Link to="/return-policy">Returns policy</Link><Link to="/shipping">Delivery details</Link></div></section>
    <GiftFinder open={finder} onOpenChange={setFinder} initial={data} whatsapp={whatsapp} onChoose={(budget, occasion, v) => { update({ budget, occasion, group: 'all' }); setVehicle(v); setSimple(!v); }} />
    <CorporateGiftDialog open={corporate} onOpenChange={setCorporate} />
  </div>;
}