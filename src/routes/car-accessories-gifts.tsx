import { useEffect, useMemo, useState } from 'react';
import { createFileRoute, Link } from '@tanstack/react-router';
import { queryOptions, useSuspenseQuery } from '@tanstack/react-query';
import { Gift, SlidersHorizontal, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { GiftComboCard } from '@/components/site/GiftComboCard';
import { Breadcrumbs, EmptyState } from '@/components/site/Shared';
import { CorporateGiftDialog, GiftFinder } from '@/components/site/GiftFinder';
import { GIFT_BUDGETS, GIFT_OCCASIONS, filterGifts, buildGiftCombos, giftBudgetLimit, giftItemKind, swapGiftCombo, type GiftCombo } from '@/lib/gifts';
import { getGiftCatalog } from '@/lib/gift-requests.functions';
import type { VehicleSelection } from '@/lib/types';
import { useSiteSettings } from '@/lib/site-settings';
import { breadcrumbLd, jsonLd, SITE_URL } from '@/lib/seo';
const giftsQuery = queryOptions({ queryKey: ['gift-catalog'], queryFn: () => getGiftCatalog(), staleTime: 60000 });
const description = 'Shop car accessories gifts in Nigeria. Find gift combos for birthdays, new car owners and Christmas. Explore practical car gifts to suit your budget.';
export const Route = createFileRoute('/car-accessories-gifts')({
  validateSearch: (s: Record<string, unknown>) => ({ budget: typeof s['budget'] === 'string' || typeof s['budget'] === 'number' ? String(s['budget']) : 'all', occasion: typeof s['occasion'] === 'string' ? s['occasion'] : 'all', group: typeof s['group'] === 'string' ? s['group'] : 'all' }),
  loader: ({ context }) => context.queryClient.ensureQueryData(giftsQuery),
  head: () => {
    const title = 'Car Accessories Gifts in Nigeria | CarAccessories.ng';
    const socialTitle = 'Thoughtful Car Gifts for Every Occasion | CarAccessories.ng';
    const socialDescription = 'Find a practical gift for someone who loves their car. Explore car accessory gift combos by budget and occasion.';
    // Combos are rendered from separate product photos; no genuine combo-image asset exists.
    // Omit image tags rather than misrepresent a single product as a complete gift combo.
    return { meta: [{ title }, { name: 'description', content: description }, { property: 'og:title', content: socialTitle }, { property: 'og:description', content: socialDescription }, { property: 'og:url', content: `${SITE_URL}/car-accessories-gifts/` }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary_large_image' }, { name: 'twitter:title', content: socialTitle }, { name: 'twitter:description', content: socialDescription }], links: [{ rel: 'canonical', href: `${SITE_URL}/car-accessories-gifts/` }], scripts: [jsonLd(breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'Car Gifts', path: '/car-accessories-gifts/' }])), jsonLd({ '@context': 'https://schema.org', '@type': 'CollectionPage', name: 'Car Accessories Gifts in Nigeria', description, url: `${SITE_URL}/car-accessories-gifts/`, isPartOf: { '@type': 'WebSite', name: 'CarAccessories.ng', url: SITE_URL } })] };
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
  const budget = giftBudgetLimit(search.budget)?.toString() ?? 'all';
  const [customBudget, setCustomBudget] = useState(budget === 'all' ? '' : budget);
  useEffect(() => { setCustomBudget(budget === 'all' ? '' : budget); }, [budget]);
  const occasion = GIFT_OCCASIONS.some(o => o === search.occasion) ? search.occasion : 'all';
  const group = ['care', 'everyday', 'interior'].includes(search.group) ? search.group : 'all';
  const combos = useMemo(() => {
    const products = filterGifts(data.products, { budget: 'all', occasion, group, vehicle, simple });
    const budgets = giftBudgetLimit(budget) ? [Number(budget)] : [20000, 50000, 100000, 150000, 200000];
    const used = new Set<string>();
    const covers = filterGifts(data.products, { budget: 'all', occasion: 'all', group: 'all', vehicle }).filter(p => giftItemKind(p) === 'seat-cover');
    return budgets.flatMap(amount => {
      const pool = amount === 150000 || amount === 200000 ? [...products, ...covers] : products;
      const result = buildGiftCombos(pool.filter(p => !used.has(p.id)), amount, budget === 'all' ? 1 : 6);
      result.forEach(combo => combo.products.forEach(p => used.add(p.id)));
      return result;
    });
  }, [data.products, budget, occasion, group, vehicle, simple]);
  const [edited, setEdited] = useState<{ base: GiftCombo[]; values: GiftCombo[] } | null>(null);
  const visibleCombos = edited?.base === combos ? edited.values : combos;
  const swapCandidates = useMemo(() => filterGifts(data.products, { budget: 'all', occasion, group, vehicle, simple }), [data.products, occasion, group, vehicle, simple]);
  const photo = data.products.find(p => p.image && p.stock_status !== 'out_of_stock');
  const update = (values: Partial<typeof search>) => { void navigate({ search: prev => ({ ...prev, ...values }) }); };
  const scroll = () => document.getElementById('gift-products')?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  return <div className="container-page py-6 sm:py-8">
    <Breadcrumbs items={[{ name: 'Car Gifts' }]} />
    <section className="relative mb-7 overflow-hidden border-b border-border pb-7">
      {photo?.image && <img src={photo.image} alt={photo.name} width={180} height={180} className="float-right mb-3 ml-3 size-24 object-contain sm:size-40" fetchPriority="high" />}
      <p className="eyebrow flex items-center gap-2"><Gift className="size-4 shrink-0" />A THOUGHTFUL GIFT FOR THEIR NEXT DRIVE</p>
      <h1 className="mt-2 text-3xl font-extrabold sm:text-4xl">Car Accessories Gifts in Nigeria</h1>
      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">Give them something they’ll use every day. Explore car accessory gift combos for birthdays, new car celebrations, Christmas and special occasions. Choose your budget and find a thoughtful upgrade for their car.</p>
      <div className="mt-5 flex flex-wrap gap-3"><Button onClick={scroll}>Shop Gift Combos</Button><Button variant="outline" onClick={() => setFinder(true)}>Help Me Choose</Button></div>
    </section>
    <section className="mb-6"><h2 className="text-lg font-bold">Find Car Gifts Within Your Budget</h2><p className="mt-1 text-sm text-muted-foreground">Choose a budget or enter your own amount to explore matching car accessory gift combos.</p><div className="mt-3 flex flex-wrap gap-2">{GIFT_BUDGETS.map(b => <Button key={b.value} size="sm" variant={budget === b.value ? 'ink' : 'outline'} aria-pressed={budget === b.value} onClick={() => { setCustomBudget(b.value === 'all' ? '' : b.value); update({ budget: b.value }); }}>{b.label}</Button>)}</div><form className="mt-4 flex flex-wrap items-end gap-2" onSubmit={e => { e.preventDefault(); const amount = giftBudgetLimit(customBudget); if (amount) { setCustomBudget(String(amount)); update({ budget: String(amount) }); } }}><label className="text-sm font-semibold" htmlFor="combo-budget">Your budget (₦)<input id="combo-budget" type="number" min={1} max={1000000} step={1} required placeholder="Enter your budget" value={customBudget} onChange={e => setCustomBudget(e.target.value)} className="mt-1 block h-10 w-44 rounded-md border border-input bg-background px-3 text-sm" /></label><Button type="submit" variant="outline">Find combos</Button></form></section>
    <section className="mb-6"><h2 className="text-lg font-bold">Car Gifts for Every Occasion</h2><p className="mt-1 text-sm text-muted-foreground">Celebrate a birthday, welcome a new car or say thank you with a practical gift for the road.</p><div className="mt-3 flex flex-wrap gap-2"><Button size="sm" variant={occasion === 'all' ? 'ink' : 'outline'} aria-pressed={occasion === 'all'} onClick={() => update({ occasion: 'all' })}>All occasions</Button>{GIFT_OCCASIONS.map(o => <Button key={o} size="sm" variant={occasion === o ? 'ink' : 'outline'} aria-pressed={occasion === o} onClick={() => update({ occasion: o })}>{o} Gifts</Button>)}<Button size="sm" variant="outline" onClick={() => setCorporate(true)}>Corporate Gifts</Button></div></section>
    <section className="mb-7 border-y border-border py-5"><h2 className="text-lg font-bold">Choose your combo style</h2><p className="mt-1 text-sm text-muted-foreground">Combo totals are the sum of the included items. Delivery and any gift packaging are confirmed separately.</p><div className="mt-3 flex flex-wrap gap-2">{[{ value: 'care', label: 'Car care' }, { value: 'everyday', label: 'Everyday drive' }, { value: 'interior', label: 'Interior upgrades' }].map(g => <Button key={g.value} variant={group === g.value ? 'ink' : 'outline'} size="sm" aria-pressed={group === g.value} onClick={() => update({ group: group === g.value ? 'all' : g.value })}>{g.label}</Button>)}</div></section>
    <section id="gift-products" className="scroll-mt-24"><div className="mb-4 flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-xl font-extrabold">Explore Car Accessory Gift Combos <span className="text-sm font-normal text-muted-foreground">({combos.length})</span></h2><p className="mt-1 text-sm text-muted-foreground">Compare the products included in each combo, check the price and choose a gift that suits the recipient’s car.</p></div><Button variant="ghost" size="sm" onClick={() => { setCustomBudget(''); update({ budget: 'all', occasion: 'all', group: 'all' }); setVehicle(null); setSimple(false); }}><SlidersHorizontal className="size-4" />Reset filters</Button></div>
      {(vehicle || simple) && <div className="mb-4 flex items-center gap-3 text-sm"><span>{vehicle ? `Gift ideas for ${vehicle.makeName} ${vehicle.modelName} ${vehicle.year ?? '— confirm year'}` : 'Fewer vehicle-specific checks first'}</span><Button variant="ghost" size="icon" aria-label="Clear gift finder selection" onClick={() => { setVehicle(null); setSimple(false); }}><X className="size-4" /></Button></div>}
      {visibleCombos.length ? <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">{visibleCombos.map((combo, i) => {
        const otherProducts = visibleCombos.filter((_, index) => index !== i).flatMap(c => c.products);
        const candidates = combo.budget === 150000 || combo.budget === 200000 ? [...new Map([...swapCandidates, ...filterGifts(data.products, { budget: 'all', occasion: 'all', group: 'all', vehicle }).filter(p => giftItemKind(p) === 'seat-cover')].map(p => [p.id, p])).values()] : swapCandidates;
        return <GiftComboCard key={`${combo.budget}:${combo.id}`} combo={combo} candidates={candidates} otherProducts={otherProducts} vehicle={vehicle} priority={i === 0} onSwap={(outgoingId, replacement) => {
          setEdited(prev => {
            const current = prev?.base === combos ? prev.values : combos;
            const selected = current[i];
            if (!selected || !candidates.some(p => p.id === replacement.id)) return prev;
            const next = swapGiftCombo(selected, outgoingId, replacement, current.filter((_, index) => index !== i).flatMap(c => c.products), vehicle);
            return next ? { base: combos, values: current.map((c, index) => index === i ? next : c) } : prev;
          });
        }} />;
      })}</div> : <EmptyState title="No multi-item combos within this budget" description="Try a higher budget or another style. We won’t add items above your budget." action={<Button onClick={() => setFinder(true)}>Help Me Choose</Button>} />}
    </section>
    <section className="mt-10 border-t border-border pt-6"><h2 className="text-xl font-extrabold">Thoughtful Gift Ideas for Car Owners</h2><p className="mt-3 text-sm leading-relaxed text-muted-foreground">A car accessory can make a thoughtful gift for someone who spends plenty of time behind the wheel. <Link className="font-semibold text-primary" to="/$slug" params={{ slug: 'cleaning-products' }}>Cleaning essentials</Link> help them care for their car, everyday accessories add convenience, and interior upgrades give their space a fresh look.</p><p className="mt-3 text-sm leading-relaxed text-muted-foreground">Start with your budget, then consider what the recipient would use most. Check each gift combo for its exact contents, available options and compatibility before ordering.</p></section>
    <section className="mt-7"><h2 className="text-xl font-extrabold">Gifts for Someone Who Just Bought a Car</h2><p className="mt-3 text-sm leading-relaxed text-muted-foreground">Celebrate their new car with something useful for their first journeys. Car-care products and everyday essentials are good places to start. For fitted accessories such as <Link className="font-semibold text-primary" to="/$slug" params={{ slug: 'seat-covers' }}>seat covers</Link> and <Link className="font-semibold text-primary" to="/$slug" params={{ slug: 'car-floor-mats' }}>floor mats</Link>, confirm the car’s make, model and year before choosing.</p></section>
    <section className="mt-7"><h2 className="text-xl font-extrabold">Birthday, Christmas and Thank-You Gifts</h2><p className="mt-3 text-sm leading-relaxed text-muted-foreground">Choose a gift around the person’s routine. Someone who enjoys keeping their car clean may appreciate a car-care combo, while someone who spends hours driving may prefer practical everyday accessories. Pick something that suits how they use their car, rather than choosing on appearance alone.</p></section>
    <section className="mt-7 border-y border-border py-6"><h2 className="text-xl font-extrabold">Not Sure What to Choose?</h2><p className="mt-3 text-sm leading-relaxed text-muted-foreground">You don’t need to know everything about cars to find a thoughtful gift. Tell us your budget, the occasion and any car details you have—we’ll help you choose.</p><Button className="mt-4" variant="outline" onClick={() => setFinder(true)}>Help Me Choose</Button></section>
    <section className="mt-7"><h2 className="text-xl font-extrabold">Frequently Asked Questions</h2><div className="mt-4 divide-y divide-border">{[
      ['What are good gifts for someone who loves cars?', 'Car-care products, phone holders, compatible chargers, seat covers and floor mats can make useful gifts. Choose based on the recipient’s needs and check compatibility with their car or phone.'],
      ['What can I buy if I don’t know their car model?', 'Start with car-care products that do not require a vehicle-specific fit. Check that each product is suitable for the intended surface. For fitted accessories, ask for the car’s make, model and year before ordering.'],
      ['How do I find a gift within my budget?', 'Select one of the budget filters or enter your preferred amount to see matching gift combos. Each combo shows its price and included products so you can compare your options.'],
      ['Do seat covers and floor mats fit every car?', 'Not necessarily. Fit can vary by vehicle model, year, seat design and floor layout. Confirm compatibility before buying these items as a gift.'],
      ['What comes in each car accessory gift combo?', 'The contents depend on the combo you choose. Review its product list, quantities and selected options before adding it to your cart.'],
      ['Can I add a gift message?', 'Yes. Select “This is a gift” in your cart or checkout and add a message of up to 250 characters. Your message is saved with the order request.'],
      ['Can I send the gift directly to the recipient?', 'Use the recipient’s delivery address at checkout and choose who we should contact. Purchaser contact details stay separate. We confirm stock, delivery costs and fulfilment before payment; surprise or scheduled delivery is not guaranteed.'],
      ['How do I confirm that seat covers or floor mats will fit?', 'Provide the car make, model and year. Check the product’s listed compatibility and fitment notes, and ask the store to confirm before ordering.'],
      ['Can I order gifts in bulk?', 'Yes, submit a Corporate Gifts enquiry with quantity, budget and required date. The store will review availability; a request is not a confirmed bulk order.'],
    ].map(([q, a]) => <details key={q} className="py-4"><summary className="cursor-pointer text-sm font-bold">{q}</summary><p className="mt-2 text-sm leading-relaxed text-muted-foreground">{a}</p></details>)}</div><div className="mt-5 flex flex-wrap gap-4 text-sm font-semibold text-primary"><Link to="/$slug" params={{ slug: 'cleaning-products' }}>Car care</Link><Link to="/$slug" params={{ slug: 'seat-covers' }}>Seat covers</Link><Link to="/$slug" params={{ slug: 'car-floor-mats' }}>Floor mats</Link><Link to="/return-policy">Returns policy</Link><Link to="/shipping">Delivery details</Link></div></section>
    <GiftFinder open={finder} onOpenChange={setFinder} initial={data} whatsapp={whatsapp} onChoose={(budget, occasion, v) => { update({ budget, occasion, group: 'all' }); setVehicle(v); setSimple(!v); }} />
    <CorporateGiftDialog open={corporate} onOpenChange={setCorporate} />
  </div>;
}