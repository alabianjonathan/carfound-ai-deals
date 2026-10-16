import { effectivePrice, formatNaira } from "./format";
import { matchesSeatColor, SEAT_COLORS } from "./seat-colors";
import { isSevenSeaterOnly } from "./fit";
import type { Product } from "./types";
import type { VehicleCategoryData } from "./vc";

export type SeatCoverOption = { product: Product; fit: "fits" | "universal" };

function hash(s: string) { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; }

/** Stable per-car order so each make/model/year page shows a different mix first. */
function rotate(products: Product[], seed: string, preferSevenSeater: boolean) {
  return [...products].sort((a, b) =>
    (preferSevenSeater ? Number(isSevenSeaterOnly(b)) - Number(isSevenSeaterOnly(a)) : 0) ||
    hash(seed + a.id) - hash(seed + b.id));
}

export function seatCoverOptions(d: VehicleCategoryData): SeatCoverOption[] {
  const seed = `${d.vehicle.makeSlug}-${d.vehicle.modelSlug}-${d.vehicle.year ?? ""}`;
  const preferSevenSeater = d.model.seats >= 7;
  return [...rotate(d.specific, seed, preferSevenSeater).map((product) => ({ product, fit: "fits" as const })), ...rotate(d.universal, seed, preferSevenSeater).map((product) => ({ product, fit: "universal" as const }))];
}

export function filterSeatCovers(options: SeatCoverOption[], filters: { colour: string; fit: string; budget: string; sort: string }) {
  const colour = SEAT_COLORS.find((c) => c.slug === filters.colour);
  return options.filter(({ product, fit }) => (!colour || matchesSeatColor(product.name, colour)) &&
    (filters.fit === "all" || fit === filters.fit) &&
    (filters.budget === "all" || effectivePrice(product) <= Number(filters.budget)))
    .sort((a, b) => filters.sort === "price-low" ? effectivePrice(a.product) - effectivePrice(b.product) :
      filters.sort === "price-high" ? effectivePrice(b.product) - effectivePrice(a.product) :
      a.fit === b.fit ? 0 : a.fit === "fits" ? -1 : 1);
}

export function seatCoverDescription(d: VehicleCategoryData) {
  const name = `${d.vehicle.year ? `${d.vehicle.year} ` : ""}${d.vehicle.makeName} ${d.vehicle.modelName}`;
  return `Shop ${name} seat covers in Nigeria. Compare colours and real Naira prices, check seat layout and airbag compatibility, and inspect at our Ikeja store.`;
}

export function seatCoverFaqs(d: VehicleCategoryData) {
  const { vehicle: v, model, specific, universal } = d;
  const name = `${v.year ? `${v.year} ` : ""}${v.makeName} ${v.modelName}`;
  const prices = seatCoverOptions(d).map(({ product }) => effectivePrice(product));
  return [
    { q: `Which seat covers can I buy for my ${name}?`, a: specific.length ? `${specific.length} options are listed for this vehicle in our compatibility records${universal.length ? `, alongside ${universal.length} universal-fit options` : ""}. Check each product’s year range and your actual seat layout before ordering.` : `The options here are universal-fit covers, not custom-made ${name} patterns. Share your year, trim and clear seat photos so we can check the set before you pay.` },
    { q: `How much do ${name} seat covers cost in Nigeria?`, a: `The options on this page range from ${formatNaira(Math.min(...prices))} to ${formatNaira(Math.max(...prices))}. These are catalogue product prices; ask separately about any fitting or delivery charge.` },
    { q: `What seat layout should I check in my ${v.modelName}?`, a: `Our vehicle record lists ${model.seats} seats and a ${model.body_type.replace(/_/g, " ")} body style. Your actual year and trim may differ. Check the number of rows, removable or fixed headrests, rear-bench splits, armrests, seat-belt access and seat controls. A five-seat set is not automatically a full set for a three-row vehicle.` },
    { q: `Are these covers compatible with my ${v.modelName}’s seat airbags?`, a: "Do not assume airbag compatibility from a universal-fit label, appearance or material. Check the vehicle manual and the cover manufacturer’s documentation for your exact seats. Never cover airbag deployment areas or obstruct belts, child-seat anchors or controls." },
    { q: `Which colour should I choose for my ${name}?`, a: "Compare the actual product photos with your dashboard, door trim and existing seats. Black and grey offer a darker look; cream and beige give a lighter contrast. Colour names describe the catalogue listings, and lighting can affect how a photo looks. Inspect in store if an exact match matters." },
    { q: `Can I inspect ${v.makeName} ${v.modelName} seat covers before paying?`, a: "Yes. Open a product and choose ‘Reserve online, inspect & pay at store’. Visit Carfanzy Accessories, 98 Awolowo Way, Ikeja (Opposite MAN House, Adjacent SLOT HQ), Lagos. WhatsApp 0816 738 6753 to confirm stock and fitting arrangements. Home delivery is within Lagos; waybill is available outside Lagos." },
  ];
}