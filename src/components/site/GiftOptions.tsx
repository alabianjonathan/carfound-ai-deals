import { useEffect, useState } from 'react';
import { Checkbox } from '@/components/ui/checkbox';
import { EMPTY_GIFT, type GiftDetails } from '@/lib/gifts';
const KEY = 'cang.gift.v1';
export function useGiftDetails() {
  const [gift, setGift] = useState<GiftDetails>(EMPTY_GIFT);
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => {
    try { const raw = sessionStorage.getItem(KEY); if (raw) { const value = JSON.parse(raw); setGift({ ...EMPTY_GIFT, ...value, message: String(value.message ?? '').slice(0, 250) }); } } catch { /* storage unavailable */ }
    setHydrated(true);
  }, []);
  useEffect(() => { if (hydrated) { try { sessionStorage.setItem(KEY, JSON.stringify(gift)); } catch { /* storage unavailable */ } } }, [gift, hydrated]);
  return { gift, setGift };
}
const field = 'w-full rounded-lg border border-input bg-background px-3 py-2 text-sm';
export function GiftOptions({ gift, onChange }: { gift: GiftDetails; onChange: (gift: GiftDetails) => void }) {
  const update = (value: Partial<GiftDetails>) => onChange({ ...gift, ...value });
  return <section className="mt-5 border-t border-border pt-5">
    <label className="flex items-center gap-2 text-sm font-bold"><Checkbox checked={gift.isGift} onCheckedChange={v => update({ isGift: v === true })} />This is a gift</label>
    {gift.isGift && <div className="mt-4 space-y-3">
      <label className="block text-xs font-semibold">Recipient’s name<input className={`${field} mt-1`} value={gift.recipientName} maxLength={120} onChange={e => update({ recipientName: e.target.value })} /></label>
      <label className="block text-xs font-semibold">Gift message<textarea className={`${field} mt-1 min-h-20`} value={gift.message} maxLength={250} onChange={e => update({ message: e.target.value })} /><span className="text-muted-foreground">{gift.message.length}/250</span></label>
      <label className="flex items-start gap-2 text-sm"><Checkbox checked={gift.hidePrices} onCheckedChange={v => update({ hidePrices: v === true })} />Leave prices off the packing slip</label>
      <label className="block text-xs font-semibold">Delivery coordination preference<select className={`${field} mt-1`} value={gift.contact} onChange={e => update({ contact: e.target.value === 'recipient' ? 'recipient' : 'purchaser' })}><option value="purchaser">Contact purchaser</option><option value="recipient">Contact recipient</option></select></label>
      {gift.contact === 'recipient' && <label className="block text-xs font-semibold">Recipient’s phone number<input type="tel" className={`${field} mt-1`} value={gift.recipientPhone} maxLength={30} onChange={e => update({ recipientPhone: e.target.value })} required /></label>}
      <p className="text-xs text-muted-foreground">Your receipt keeps the order total. Delivery costs and availability are confirmed before payment.</p>
    </div>}
  </section>;
}