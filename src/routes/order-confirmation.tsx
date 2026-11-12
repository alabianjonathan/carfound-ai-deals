import { createFileRoute, Link } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { useSession } from '@/lib/session';
import { getOrderRequest } from '@/lib/gift-requests.functions';
import { formatNaira } from '@/lib/format';
import { Button } from '@/components/ui/button';
export const Route = createFileRoute('/order-confirmation')({
  validateSearch: (s: Record<string, unknown>) => ({ reference: typeof s['reference'] === 'string' ? s['reference'] : '' }),
  head: () => ({ meta: [{ title: 'Your Order Request | CarAccessories.ng' }, { name: 'description', content: 'Review your saved car accessories order request and gift details.' }, { property: 'og:title', content: 'Your Order Request | CarAccessories.ng' }, { property: 'og:description', content: 'Review your saved order request.' }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary' }, { name: 'robots', content: 'noindex' }] }),
  component: OrderConfirmation,
});
function OrderConfirmation() {
  const { token } = useSession(); const { reference } = Route.useSearch(); const read = useServerFn(getOrderRequest);
  const { data: order, isLoading, error } = useQuery({ queryKey: ['order-request', token, reference], enabled: Boolean(token && reference), queryFn: () => { if (!token) throw new Error('Shopping session unavailable'); return read({ data: { sessionToken: token, reference } }); } });
  return <div className="container-page max-w-3xl py-10"><h1 className="text-2xl font-extrabold">Your order request</h1>{isLoading ? <p className="mt-4">Loading…</p> : error || !order ? <p className="mt-4" role="alert">This order request is unavailable in this shopping session.</p> : <>
    <p className="mt-3 font-bold">Saved: {order.reference}</p><p className="mt-2 text-sm text-muted-foreground">Stock, fitment, delivery cost and payment must still be confirmed by the store. No payment has been taken.</p>
    <ul className="mt-6 divide-y divide-border">{order.items.map(i => <li key={i.productId} className="flex justify-between gap-4 py-3 text-sm"><span>{i.name} × {i.quantity}</span><span>{formatNaira(i.unitPrice * i.quantity)}</span></li>)}</ul><p className="mt-4 font-bold">Product total: {formatNaira(order.subtotal)}</p>
    <p className="mt-4 text-sm">Purchaser: {order.purchaser.firstName} {order.purchaser.lastName} · {order.purchaser.phone}</p><p className="mt-2 text-sm">Fulfilment: {order.delivery.method} {order.delivery.address} {order.delivery.city} {order.delivery.state}</p>
    {order.gift?.isGift && <section className="mt-6 border-t border-border pt-5"><h2 className="font-bold">Gift details</h2><p className="mt-2 text-sm">Recipient: {order.gift.recipientName || 'Not specified'}</p><p className="mt-2 whitespace-pre-wrap text-sm">Gift message: {order.gift.message || 'None'}</p><p className="mt-2 text-sm">Packing slip: {order.gift.hidePrices ? 'No prices' : 'Prices included'}</p><p className="mt-2 text-sm">Contact {order.gift.contact} {order.gift.contact === 'recipient' ? order.gift.recipientPhone : ''}</p></section>}
  </>}<Button asChild variant="outline" className="mt-6"><Link to="/shop">Continue shopping</Link></Button></div>;
}