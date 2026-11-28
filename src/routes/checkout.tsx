import { useMemo, useState, type FormEvent, type ReactNode } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from '@tanstack/react-start';
import { Check, ChevronLeft, Home, LockKeyhole, MapPin, Minus, PackageCheck, Plus, ShieldCheck, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { EmptyState, Skeleton } from "@/components/site/Shared";
import { effectivePrice, formatNaira } from "@/lib/format";
import { useCart, useSession } from "@/lib/session";
import { pageMeta, SITE_URL } from "@/lib/seo";
import { trackWhatsAppClick } from "@/lib/whatsapp-track";
import { cn } from "@/lib/utils";
import { GiftOptions, useGiftDetails } from '@/components/site/GiftOptions';
import { saveOrderRequest } from '@/lib/gift-requests.functions';
import { BUSINESS } from '@/lib/seo';

export const Route = createFileRoute("/checkout")({
  head: () => {
    const m = pageMeta({
      title: "Checkout — CarAccessories.ng",
      description: "Enter your delivery details and confirm your CarAccessories.ng order.",
      path: "/checkout",
    });
    return { ...m, meta: [...m.meta, { name: "robots", content: "noindex" }] };
  },
  component: CheckoutPage,
});

type DeliveryMethod = "pickup" | "delivery" | "waybill";

const inputClass =
  "h-11 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15";

function CheckoutPage() {
  const { cart, loading, ready, setQuantity, remove } = useCart();
  const { token } = useSession();
  const { gift, setGift } = useGiftDetails();
  const save = useServerFn(saveOrderRequest);
  const navigate = useNavigate();
  const [saving, setSaving] = useState(false);
  const [requestKey, setRequestKey] = useState<string | null>(null);
  const [deliveryMethod, setDeliveryMethod] = useState<DeliveryMethod>("delivery");
  const [submitted, setSubmitted] = useState(false);
  const [details, setDetails] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    state: "Lagos",
    referral: "",
    instructions: "",
  });

  const requiredFields = useMemo(
    () => [details.firstName, details.lastName, details.email, details.phone, ...(deliveryMethod === "pickup" ? [] : [details.address, details.city, details.state])],
    [details, deliveryMethod],
  );
  const invalid = submitted && requiredFields.some((value) => !value.trim());

  const updateDetail = (name: keyof typeof details, value: string) => {
    setDetails((current) => ({ ...current, [name]: value }));
  };

  const submitOrder = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitted(true);
    if (requiredFields.some((value) => !value.trim())) {
      toast.error("Please complete the required checkout details.");
      return;
    }

    if (!token || saving) return;
    if (gift.isGift && gift.contact === 'recipient' && gift.recipientPhone.trim().length < 7) { toast.error('Add the recipient’s phone number.'); return; }
    setSaving(true);
    // Open during the user gesture so the browser does not block WhatsApp after saving.
    const popup = window.open('about:blank', '_blank');
    if (popup) popup.opener = null;
    const key = requestKey ?? crypto.randomUUID();
    setRequestKey(key);
    try {
    const order = await save({ data: { sessionToken: token, requestKey: key, purchaser: { firstName: details.firstName, lastName: details.lastName, email: details.email, phone: details.phone, referral: details.referral }, delivery: { method: deliveryMethod, address: details.address, city: details.city, state: deliveryMethod === 'delivery' ? 'Lagos' : details.state, instructions: details.instructions }, gift } });
    const delivery =
      deliveryMethod === "pickup"
        ? "Store pickup from Carfanzy Accessories, 98 Awolowo Way, Ikeja (Opposite MAN House, Adjacent SLOT HQ), Lagos"
        : deliveryMethod === "delivery"
          ? `Home delivery within Lagos: ${details.address}, ${details.city}, Lagos`
          : `Waybill outside Lagos: ${details.address}, ${details.city}, ${details.state}`;
    const message = [
      "Hello CarAccessories.ng, I'd like to place this order:",
      `Saved request: ${order.reference}`,
      "",
      ...order.items.map(
        (item) => `• ${item.name} x${item.quantity} — ${formatNaira(item.unitPrice * item.quantity)}\n  ${SITE_URL}/product/${item.slug}`,
      ),
      "",
      `Total: ${formatNaira(order.subtotal)}`,
      `Customer: ${details.firstName} ${details.lastName}`,
      `Phone: ${details.phone}`,
      `Email: ${details.email}`,
      `Fulfilment: ${delivery}`,
      details.instructions ? `Instructions: ${details.instructions}` : "",
      details.referral ? `How I found you: ${details.referral}` : "",
      ...(order.gift ? [`Gift recipient: ${order.gift.recipientName || 'Not specified'}`, `Gift message: ${order.gift.message || 'None'}`, `Packing slip: ${order.gift.hidePrices ? 'Leave prices off' : 'Include prices'}`, `Delivery coordination: contact ${order.gift.contact}${order.gift.contact === 'recipient' ? ` — ${order.gift.recipientPhone}` : ''}`] : []),
    ]
      .filter(Boolean)
      .join("\n");

    trackWhatsAppClick({ source: "checkout", label: "Checkout order submitted" });
    const url = `https://wa.me/${BUSINESS.telephone.replace(/\D/g, '')}?text=${encodeURIComponent(message)}`;
    if (popup) popup.location.replace(url);
    else toast.info('Your order is saved. Contact the store to complete the WhatsApp handoff.');
    void navigate({ to: '/order-confirmation', search: { reference: order.reference } });
    } catch (error) { popup?.close(); toast.error(error instanceof Error ? error.message : 'Unable to save your order.'); }
    finally { setSaving(false); }
  };

  return (
    <div className="bg-secondary/35 py-6 sm:py-10">
      <div className="container-page max-w-6xl">
        <Link to="/cart" className="mb-5 inline-flex items-center gap-1.5 text-sm font-semibold text-muted-foreground hover:text-foreground">
          <ChevronLeft className="size-4" /> Back to cart
        </Link>
        <div className="mb-6 grid grid-cols-[minmax(0,1fr)_auto] items-end gap-4">
          <div className="min-w-0">
            <p className="eyebrow">Secure order request</p>
            <h1 className="mt-1 text-3xl font-extrabold tracking-tight sm:text-4xl">Checkout</h1>
          </div>
          <div className="hidden items-center gap-2 text-xs font-semibold text-muted-foreground sm:flex">
            <ShieldCheck className="size-4 text-success" /> Your details stay private
          </div>
        </div>

        <div className="mb-6 flex gap-3 rounded-lg border border-warning/30 bg-warning-soft p-3 text-sm text-warning-foreground">
          <LockKeyhole className="mt-0.5 size-4 shrink-0" />
          <p>Your order is confirmed after Carfanzy Accessories verifies stock, fitment, delivery cost, and payment details with you.</p>
        </div>

        {!ready || loading ? (
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_400px]">
            <Skeleton className="h-[560px]" />
            <Skeleton className="h-[440px]" />
          </div>
        ) : cart.items.length === 0 ? (
          <EmptyState
            title="Your cart is empty"
            description="Add an accessory before starting checkout."
            action={
              <Button asChild>
                <Link to="/shop">Browse accessories</Link>
              </Button>
            }
          />
        ) : (
          <form onSubmit={submitOrder} noValidate className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_400px]">
            <div className="space-y-5">
              <CheckoutSection number="1" title="Customer details" description="We'll use these details to confirm your order.">
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="First name" required invalid={submitted && !details.firstName.trim()}>
                    <input className={inputClass} autoComplete="given-name" value={details.firstName} onChange={(e) => updateDetail("firstName", e.target.value)} />
                  </Field>
                  <Field label="Last name" required invalid={submitted && !details.lastName.trim()}>
                    <input className={inputClass} autoComplete="family-name" value={details.lastName} onChange={(e) => updateDetail("lastName", e.target.value)} />
                  </Field>
                  <Field label="Email address" required invalid={submitted && !details.email.trim()}>
                    <input className={inputClass} type="email" autoComplete="email" value={details.email} onChange={(e) => updateDetail("email", e.target.value)} />
                  </Field>
                  <Field label="Phone number" required invalid={submitted && !details.phone.trim()}>
                    <input className={inputClass} type="tel" inputMode="tel" autoComplete="tel" placeholder="0801 234 5678" value={details.phone} onChange={(e) => updateDetail("phone", e.target.value)} />
                  </Field>
                </div>
              </CheckoutSection>

              <CheckoutSection number="2" title="Delivery option" description="Choose store pickup, Lagos home delivery, or waybill outside Lagos.">
                <div className="grid gap-3 sm:grid-cols-3">
                  <DeliveryOption
                    selected={deliveryMethod === "pickup"}
                    title="Store pickup"
                    description="Collect from our Carfanzy Accessories store in Ikeja."
                    icon={<MapPin className="size-5" />}
                    onClick={() => setDeliveryMethod("pickup")}
                  />
                  <DeliveryOption
                    selected={deliveryMethod === "delivery"}
                    title="Home delivery"
                    description="Delivery to your address within Lagos only."
                    icon={<Home className="size-5" />}
                    onClick={() => {
                      setDeliveryMethod("delivery");
                      updateDetail("state", "Lagos");
                    }}
                  />
                  <DeliveryOption
                    selected={deliveryMethod === "waybill"}
                    title="Waybill"
                    description="Sent through a transport company to destinations outside Lagos."
                    icon={<PackageCheck className="size-5" />}
                    onClick={() => {
                      setDeliveryMethod("waybill");
                      if (details.state === "Lagos") updateDetail("state", "");
                    }}
                  />
                </div>

                {deliveryMethod !== "pickup" ? (
                  <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    <Field className="sm:col-span-2" label={deliveryMethod === "delivery" ? "Delivery address" : "Waybill destination address"} required invalid={submitted && !details.address.trim()}>
                      <input className={inputClass} autoComplete="street-address" placeholder={deliveryMethod === "delivery" ? "House number and street" : "Transport park or destination address"} value={details.address} onChange={(e) => updateDetail("address", e.target.value)} />
                    </Field>
                    <Field label="City / area" required invalid={submitted && !details.city.trim()}>
                      <input className={inputClass} autoComplete="address-level2" placeholder={deliveryMethod === "delivery" ? "e.g. Lekki" : "e.g. Abuja"} value={details.city} onChange={(e) => updateDetail("city", e.target.value)} />
                    </Field>
                    <Field label="State" required invalid={submitted && !details.state.trim()}>
                      <input className={cn(inputClass, deliveryMethod === "delivery" && "bg-secondary text-muted-foreground")} autoComplete="address-level1" value={deliveryMethod === "delivery" ? "Lagos" : details.state} readOnly={deliveryMethod === "delivery"} placeholder={deliveryMethod === "waybill" ? "Destination state" : undefined} onChange={(e) => updateDetail("state", e.target.value)} />
                    </Field>
                    <p className="sm:col-span-2 text-xs text-muted-foreground">
                      {deliveryMethod === "delivery" ? "Home delivery is available only within Lagos. Cost is confirmed before payment." : "Waybill is available only for destinations outside Lagos. Transport cost is confirmed before payment."}
                    </p>
                  </div>
                ) : (
                  <div className="mt-4 flex gap-3 rounded-lg bg-primary-soft p-4 text-sm">
                    <MapPin className="mt-0.5 size-5 shrink-0 text-primary" />
                    <div>
                      <p className="font-bold">Carfanzy Accessories</p>
                      <p className="mt-1 text-muted-foreground">98 Awolowo Way, Ikeja (Opposite MAN House, Adjacent SLOT HQ), Lagos. We will confirm when your order is ready for collection.</p>
                    </div>
                  </div>
                )}
              </CheckoutSection>

              <CheckoutSection number="3" title="Additional information" description="Optional">
                <div className="space-y-4">
                  <Field label="Where did you hear about us?">
                    <select className={inputClass} value={details.referral} onChange={(e) => updateDetail("referral", e.target.value)}>
                      <option value="">Select an option</option>
                      <option>Google</option>
                      <option>Instagram</option>
                      <option>Facebook</option>
                      <option>TikTok</option>
                      <option>Friend or family</option>
                      <option>Carlots.ng</option>
                      <option>Other</option>
                    </select>
                  </Field>
                  <Field label="Delivery instructions">
                    <textarea className="min-h-24 w-full resize-y rounded-lg border border-input bg-background p-3 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15" placeholder="Landmark, preferred delivery time, or fitment question" value={details.instructions} onChange={(e) => updateDetail("instructions", e.target.value)} />
                  </Field>
                </div>
              </CheckoutSection>
              <GiftOptions gift={gift} onChange={setGift} />
            </div>

            <aside className="surface-panel overflow-hidden lg:sticky lg:top-24">
              <div className="flex items-center justify-between border-b border-border px-5 py-4">
                <h2 className="text-lg font-extrabold">Order summary</h2>
                <span className="rounded-full bg-secondary px-2.5 py-1 text-xs font-bold">{cart.count} item{cart.count === 1 ? "" : "s"}</span>
              </div>
              <div className="divide-y divide-border px-5">
                {cart.items.map((item) => {
                  const price = effectivePrice(item.product);
                  return (
                    <div key={item.id} className="grid grid-cols-[56px_minmax(0,1fr)_auto] gap-3 py-4">
                      <Link to="/product/$slug" params={{ slug: item.product.slug }} className="size-14 overflow-hidden rounded-lg bg-secondary">
                        {item.product.image ? <img src={item.product.image} alt={item.product.name} className="size-full object-contain p-1" /> : null}
                      </Link>
                      <div className="min-w-0">
                        <Link to="/product/$slug" params={{ slug: item.product.slug }} className="line-clamp-2 text-sm font-bold leading-snug hover:text-primary">
                          {item.product.name}
                        </Link>
                        <div className="mt-2 inline-flex h-8 items-center rounded-md border border-border">
                          <Button type="button" variant="ghost" size="icon" className="size-8 rounded-md" aria-label={`Decrease ${item.product.name}`} onClick={() => setQuantity(item.id, Math.max(0, item.quantity - 1))}>
                            <Minus className="size-3" />
                          </Button>
                          <span className="w-7 text-center text-xs font-bold">{item.quantity}</span>
                          <Button type="button" variant="ghost" size="icon" className="size-8 rounded-md" aria-label={`Increase ${item.product.name}`} onClick={() => setQuantity(item.id, item.quantity + 1)}>
                            <Plus className="size-3" />
                          </Button>
                        </div>
                      </div>
                      <div className="flex flex-col items-end justify-between gap-2">
                        <span className="whitespace-nowrap text-sm font-extrabold">{formatNaira(price * item.quantity)}</span>
                        <Button type="button" variant="ghost" size="icon" className="size-8 text-muted-foreground hover:text-destructive" aria-label={`Remove ${item.product.name}`} onClick={() => remove(item.id)}>
                          <Trash2 className="size-3.5" />
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="border-t border-border bg-secondary/45 p-5">
                <dl className="space-y-3 text-sm">
                  <div className="flex justify-between gap-4">
                    <dt className="text-muted-foreground">Subtotal</dt>
                    <dd className="font-bold">{formatNaira(cart.subtotal)}</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-muted-foreground">Fulfilment</dt>
                    <dd className="text-right font-semibold">{deliveryMethod === "pickup" ? "Store pickup" : deliveryMethod === "delivery" ? "Home delivery · Lagos" : "Waybill · Outside Lagos"}</dd>
                  </div>
                  <div className="flex justify-between gap-4 border-t border-border pt-3 text-lg">
                    <dt className="font-extrabold">Order total</dt>
                    <dd className="font-extrabold text-primary">{formatNaira(cart.subtotal)}</dd>
                  </div>
                </dl>
                {invalid ? <p className="mt-3 text-xs font-semibold text-destructive">Complete all required fields to continue.</p> : null}
                <Button type="submit" size="xl" className="mt-5 w-full" disabled={saving || cart.items.some(i => i.product.stock_status === 'out_of_stock')}>
                  {saving ? 'Saving order…' : 'Confirm order on WhatsApp'}
                </Button>
                <div className="mt-3 flex items-start gap-2 text-xs leading-relaxed text-muted-foreground">
                  <Check className="mt-0.5 size-3.5 shrink-0 text-success" /> No payment is taken on this page. Carfanzy confirms your order before payment.
                </div>
              </div>
            </aside>
          </form>
        )}
      </div>
    </div>
  );
}

function CheckoutSection({ number, title, description, children }: { number: string; title: string; description: string; children: ReactNode }) {
  return (
    <section className="surface-card p-4 sm:p-5">
      <div className="mb-5 grid grid-cols-[auto_minmax(0,1fr)] items-start gap-3">
        <span className="grid size-7 shrink-0 place-items-center rounded-full bg-ink text-xs font-extrabold text-ink-foreground">{number}</span>
        <div className="min-w-0">
          <h2 className="font-extrabold">{title}</h2>
          <p className="mt-0.5 text-xs text-muted-foreground">{description}</p>
        </div>
      </div>
      {children}
    </section>
  );
}

function Field({ label, required, invalid, className, children }: { label: string; required?: boolean; invalid?: boolean; className?: string; children: ReactNode }) {
  return (
    <label className={cn("block", className)}>
      <span className="mb-1.5 block text-xs font-bold">
        {label} {required ? <span className="text-primary">*</span> : null}
      </span>
      <div className={cn(invalid && "[&_input]:border-destructive [&_select]:border-destructive")}>{children}</div>
    </label>
  );
}

function DeliveryOption({ selected, title, description, icon, onClick }: { selected: boolean; title: string; description: string; icon: ReactNode; onClick: () => void }) {
  return (
    <Button
      type="button"
      variant="outline"
      aria-pressed={selected}
      onClick={onClick}
      className={cn(
        "grid h-auto min-h-28 grid-cols-[auto_minmax(0,1fr)] items-start gap-3 whitespace-normal rounded-lg border p-4 text-left transition",
        selected ? "border-primary bg-primary-soft ring-1 ring-primary" : "border-border bg-background hover:border-foreground/25",
      )}
    >
      <span className={cn("grid size-9 shrink-0 place-items-center rounded-lg", selected ? "bg-primary text-primary-foreground" : "bg-secondary text-foreground")}>{icon}</span>
      <span className="min-w-0">
        <span className="flex items-center justify-between gap-2 font-bold">
          {title} {selected ? <Check className="size-4 shrink-0 text-primary" /> : null}
        </span>
        <span className="mt-1 block text-xs leading-relaxed text-muted-foreground">{description}</span>
      </span>
    </Button>
  );
}