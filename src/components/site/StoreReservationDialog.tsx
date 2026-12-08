import { useMemo, useState, type FormEvent } from "react";
import { useServerFn } from "@tanstack/react-start";
import { CalendarDays, Check, MapPin, Store } from "lucide-react";
import { toast } from "sonner";
import type { Product, VehicleSelection } from "@/lib/types";
import { createStoreReservation } from "@/lib/reservations.functions";
import { formatNaira, effectivePrice } from "@/lib/format";
import { SITE_URL } from "@/lib/seo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

const field = "mt-1 rounded-lg";

function lagosDate(offsetDays = 0) {
  const date = new Date(Date.now() + offsetDays * 86_400_000);
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Lagos", year: "numeric", month: "2-digit", day: "2-digit" }).format(date);
}

export function StoreReservationDialog({ product, vehicle }: { product: Product; vehicle: VehicleSelection | null }) {
  const reserve = useServerFn(createStoreReservation);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [result, setResult] = useState<{ reference: string; productName: string } | null>(null);
  const [form, setForm] = useState({ name: "", phone: "", email: "", quantity: 1, date: "", note: vehicle ? `${vehicle.year ?? ""} ${vehicle.makeName} ${vehicle.modelName}`.trim() : "" });
  const today = useMemo(() => lagosDate(), []);
  const maxDate = useMemo(() => lagosDate(14), []);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!form.name.trim() || !form.phone.trim() || !form.date) {
      toast.error("Enter your name, phone number and visit date.");
      return;
    }
    setSaving(true);
    try {
      const saved = await reserve({ data: { productId: product.id, customerName: form.name, phone: form.phone, email: form.email, quantity: form.quantity, intendedVisitDate: form.date, vehicleNote: form.note, sourcePage: `/product/${product.slug}` } });
      setResult(saved);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Reservation failed");
    } finally {
      setSaving(false);
    }
  };

  const whatsapp = result
    ? `https://wa.me/2348167386753?text=${encodeURIComponent(`Hello CarAccessories.ng, I'd like to reserve ${result.productName} (ref ${result.reference}).\nName: ${form.name}\nPhone: ${form.phone}\nQuantity: ${form.quantity}\nVisit date: ${form.date}${form.note ? `\nCar: ${form.note}` : ''}\nPlease confirm it is held before I travel.\n${SITE_URL}/product/${product.slug}`)}`
    : "";

  return (
    <Dialog open={open} onOpenChange={(next) => { setOpen(next); if (!next) setResult(null); }}>
      <DialogTrigger asChild>
        <Button size="xl" variant="outline" className="h-14 w-full text-sm font-extrabold sm:text-base">
          <Store className="size-5" /> Reserve, Inspect & Pay at Store
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
        {result ? (
          <div className="py-2 text-center">
            <span className="mx-auto grid size-12 place-items-center rounded-full bg-success-soft text-success"><Check className="size-6" /></span>
            <DialogTitle className="mt-4 text-xl">Send your reservation on WhatsApp</DialogTitle>
            <DialogDescription className="mt-2">Your reference is <b className="text-foreground">{result.reference}</b>. Tap the button below to send it to our store team.</DialogDescription>
            <div className="mt-5 rounded-lg bg-secondary p-4 text-left text-sm">
              <p className="flex items-start gap-2 font-bold"><MapPin className="mt-0.5 size-4 shrink-0 text-primary" /> Carfanzy Accessories, 98 Awolowo Way, Ikeja (Opposite MAN House, Adjacent SLOT HQ), Lagos</p>
              <p className="mt-2 text-muted-foreground">Please wait for our confirmation that the item is held before travelling. Inspect it at the store and pay only when satisfied.</p>
            </div>
            <Button asChild className="mt-5 w-full"><a href={whatsapp} target="_blank" rel="noopener noreferrer">Send reservation on WhatsApp</a></Button>
          </div>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle>Reserve, inspect and pay at our Ikeja store</DialogTitle>
              <DialogDescription>No online payment. We’ll confirm the item is held before you travel.</DialogDescription>
            </DialogHeader>
            <div className="flex items-center gap-3 rounded-lg bg-secondary p-3">
              {product.image ? <img src={product.image} alt={product.name} className="size-14 rounded-md bg-background object-contain p-1" /> : null}
              <div className="min-w-0"><p className="line-clamp-2 text-sm font-bold">{product.name}</p><p className="text-sm font-extrabold text-primary">{formatNaira(effectivePrice(product))}</p></div>
            </div>
            <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
              <div><Label htmlFor="reserve-name">Name *</Label><Input id="reserve-name" className={field} autoComplete="name" value={form.name} onChange={(e) => setForm((v) => ({ ...v, name: e.target.value }))} /></div>
              <div><Label htmlFor="reserve-phone">Phone *</Label><Input id="reserve-phone" className={field} type="tel" autoComplete="tel" value={form.phone} onChange={(e) => setForm((v) => ({ ...v, phone: e.target.value }))} /></div>
              <div><Label htmlFor="reserve-email">Email (optional)</Label><Input id="reserve-email" className={field} type="email" autoComplete="email" value={form.email} onChange={(e) => setForm((v) => ({ ...v, email: e.target.value }))} /></div>
              <div><Label htmlFor="reserve-quantity">Quantity</Label><Input id="reserve-quantity" className={field} type="number" min={1} max={20} value={form.quantity} onChange={(e) => setForm((v) => ({ ...v, quantity: Math.max(1, Math.min(20, Number(e.target.value) || 1)) }))} /></div>
              <div className="sm:col-span-2"><Label htmlFor="reserve-date">Intended visit date *</Label><div className="relative"><CalendarDays className="pointer-events-none absolute left-3 top-4 size-4 text-muted-foreground" /><Input id="reserve-date" className="mt-1 rounded-lg pl-10" type="date" min={today} max={maxDate} value={form.date} onChange={(e) => setForm((v) => ({ ...v, date: e.target.value }))} /></div></div>
              <div className="sm:col-span-2"><Label htmlFor="reserve-note">Car or fitment note (optional)</Label><Textarea id="reserve-note" className="mt-1 rounded-lg" rows={2} value={form.note} onChange={(e) => setForm((v) => ({ ...v, note: e.target.value }))} placeholder="e.g. 2009 Toyota Camry" /></div>
              <Button type="submit" size="lg" className="sm:col-span-2" disabled={saving}>{saving ? "Saving reservation…" : "Reserve for store inspection"}</Button>
            </form>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}