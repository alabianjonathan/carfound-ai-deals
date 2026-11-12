import { Link } from '@tanstack/react-router';
import { useState } from 'react';
import { ArrowLeftRight, MapPin, ShoppingCart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useCart } from '@/lib/session';
import { effectivePrice, formatNaira } from '@/lib/format';
import { giftGuidance, swapGiftCombo, type GiftCombo } from '@/lib/gifts';
import type { Product, VehicleSelection } from '@/lib/types';
import { publicImageSrcSet } from '@/lib/responsive-image';

export function GiftComboCard({ combo, candidates, otherProducts, onSwap, vehicle, priority = false }: { combo: GiftCombo; candidates: Product[]; otherProducts: Product[]; onSwap: (outgoingId: string, replacement: Product) => void; vehicle: VehicleSelection | null; priority?: boolean }) {
  const { addItems, adding, ready } = useCart();
  const [outgoingId, setOutgoingId] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const outgoing = combo.products.find(p => p.id === outgoingId);
  const alternatives = outgoing ? candidates.flatMap(p => {
    const next = swapGiftCombo(combo, outgoing.id, p, otherProducts, vehicle);
    return next && p.name.toLowerCase().includes(query.toLowerCase()) ? [{ product: p, total: next.total }] : [];
  }).sort((a, b) => effectivePrice(a.product) - effectivePrice(b.product) || a.product.slug.localeCompare(b.product.slug)) : [];
  return <article className="surface-card flex flex-col overflow-hidden" data-combo-total={combo.total} data-combo-count={combo.products.length}>
    <div className="grid aspect-[4/3] shrink-0 grid-cols-2 grid-rows-2 gap-2 overflow-hidden border-b border-border bg-background p-3">
      {combo.products.map((p, i) => <Link key={p.id} to="/product/$slug" params={{ slug: p.slug }} className="flex min-h-0 min-w-0 items-center justify-center overflow-hidden" aria-label={p.name}>
        {p.image ? <img src={p.image} srcSet={publicImageSrcSet(p.image)} sizes="(min-width: 1024px) 150px, 40vw" alt={p.name} width={180} height={180} loading={priority && i === 0 ? 'eager' : 'lazy'} className="h-full min-h-0 w-full object-contain" /> : <span className="text-xs text-muted-foreground">{p.name}</span>}
      </Link>)}
    </div>
    <div className="flex flex-1 flex-col p-4">
      <p className="text-xs font-semibold text-primary">{combo.products.length} items · Up to {formatNaira(combo.budget)}</p>
      <h3 className="mt-1 text-base font-bold">{combo.name}</h3>
      <ul className="my-3 space-y-2">{combo.products.map(p => <li key={p.id} className="flex items-start justify-between gap-2 text-xs"><Link to="/product/$slug" params={{ slug: p.slug }} className="min-w-0 flex-1 leading-relaxed hover:text-primary">{p.name}</Link><span className="shrink-0 pt-2 font-semibold">{formatNaira(effectivePrice(p))}</span><Button variant="ghost" size="icon" className="size-8 shrink-0" title={`Swap ${p.name}`} aria-label={`Swap ${p.name}`} disabled={adding} onClick={() => { setQuery(''); setOutgoingId(p.id); }}><ArrowLeftRight className="size-4" /></Button></li>)}</ul>
      <details className="mb-3 text-xs text-muted-foreground"><summary className="cursor-pointer">Product & fit checks</summary><ul className="mt-2 space-y-2">{combo.products.map(p => <li key={p.id}><strong>{p.name}:</strong> {giftGuidance(p, vehicle)}{p.stock_status === 'limited' ? ' Limited stock; confirm availability.' : ''}</li>)}</ul></details>
      {combo.products.every(p => p.pickup_today_available) && <p className="mb-3 flex items-center gap-1 text-xs font-semibold text-success"><MapPin className="size-3" />Pick up today in Ikeja</p>}
      <div className="mt-auto border-t border-border pt-3"><div className="flex items-end justify-between gap-2"><span className="text-xl font-extrabold">{formatNaira(combo.total)}</span>{combo.total < combo.budget && <span className="text-xs text-muted-foreground">{formatNaira(combo.budget - combo.total)} under budget</span>}</div>
        <Button className="mt-3 w-full" variant="ink" disabled={!ready || adding} onClick={() => addItems(combo.products.map(p => ({ productId: p.id, quantity: 1 })))} aria-label={`Add ${combo.name}, ${combo.products.length} items for ${formatNaira(combo.total)}, to cart`}><ShoppingCart className="size-4" />{adding ? 'Adding…' : 'Add combo to cart'}</Button>
      </div>
    </div>
    <Dialog open={Boolean(outgoing)} onOpenChange={open => { if (!open) setOutgoingId(null); }}>
      <DialogContent className="max-h-[85dvh] w-[calc(100%-2rem)] gap-3 overflow-hidden p-4 sm:p-6">
        <DialogHeader className="pr-6"><DialogTitle className="leading-normal">Swap an item</DialogTitle><DialogDescription>Replace {outgoing?.name}. Combo budget: {formatNaira(combo.budget)}.</DialogDescription></DialogHeader>
        <div className="flex justify-between gap-3 border-y border-border py-3 text-sm"><span>Current total <strong>{formatNaira(combo.total)}</strong></span><span>Available for replacement <strong>{formatNaira(combo.budget - combo.total + (outgoing ? effectivePrice(outgoing) : 0))}</strong></span></div>
        <input aria-label="Search replacement items" placeholder="Search items" value={query} onChange={e => setQuery(e.target.value)} className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm" />
        <div className="max-h-[45dvh] overflow-y-auto" aria-label="Available replacements">
          {alternatives.length ? <ul className="divide-y divide-border">{alternatives.map(({ product, total }) => <li key={product.id} className="flex items-start gap-3 py-3">
            {product.image && <img src={product.image} alt={product.name} width={56} height={56} loading="lazy" className="size-14 shrink-0 object-contain" />}
            <div className="min-w-0 flex-1"><Link to="/product/$slug" params={{ slug: product.slug }} className="text-sm font-semibold hover:text-primary">{product.name}</Link><p className="mt-1 text-xs text-muted-foreground">{giftGuidance(product, vehicle)}{product.stock_status === 'limited' ? ' Limited stock.' : ''}</p><p className="mt-2 text-xs">Item: <strong>{formatNaira(effectivePrice(product))}</strong> · New total: <strong>{formatNaira(total)}</strong></p></div>
            <Button size="icon" variant="outline" className="size-9 shrink-0" title={`Choose ${product.name}`} aria-label={`Choose ${product.name}`} onClick={() => { if (outgoing) onSwap(outgoing.id, product); setOutgoingId(null); }}><ArrowLeftRight className="size-4" /></Button>
          </li>)}</ul> : <p className="py-5 text-sm text-muted-foreground">{query ? 'No matching replacements. Try another search.' : 'No available replacements fit this budget and combo. Your current items are unchanged.'}</p>}
        </div>
      </DialogContent>
    </Dialog>
  </article>;
}