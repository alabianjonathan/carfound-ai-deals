import { effectivePrice, formatNaira } from "./format";
import type { Product, VehicleSelection } from "./types";

type Cat = { name: string; slug: string; count: number };

/** Model-page FAQs, computed on the server from the full fitment lists so the page ships only the answers. */
export function vehicleFaqs({ vehicle, seats, specific, universal, categories }: { vehicle: VehicleSelection; seats: number; specific: Product[]; universal: Product[]; categories: Cat[] }) {
  const name = `${vehicle.makeName} ${vehicle.modelName}`;
  const cheapest = [...specific, ...universal].sort((a, b) => effectivePrice(a) - effectivePrice(b))[0];
  const seat = categories.find((c) => c.slug === "seat-covers");
  const mats = specific.filter((p) => p.category_slug === "car-floor-mats");
  const faqs: { q: string; a: string }[] = [
    {
      q: `What accessories are available for the ${name}?`,
      a: `We currently list ${specific.length + universal.length} accessories that fit the ${name}: ${specific.length} listed for ${name}${specific.length ? "" : " (none yet)"} and ${universal.length} universal-fit items across ${categories.length} categories including ${categories.slice(0, 4).map((c) => c.name.toLowerCase()).join(", ")}.`,
    },
  ];
  if (mats.length) faqs.push({ q: `Are there custom floor mats for the ${name}?`, a: `Yes. ${mats.map((m) => `${m.name} (${formatNaira(effectivePrice(m))})`).join("; ")}. These have recorded fitment for ${name} in our database.` });
  if (seat) faqs.push({ q: `Do seat covers fit the ${name}?`, a: `${seat.count} seat cover options are available. ${seats >= 7 ? "As a 7-seater, look for the SUV/Jeep 7-seater sets which are made for larger vehicles." : "Most are full-coverage universal sets; confirm your seat configuration and any airbag requirements before ordering."}` });
  if (cheapest) faqs.push({ q: `What is the cheapest accessory for the ${name}?`, a: `${cheapest.name} at ${formatNaira(effectivePrice(cheapest))}.` });
  faqs.push({ q: `How do I know if an accessory fits my ${vehicle.modelName}?`, a: `Every product shows a fitment badge: “Fits your car” means our compatibility data lists your ${vehicle.makeName}${vehicle.year ? ` ${vehicle.year}` : ""} ${vehicle.modelName}; “Universal fit” means it works across most cars but you should confirm specifications; we never claim compatibility we can't back with data.` });
  return faqs;
}
