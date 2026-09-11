/**
 * City delivery landing pages (/car-accessories/{city}).
 * Deliberately limited to a handful of cities where we actually deliver orders —
 * near-identical pages for every state would read as doorway pages.
 * No LocalBusiness markup is emitted for these pages: the only physical shop is Ikeja, Lagos.
 */
export interface CityMeta {
  slug: string;
  /** City name as people search for it. */
  name: string;
  state: string;
  seoTitle: string;
  description: string;
  intro: string;
  /** Delivery window shown on the page and in the FAQs. */
  eta: string;
  /** Neighbourhoods we deliver to — kept to well-known areas of each city. */
  areas: string[];
  /** True only for the city where we have a walk-in shop. */
  hasShop?: boolean;
}

export const CITIES: CityMeta[] = [
  {
    slug: "lagos",
    name: "Lagos",
    state: "Lagos State",
    seoTitle: "Car Accessories in Lagos – Shop Online | CarAccessories.ng",
    description:
      "Shop quality car accessories in Lagos. Seat covers, floor mats, car electronics, phone holders and safety kits, with same-day delivery across Lagos.",
    intro:
      "Lagos orders confirmed before 2:00 PM are delivered the same day. You can also walk into our shop at 98 Awolowo Way, Ikeja (opposite MAN House, adjacent SLOT HQ) to see items and have seat covers fitted.",
    eta: "Same day on orders confirmed before 2:00 PM",
    areas: ["Ikeja", "Lekki", "Victoria Island", "Ikoyi", "Surulere", "Yaba", "Ajah", "Ikorodu", "Festac", "Magodo"],
    hasShop: true,
  },
  {
    slug: "abuja",
    name: "Abuja",
    state: "FCT",
    seoTitle: "Car Accessories in Abuja – Shop Online | CarAccessories.ng",
    description:
      "Shop quality car accessories in Abuja, FCT. Find seat covers, floor mats, car electronics, phone holders and more, with courier delivery in 2–3 working days.",
    intro:
      "We dispatch Abuja orders within 24 hours of confirmation, and they typically arrive in 2–3 working days by courier. Everything is confirmed on WhatsApp first — stock, total cost and delivery fee — before anything ships.",
    eta: "2–3 working days by courier",
    areas: ["Wuse", "Garki", "Maitama", "Asokoro", "Gwarinpa", "Jabi", "Lugbe", "Kubwa"],
  },
  {
    slug: "port-harcourt",
    name: "Port Harcourt",
    state: "Rivers State",
    seoTitle: "Car Accessories in Port Harcourt – Shop Online | CarAccessories.ng",
    description:
      "Shop quality car accessories in Port Harcourt, Rivers State. Find seat covers, floor mats, car electronics, phone holders and more, with convenient delivery.",
    intro:
      "Port Harcourt orders are dispatched within 24 hours of confirmation and usually arrive in 2–3 working days. We confirm stock, the total cost and the delivery fee with you on WhatsApp before dispatch, so there are no surprises at the door.",
    eta: "2–3 working days by courier",
    areas: ["GRA", "Trans Amadi", "Woji", "Rumuokoro", "Rumuola", "Eliozu", "Ada George", "Peter Odili Road"],
  },
  {
    slug: "ibadan",
    name: "Ibadan",
    state: "Oyo State",
    seoTitle: "Car Accessories in Ibadan – Shop Online | CarAccessories.ng",
    description:
      "Shop quality car accessories in Ibadan, Oyo State. Seat covers, floor mats, car electronics, phone holders and safety kits, delivered in 1–2 working days.",
    intro:
      "Ibadan is our fastest route outside Lagos — orders confirmed early are usually delivered in 1–2 working days. Order and confirm everything on WhatsApp before payment.",
    eta: "1–2 working days by courier",
    areas: ["Bodija", "Ring Road", "Challenge", "Dugbe", "Akobo", "Jericho", "Iwo Road", "Apata"],
  },
  {
    slug: "owerri",
    name: "Owerri",
    state: "Imo State",
    seoTitle: "Car Accessories in Owerri – Shop Online | CarAccessories.ng",
    description:
      "Shop quality car accessories in Owerri, Imo State. Find seat covers, floor mats, car electronics, phone holders and more, delivered in 2–3 working days.",
    intro:
      "Owerri orders leave Lagos within 24 hours of confirmation and typically arrive in 2–3 working days. We confirm fitment for your exact car before dispatch so nothing needs to travel back.",
    eta: "2–3 working days by courier",
    areas: ["Owerri Municipal", "New Owerri", "Wetheral Road", "Douglas Road", "Egbu", "Naze"],
  },
  {
    slug: "benin-city",
    name: "Benin City",
    state: "Edo State",
    seoTitle: "Car Accessories in Benin City – Shop Online | CarAccessories.ng",
    description:
      "Shop quality car accessories in Benin City, Edo State. Seat covers, floor mats, car electronics, phone holders and safety kits, delivered in 2–3 working days.",
    intro:
      "Benin City sits on the Lagos–East route, so orders usually arrive in 2–3 working days. Stock, price and delivery fee are confirmed on WhatsApp before anything is dispatched.",
    eta: "2–3 working days by courier",
    areas: ["Ugbowo", "GRA", "Sapele Road", "Airport Road", "Ekenwan", "Ring Road"],
  },
];

export function findCity(slug: string) {
  return CITIES.find((c) => c.slug === slug) ?? null;
}
