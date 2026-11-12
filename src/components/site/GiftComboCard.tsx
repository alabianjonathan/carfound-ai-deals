import { Link } from '@tanstack/react-router';
import { MapPin, ShoppingCart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useCart } from '@/lib/session';
import { effectivePrice, formatNaira } from '@/lib/format';
import { giftGuidance, type GiftCombo } from '@/lib/gifts';
import type { VehicleSelection } from '@/lib/types';
import { publicImageSrcSet } from '@/lib/responsive-image';

export function GiftComboCard({ combo, vehicle, priority = false }: { combo: GiftCombo; vehicle: VehicleSelection | null; priority?: boolean }) {
  const { addItems, adding, ready } = useCart();
  return <article className="surface-card flex flex-col overflow-hidden" data-combo-total={combo.total} data-combo-count={combo.products.length}>
    <div className="grid aspect-[4/3] shrink-0 grid-cols-2 grid-rows-2 gap-2 overflow-hidden border-b border-border bg-background p-3">
      {combo.products.map((p, i) => <Link key={p.id} to="/product/$slug" params={{ slug: p.slug }} className="flex min-h-0 min-w-0 items-center justify-center overflow-hidden" aria-label={p.name}>
        {p.image ? <img src={p.image} srcSet={publicImageSrcSet(p.image)} sizes="(min-width: 1024px) 150px, 40vw" alt={p.name} width={180} height={180} loading={priority && i === 0 ? 'eager' : 'lazy'} className="h-full min-h-0 w-full object-contain" /> : <span className="text-xs text-muted-foreground">{p.name}</span>}
      </Link>)}
    </div>
    <div className="flex flex-1 flex-col p-4">
      <p className="text-xs font-semibold text-primary">{combo.products.length} items · Up to {formatNaira(combo.budget)}</p>
      <h3 className="mt-1 text-base font-bold">{combo.name}</h3>
      <ul className="my-3 space-y-2">{combo.products.map(p => <li key={p.id} className="flex items-start justify-between gap-3 text-xs"><Link to="/product/$slug" params={{ slug: p.slug }} className="min-w-0 leading-relaxed hover:text-primary">{p.name}</Link><span className="shrink-0 font-semibold">{formatNaira(effectivePrice(p))}</span></li>)}</ul>
      <details className="mb-3 text-xs text-muted-foreground"><summary className="cursor-pointer">Product & fit checks</summary><ul className="mt-2 space-y-2">{combo.products.map(p => <li key={p.id}><strong>{p.name}:</strong> {giftGuidance(p, vehicle)}{p.stock_status === 'limited' ? ' Limited stock; confirm availability.' : ''}</li>)}</ul></details>
      {combo.products.every(p => p.pickup_today_available) && <p className="mb-3 flex items-center gap-1 text-xs font-semibold text-success"><MapPin className="size-3" />Pick up today in Ikeja</p>}
      <div className="mt-auto border-t border-border pt-3"><div className="flex items-end justify-between gap-2"><span className="text-xl font-extrabold">{formatNaira(combo.total)}</span>{combo.total < combo.budget && <span className="text-xs text-muted-foreground">{formatNaira(combo.budget - combo.total)} under budget</span>}</div>
        <Button className="mt-3 w-full" variant="ink" disabled={!ready || adding} onClick={() => addItems(combo.products.map(p => ({ productId: p.id, quantity: 1 })))} aria-label={`Add ${combo.name}, ${combo.products.length} items for ${formatNaira(combo.total)}, to cart`}><ShoppingCart className="size-4" />{adding ? 'Adding…' : 'Add combo to cart'}</Button>
      </div>
    </div>
  </article>;
}