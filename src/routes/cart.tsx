import { createFileRoute, Link } from "@tanstack/react-router";
import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { pageMeta } from "@/lib/seo";
import { effectivePrice, formatNaira } from "@/lib/format";
import { useCart } from "@/lib/session";
import { Button } from "@/components/ui/button";
import { Breadcrumbs, EmptyState, SectionHeading, Skeleton } from "@/components/site/Shared";

export const Route = createFileRoute("/cart")({
  head: () => {
    const m = pageMeta({ title: "Your Cart — CarAccessories.ng", description: "Review the car accessories in your cart before checkout.", path: "/cart" });
    return { ...m, meta: [...m.meta, { name: "robots", content: "noindex" }] };
  },
  component: CartPage,
});

function CartPage() {
  const { cart, loading, ready, setQuantity, remove, clear } = useCart();
  return (
    <div className="container-page py-8">
      <Breadcrumbs items={[{ name: "Cart" }]} />
      <SectionHeading title="Your cart" description={cart.count ? `${cart.count} item${cart.count === 1 ? "" : "s"}` : undefined} />
      {!ready || loading ? (
        <div className="space-y-3">
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
        </div>
      ) : cart.items.length === 0 ? (
        <EmptyState
          title="Your cart is empty"
          description="Tell us your car and we'll recommend accessories that actually fit."
          action={
            <div className="flex gap-2">
              <Button asChild>
                <Link to="/">Find accessories</Link>
              </Button>
              <Button asChild variant="outline">
                <Link to="/shop">Browse shop</Link>
              </Button>
            </div>
          }
        />
      ) : (
        <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
          <div className="surface-card divide-y divide-border">
            <div className="hidden grid-cols-[1fr_120px_120px_40px] gap-4 px-4 py-3 text-xs font-bold uppercase tracking-wider text-muted-foreground sm:grid">
              <span>Product</span>
              <span className="text-center">Quantity</span>
              <span className="text-right">Subtotal</span>
              <span />
            </div>
            {cart.items.map((it) => {
              const price = effectivePrice(it.product);
              return (
                <div key={it.id} className="grid grid-cols-[72px_1fr] gap-4 p-4 sm:grid-cols-[1fr_120px_120px_40px] sm:items-center">
                  <div className="flex gap-3 sm:contents">
                    <Link to="/product/$slug" params={{ slug: it.product.slug }} className="size-[72px] shrink-0 overflow-hidden rounded-lg bg-secondary sm:hidden">
                      {it.product.image && <img src={it.product.image} alt="" className="size-full object-cover" />}
                    </Link>
                    <div className="flex items-center gap-3">
                      <Link to="/product/$slug" params={{ slug: it.product.slug }} className="hidden size-16 shrink-0 overflow-hidden rounded-lg bg-secondary sm:block">
                        {it.product.image && <img src={it.product.image} alt="" className="size-full object-cover" />}
                      </Link>
                      <div className="min-w-0">
                        <Link to="/product/$slug" params={{ slug: it.product.slug }} className="line-clamp-2 text-sm font-bold hover:text-primary">
                          {it.product.name}
                        </Link>
                        <div className="text-xs text-muted-foreground">{formatNaira(price)} each</div>
                      </div>
                    </div>
                  </div>
                  <div className="col-span-2 flex items-center justify-between gap-3 sm:contents">
                    <div className="flex items-center justify-center">
                      <div className="inline-flex h-9 items-center rounded-lg border border-border">
                        <button type="button" className="flex size-9 items-center justify-center hover:bg-accent" aria-label="Decrease" onClick={() => setQuantity(it.id, Math.max(0, it.quantity - 1))}>
                          <Minus className="size-3.5" />
                        </button>
                        <span className="w-8 text-center text-sm font-bold">{it.quantity}</span>
                        <button type="button" className="flex size-9 items-center justify-center hover:bg-accent" aria-label="Increase" onClick={() => setQuantity(it.id, it.quantity + 1)}>
                          <Plus className="size-3.5" />
                        </button>
                      </div>
                    </div>
                    <div className="text-right text-sm font-extrabold">{formatNaira(price * it.quantity)}</div>
                    <button type="button" onClick={() => remove(it.id)} className="flex size-9 items-center justify-center rounded-lg text-muted-foreground hover:bg-destructive/10 hover:text-destructive" aria-label="Remove">
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
          <aside className="surface-panel h-fit p-5 lg:sticky lg:top-24">
            <h2 className="text-lg font-extrabold tracking-tight">Order summary</h2>
            <dl className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Subtotal</dt>
                <dd className="font-semibold">{formatNaira(cart.subtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Delivery</dt>
                <dd className="text-muted-foreground">Calculated at checkout</dd>
              </div>
              <div className="flex justify-between border-t border-border pt-3 text-base">
                <dt className="font-bold">Total</dt>
                <dd className="font-extrabold">{formatNaira(cart.subtotal)}</dd>
              </div>
            </dl>
            <Button asChild size="xl" className="mt-5 w-full">
              <a
                href={`https://wa.me/2348167386753?text=${encodeURIComponent(
                  `Hello CarAccessories.ng, I'd like to order:\n${cart.items
                    .map((i) => `• ${i.product.name} x${i.quantity} — ${formatNaira(effectivePrice(i.product) * i.quantity)}`)
                    .join("\n")}\nTotal: ${formatNaira(cart.subtotal)}`,
                )}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <ShoppingBag className="size-5" /> WhatsApp Check out
              </a>
            </Button>
            <button type="button" onClick={() => clear()} className="mt-3 w-full text-center text-xs text-muted-foreground underline-offset-2 hover:underline">
              Clear cart
            </button>
            <p className="mt-4 text-xs leading-relaxed text-muted-foreground">Stock and fitment are confirmed before dispatch. Prices in Naira.</p>
          </aside>
        </div>
      )}
    </div>
  );
}
