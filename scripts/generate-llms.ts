// Regenerates public/llms.txt from live catalogue data. Run: bun scripts/generate-llms.ts
import { createClient } from "@supabase/supabase-js";
import { writeFileSync } from "node:fs";

const SITE = "https://caraccessories.ng";
const sb = createClient(process.env.VITE_SUPABASE_URL!, process.env.VITE_SUPABASE_PUBLISHABLE_KEY!);
const naira = (n: number) => "₦" + Math.round(n).toLocaleString("en-NG");
const STOCK: Record<string, string> = { in_stock: "In stock", limited: "Limited stock", out_of_stock: "Out of stock", preorder: "Pre-order" };
const TRAITS = /\b(black|grey|gray|cream|beige|brown|red|white|blue|pink|apricot|orange|tan|coffee|wine|leather|pu leather|fabric|quilted|diamond|tpe|rubber|carpet|velvet|suede|mesh|double[- ]layer|5d|7d|3d)\b/gi;

async function all<T>(table: string, cols: string, filter?: (q: any) => any): Promise<T[]> {
  const out: T[] = [];
  for (let from = 0; ; from += 1000) {
    let q = sb.from(table).select(cols).range(from, from + 999);
    if (filter) q = filter(q);
    const { data, error } = await q;
    if (error) throw error;
    out.push(...(data as T[]));
    if (!data || data.length < 1000) return out;
  }
}

const [products, compat, makes, models, cats] = await Promise.all([
  all<any>("products", "id,name,slug,price,sale_price,sale_ends_at,stock_status,fitment_type,features,category_id", (q) => q.eq("is_active", true).order("name")),
  all<any>("product_vehicle_compatibility", "product_id,make_id,model_id,year_start,year_end"),
  all<any>("vehicle_makes", "id,name"),
  all<any>("vehicle_models", "id,make_id,name,year_start,year_end"),
  all<any>("categories", "id,name,sort_order"),
]);
const makeName = new Map(makes.map((m) => [m.id, m.name]));
const model = new Map(models.map((m) => [m.id, m]));
const yr = (a: number | null, b: number | null) => (a && b ? (a === b ? `${a}` : `${a}–${b}`) : a ? `${a}+` : b ? `up to ${b}` : "all years");
const price = (p: any) => {
  const sale = p.sale_price != null && p.sale_price < p.price && (!p.sale_ends_at || new Date(p.sale_ends_at) > new Date());
  return sale ? `${naira(p.sale_price)} (was ${naira(p.price)})` : naira(p.price);
};
const fitsText = (p: any) => {
  if (p.fitment_type === "universal") return "Universal fit (most cars)";
  const rows = compat.filter((c) => c.product_id === p.id);
  if (!rows.length) return "Confirm fit on WhatsApp";
  return [...new Set(rows.map((c) => {
    const m = c.model_id ? model.get(c.model_id) : null;
    return `${makeName.get(c.make_id) ?? ""}${m ? " " + m.name : " (all models)"} ${yr(c.year_start, c.year_end)}`.trim();
  }))].join("; ");
};

const productLines = cats.sort((a, b) => a.sort_order - b.sort_order).flatMap((c) => {
  const items = products.filter((p) => p.category_id === c.id);
  if (!items.length) return [];
  return [`\n### ${c.name}\n`, ...items.map((p) => {
    const traits = [...new Set(`${p.name} ${(p.features ?? []).join(" ")}`.match(TRAITS)?.map((t: string) => t.toLowerCase()) ?? [])].join(", ");
    return `- ${p.name} — ${price(p)} — ${STOCK[p.stock_status] ?? p.stock_status}${traits ? ` — Colours/materials: ${traits}` : ""} — Fits: ${fitsText(p)} — ${SITE}/product/${p.slug}`;
  })];
});

const byMake = new Map<string, Map<string, string>>();
for (const m of models) {
  const mk = makeName.get(m.make_id); if (!mk) continue;
  if (!compat.some((c) => c.model_id === m.id || (c.make_id === m.make_id && !c.model_id))) continue;
  if (!byMake.has(mk)) byMake.set(mk, new Map());
  byMake.get(mk)!.set(m.name, yr(m.year_start, m.year_end));
}
const fitLines = [...byMake.keys()].sort().map((mk) => `- ${mk}: ${[...byMake.get(mk)!].sort().map(([n, y]) => `${n} (${y})`).join(", ")}`);

const FAQ: [string, string][] = [
  ["Where is your shop?", "98 Obafemi Awolowo Way, Ikeja, Lagos — opposite MAN House, adjacent SLOT HQ."],
  ["What are your opening hours?", "Monday–Saturday 9:00am–6:30pm WAT. Closed Sunday."],
  ["How do I order?", "Add items to your cart and check out on WhatsApp, or call/WhatsApp 0816 738 6753, or visit the Ikeja shop."],
  ["How do I pay?", "We confirm stock and total first; then you pay by bank transfer or another agreed method."],
  ["Do you deliver in Lagos the same day?", "Yes, for orders confirmed before 2:00pm, where the address is accessible."],
  ["How much is Lagos delivery?", "[Lagos delivery fees by area — to be confirmed]"],
  ["Do you deliver outside Lagos?", "Yes, to all 36 states in 1–2 days by courier or waybill. Fee: [interstate courier fee — to be confirmed]."],
  ["Can I pick up my order?", "Yes, from the Ikeja shop during opening hours."],
  ["Will this fit my car?", "Vehicle-specific items list the makes, models and years they fit. Universal items suit most cars. If unsure, send your car details on WhatsApp."],
  ["Do you install accessories?", "Yes, at the Ikeja shop. Seat-cover fitting costs ₦5,000."],
  ["How long does seat-cover installation take?", "[Installation duration — to be confirmed]"],
  ["Do I need to book installation?", "[Walk-in or booking policy — to be confirmed]. Book on WhatsApp: https://wa.me/2348167386753"],
  ["Do you fit at home?", "[Home fitting availability and fee — to be confirmed]"],
  ["What is your return policy?", "Request eligible returns within 3 calendar days of delivery. Unused items in original packaging; custom-fit and made-to-order items are non-returnable."],
  ["Do products have a warranty?", "[Warranty terms — to be confirmed]"],
  ["Do you offer bulk or fleet pricing?", "[Bulk and fleet pricing — to be confirmed]. Ask on WhatsApp."],
  ["Leather, fabric or quilted seat covers — which is best?", "See the comparison section in this file."],
  ["What is in an FRSC emergency kit?", "See the emergency kit section in this file."],
  ["Are prices in Naira?", "Yes. All prices are in Naira (₦) and are confirmed again before payment."],
  ["Is CarAccessories.ng the same as Carfanzy.com?", "Yes. Both are run by Carfanzy Accessories and the same Ikeja team."],
];

const today = new Date().toISOString().slice(0, 10);
const txt = `# CarAccessories.ng

> Last updated: ${today}

> CarAccessories.ng is the online shop of Carfanzy Accessories, a car accessories store at 98 Obafemi Awolowo Way, Ikeja, Lagos, Nigeria. Seat covers, floor mats, steering covers, Android car stereos, dash cams, FRSC emergency kits and more, priced in Naira, with fitting at our Ikeja shop, same-day Lagos delivery and 1–2 day delivery nationwide. Call or WhatsApp 0816 738 6753.

Fitment comes from our recorded compatibility data; universal-fit items are labelled as such. Prices below come from the live catalogue on the date above — product pages always show the current price.

## Contact

- Phone: 0816 738 6753 (+234 816 738 6753)
- WhatsApp: https://wa.me/2348167386753
- Social media: @carfanzy
- Instagram: https://www.instagram.com/caraccessories_ng/
- Facebook: https://www.facebook.com/car.accessories.nig
- TikTok: https://www.tiktok.com/@caraccessoriesng1
- X: https://x.com/caraccessory_ng
- Email: [email address — to be confirmed]
- Website: ${SITE} and https://carfanzy.com

## Location

- Address: 98 Obafemi Awolowo Way, Ikeja, Lagos, Nigeria
- Landmark: opposite MAN House, adjacent SLOT HQ
- Google Maps: https://www.google.com/maps/place/?q=place_id:ChIJKx4X-V-POxARCcYLWceiiJo

## Opening hours

- Monday–Saturday: 9:00am–6:30pm WAT
- Sunday: closed

## About the business

- Years in business: [years in business — to be confirmed]
- Cars fitted: [number of cars fitted — to be confirmed]
- Review rating: [review rating — no approved reviews published yet]
- Testimonials: [real customer testimonials — to be added]
- Real installation videos and photos: ${SITE}/installations

## Installation

- Seat-cover fitting: ₦5,000, at the Ikeja shop
- Floor-mat and other fitting: price confirmed on WhatsApp
- Time taken: [installation duration — to be confirmed]
- Walk-in or booking: [walk-in or booking policy — to be confirmed]; book at https://wa.me/2348167386753
- Home fitting fee: [home fitting availability and fee — to be confirmed]
- Pages: ${SITE}/seat-cover-installation, ${SITE}/floor-mat-installation

## Delivery

- Lagos: same day for orders confirmed before 2:00pm
- Lagos fees by area: [Lagos delivery fees by area — to be confirmed]
- Interstate: all 36 states in 1–2 days by courier or waybill; fee: [interstate courier fee — to be confirmed]
- Store pickup: Ikeja shop, free
- City pages: ${SITE}/delivery

## Payment

- Stock and total confirmed first, then bank transfer or another agreed method

## Returns and warranty

- Returns: request eligible returns within 3 calendar days of delivery (${SITE}/return-policy)
- Warranty: [warranty terms — to be confirmed]

## Bulk and fleet pricing

- [Bulk and fleet pricing — to be confirmed]. Contact https://wa.me/2348167386753

## Seat cover materials compared

- Leather (PU/synthetic leather): easy to wipe clean, premium look, resists spills; can feel warm in strong sun. Best for family cars and executive cars.
- Fabric: breathable and cooler in heat; absorbs spills and needs more cleaning. Best for budget and hot-weather daily driving.
- Quilted (diamond-stitched leather): leather surface with padded stitched pattern for extra comfort and a luxury look; stitching lines need more care when cleaning.
- See prices for each in the product list below and at ${SITE}/seat-covers

## Emergency kit contents

FRSC guidance expects Nigerian drivers to carry: a reflective warning triangle, a working fire extinguisher, a first-aid box, a spare tyre with jack and wheel spanner. Contents of each kit we sell are listed on its product page: ${SITE}/emergency-kits. FRSC: https://frsc.gov.ng

## Car fit list (make, model, years)

${fitLines.join("\n")}

## Product list (name — price — stock — colours/materials — fits — link)
${productLines.join("\n")}

## FAQ

${FAQ.map(([q, a], i) => `${i + 1}. ${q}\n   ${a}`).join("\n")}

## Pages

- [Shop](/shop), [Shop by vehicle](/vehicles), [AI assistant](/assistant), [New car essentials](/new-car), [Shop by budget](/budget), [Gifts](/car-accessories-gifts), [Installations](/installations), [Collections](/collections), [Blog](/blog), [About](/about), [Contact](/contact), [FAQ](/faq), [Shipping](/shipping), [Return policy](/return-policy)

## Optional

- [Sitemap](/sitemap.xml)
`;
writeFileSync("public/llms.txt", txt);
console.log(`products ${products.length}, makes ${byMake.size}, ${txt.length} chars`);
