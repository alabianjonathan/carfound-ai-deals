import { useState } from 'react';
import { Link } from '@tanstack/react-router';
import { useServerFn } from '@tanstack/react-start';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { VehicleSelector } from './VehicleSelector';
import type { VehicleMake, VehicleModel, VehicleSelection } from '@/lib/types';
import { GIFT_BUDGETS, GIFT_OCCASIONS, giftWhatsAppMessage } from '@/lib/gifts';
import { createCorporateGiftEnquiry } from '@/lib/gift-requests.functions';
import { trackWhatsAppClick } from '@/lib/whatsapp-track';
const field = 'mt-1 h-11 w-full rounded-lg border border-input bg-background px-3 text-sm';
export function GiftFinder({ open, onOpenChange, initial, whatsapp, onChoose }: { open: boolean; onOpenChange: (open: boolean) => void; initial: { makes: VehicleMake[]; models: VehicleModel[] }; whatsapp: string | null; onChoose: (budget: string, occasion: string, vehicle: VehicleSelection | null) => void }) {
  const [budget, setBudget] = useState('all'); const [occasion, setOccasion] = useState('Birthday');
  const [knowsCar, setKnowsCar] = useState(false); const [vehicle, setVehicle] = useState<VehicleSelection | null>(null);
  const choose = (v: VehicleSelection | null) => { setVehicle(v); onChoose(budget, occasion, v); onOpenChange(false); };
  return <Dialog open={open} onOpenChange={onOpenChange}><DialogContent className="max-h-[90dvh] overflow-y-auto"><DialogHeader><DialogTitle>Help me choose a car gift</DialogTitle><DialogDescription>A few details for a thoughtful choice.</DialogDescription></DialogHeader>
    <label className="text-sm font-semibold">What is your budget?<select className={field} value={budget} onChange={e => setBudget(e.target.value)}>{GIFT_BUDGETS.map(b => <option key={b.value} value={b.value}>{b.label}</option>)}</select></label>
    <label className="text-sm font-semibold">What is the occasion?<select className={field} value={occasion} onChange={e => setOccasion(e.target.value)}>{GIFT_OCCASIONS.map(o => <option key={o}>{o}</option>)}</select></label>
    <fieldset><legend className="text-sm font-semibold">Do you know the recipient’s car make, model and year?</legend><div className="mt-2 flex gap-2"><Button variant={!knowsCar ? 'ink' : 'outline'} onClick={() => { setKnowsCar(false); setVehicle(null); }} aria-pressed={!knowsCar}>Not sure</Button><Button variant={knowsCar ? 'ink' : 'outline'} onClick={() => setKnowsCar(true)} aria-pressed={knowsCar}>Yes</Button></div></fieldset>
    {knowsCar ? <VehicleSelector initial={initial} autosave={false} layout="stack" submitLabel="Show gift ideas" onSelectionChange={setVehicle} onSelect={choose} /> : <Button onClick={() => choose(null)}>Show gift ideas</Button>}
    <Button asChild variant="outline">{whatsapp ? <a href={`https://wa.me/${whatsapp}?text=${encodeURIComponent(giftWhatsAppMessage(budget, occasion, knowsCar ? vehicle : null))}`} target="_blank" rel="noopener noreferrer" onClick={() => trackWhatsAppClick({ source: 'gift_finder', label: 'Gift help' })}>Ask on WhatsApp</a> : <Link to="/contact">Contact us for gift help</Link>}</Button>
  </DialogContent></Dialog>;
}
export function CorporateGiftDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  const save = useServerFn(createCorporateGiftEnquiry);
  const [pending, setPending] = useState(false); const [reference, setReference] = useState(''); const [waText, setWaText] = useState(''); const [error, setError] = useState('');
  return <Dialog open={open} onOpenChange={onOpenChange}><DialogContent className="max-h-[90dvh] overflow-y-auto"><DialogHeader><DialogTitle>Corporate gift enquiry</DialogTitle><DialogDescription>Quantity, availability and fulfilment will be confirmed with you.</DialogDescription></DialogHeader>
    {reference ? <div role="status"><p className="font-bold">Enquiry reference: {reference}</p><p className="mt-2 text-sm text-muted-foreground">Send it to our store team on WhatsApp. Your required date is a request, not a delivery guarantee.</p><Button asChild className="mt-4"><a href={`https://wa.me/2348167386753?text=${encodeURIComponent(waText)}`} target="_blank" rel="noopener noreferrer">Send on WhatsApp</a></Button></div> : <form className="space-y-3" onSubmit={async e => {
      e.preventDefault(); const f = new FormData(e.currentTarget); setPending(true); setError('');
      try { const r = await save({ data: { name: String(f.get('name')), contact: String(f.get('contact')), quantity: Number(f.get('quantity')), budgetPerRecipient: Number(f.get('budget')), requiredDate: String(f.get('date')), message: String(f.get('message') ?? '') } }); setWaText(`Hello CarAccessories.ng, corporate gift enquiry ${r.reference}\nName: ${String(f.get('name'))}\nContact: ${String(f.get('contact'))}\nQuantity: ${String(f.get('quantity'))}\nBudget per recipient: ₦${String(f.get('budget'))}\nRequired date: ${String(f.get('date'))}\n${String(f.get('message') ?? '')}`); setReference(r.reference); } catch (e) { setError(e instanceof Error ? e.message : 'Unable to save enquiry.'); } finally { setPending(false); }
    }}>
      <label className="block text-sm font-semibold">Name<input name="name" className={field} required minLength={2} maxLength={120} /></label>
      <label className="block text-sm font-semibold">Contact details (email or phone)<input name="contact" className={field} required minLength={7} maxLength={200} /></label>
      <div className="grid grid-cols-2 gap-3"><label className="block text-sm font-semibold">Quantity<input name="quantity" className={field} type="number" min={1} max={10000} required /></label><label className="block text-sm font-semibold">Budget per recipient (₦)<input name="budget" className={field} type="number" min={1} required /></label></div>
      <label className="block text-sm font-semibold">Required date<input name="date" className={field} type="date" required /></label>
      <label className="block text-sm font-semibold">Message (optional)<textarea name="message" className={`${field} h-20 py-2`} maxLength={2000} /></label>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}<Button type="submit" disabled={pending}>{pending ? 'Saving…' : 'Send enquiry'}</Button>
    </form>}
  </DialogContent></Dialog>;
}