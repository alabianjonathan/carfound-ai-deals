/**
 * Curated, SEO-targeted recommendation collections.
 * Client-safe metadata only — product resolution happens in collections.functions.ts.
 */
export type CollectionSpec =
  | { kind: "categories"; categories: string[]; boost?: string[] }
  | { kind: "tpe-mats" }
  | { kind: "leather-mats" }
  | { kind: "name"; pattern: string }
  | { kind: "tag"; tag: string }
  | { kind: "budget"; max: number }
  | { kind: "make"; makeSlug: string }
  | { kind: "body"; bodyTypes: string[] }
  | { kind: "keywords"; keywords: string[]; categories?: string[]; tags?: string[] };

export interface CollectionMeta {
  slug: string;
  /** Short label used in navigation cards. */
  label: string;
  /** H1 / page title keyword phrase. */
  title: string;
  seoTitle: string;
  description: string;
  intro: string;
  icon: "Siren" | "Flower2" | "Wrench" | "Car" | "Wallet" | "BadgeCheck" | "Truck" | "CarFront" | "Users";
  spec: CollectionSpec;
  limit: number;
  /** When true, the canonical URL is /{slug} (top-level) and /collections/{slug} 301-redirects to it. */
  topLevel?: boolean;
}

export const COLLECTIONS: CollectionMeta[] = [
  {
    slug: "car-dashboard-covers",
    label: "Dashboard Covers",
    title: "Leather Car Dashboard Covers in Nigeria",
    seoTitle: "Leather Dashboard Cover Price in Nigeria — {{price:name:dashboard+cover}}",
    description: "Compare leather car dashboard covers at {{price:name:dashboard+cover}} for Toyota, Lexus, Honda and Hyundai. Confirm your model and year; inspect in Ikeja or arrange Lagos delivery.",
    intro: "Compare leather car dashboard covers at {{price:name:dashboard+cover}} for Toyota, Lexus, Honda and Hyundai. Check the listed model and year, dashboard shape, vents and airbag openings before ordering. Reserve a cover to inspect at our Ikeja store or confirm availability and delivery on WhatsApp.",
    icon: "Car",
    spec: { kind: "name", pattern: "dashboard cover" },
    limit: 48,
    topLevel: true,
  },
  {
    slug: "android-car-stereo",
    label: "Android Car Stereos",
    title: "Android Car Screen & Stereo Prices in Nigeria",
    seoTitle: "Android Car Screen & Stereo Prices in Nigeria",
    description: "Compare Android car screen and stereo prices in Nigeria. Check your model, dashboard and wiring; confirm installation charges before buying in Ikeja, Lagos.",
    intro: "Compare Android car screen prices in Nigeria alongside stereo and radio options for your car. The current Naira price is shown on each listing; ask for the full fitted cost, including any mounting frame, wiring adapter and labour. Confirm your model, year, trim, dashboard opening and wiring before ordering: included parts and features vary, and Android does not automatically mean Android Auto or Apple CarPlay support. Inspect at our Ikeja store and confirm availability before payment.",
    icon: "Car",
    spec: { kind: "name", pattern: "android" },
    limit: 48,
    topLevel: true,
  },
  {
    slug: "tpe-floor-mats",
    label: "TPE Floor Mats",
    title: "TPE Floor Mats in Nigeria",
    seoTitle: "TPE Car Floor Mats in Nigeria | {{price:name:tpe+single}} & {{price:name:tpe+double}} Sets",
    description: "Compare TPE car floor mats: {{price:name:tpe+single}} single-layer and {{price:name:tpe+double}} double-layer sets. Confirm your model, year and stock; inspect before paying in Ikeja, Lagos.",
    intro: "Browse TPE floor mats for cars and SUVs. Single-layer sets are {{price:name:tpe+single}} and double-layer sets are {{price:name:tpe+double}}. Check each mat's vehicle details and confirm the exact year, floor layout and availability before ordering.",
    icon: "Car",
    spec: { kind: "tpe-mats" },
    limit: 48,
    topLevel: false,
  },
  {
    slug: "leather-floor-mats",
    label: "Leather Floor Mats",
    title: "Double-Layer Leather Car Foot Mats in Nigeria",
    seoTitle: "Leather Car Floor Mats in Nigeria | {{price:name:double+leather+mat}} per Set",
    description: "Shop double-layer leather car foot mats at {{price:name:double+leather+mat}} per set. Compare photos, confirm your model and year, then inspect before paying at our Ikeja store in Lagos.",
    intro: "Looking for leather car carpet or foot mat prices in Nigeria? These double-layer leather floor mat sets are {{price:name:double+leather+mat}} each. Compare the photos and vehicle details, then confirm your exact model, year, floor layout and pedal clearance before ordering. Inspect your set at our Ikeja store or arrange delivery on WhatsApp.",
    icon: "Car",
    spec: { kind: "leather-mats" },
    limit: 48,
    topLevel: true,
  },
  {
    slug: "leather-car-seat-covers",
    label: "Leather Car Seat Covers",
    title: "Leather Car Seat Covers in Nigeria",
    seoTitle: "Leather Car Seat Covers in Nigeria | Compare Prices & Colours",
    description: "Compare leather car seat cover prices and colours in Nigeria. Browse Nappa and universal sets, confirm your seat layout and inspect before paying in Ikeja, Lagos.",
    intro: "Leather seat covers protect your original upholstery, are easy to wipe clean in Nigerian heat and dust, and instantly make any cabin look premium. Everything below is a real product from our catalogue with a confirmed Naira price — universal sets fit most 5-seater cars and SUVs, and vehicle-specific options are marked with a fitment badge.",
    icon: "Car",
    spec: { kind: "keywords", keywords: ["leather", "nappa"], categories: ["seat-covers"] },
    limit: 32,
  },
  {
    slug: "frsc-must-have-car-accessories",
    label: "FRSC Must-Have Accessories",
    title: "FRSC Must-Have Car Accessories in Nigeria",
    seoTitle: "FRSC Must-Have Car Accessories in Nigeria (2026) — Prices in Naira",
    description: "Fire extinguisher, C-caution triangle, jack, jump starter and other emergency items the FRSC expects every Nigerian driver to carry. Real prices in Naira.",
    intro: "The Federal Road Safety Corps (FRSC) checks for basic safety items at road checkpoints and during vehicle inspections. Emergency kits and safety accessories are a must for every car owner — not just to avoid fines, but because they are what get you home safely when a tyre bursts or the battery dies at night. This list only contains products that are actually in our catalogue with confirmed prices.",
    icon: "Siren",
    spec: { kind: "categories", categories: ["safety-accessories", "emergency-kits"], boost: ["extinguisher", "triangle", "jack", "jump starter", "emergency kit"] },
    limit: 24,
  },
  {
    slug: "ladies-car-accessories",
    label: "Ladies' Car Accessories",
    title: "Ladies' Car Accessories in Nigeria",
    seoTitle: "Ladies' Car Accessories in Nigeria — Pink, Glitter & Luxury Picks",
    description: "Stylish car accessories for women in Nigeria: pink and glitter steering covers, bling plate frames, luxury tissue holders, fresh scents and comfort upgrades.",
    intro: "A curated pick of accessories that make a car feel personal and polished — soft furry steering covers, glitter and rhinestone finishes, pink and cream seat covers, luxury tissue holders and long-lasting scents. Every item is a real product from our catalogue with a real Naira price, and universal items fit most cars on Nigerian roads.",
    icon: "Flower2",
    spec: { kind: "keywords", keywords: ["pink", "glitter", "rhinestone", "bling", "furry", "wool fur", "smiley", "cream", "aromatherapy", "peach", "strawberry", "vanilla", "lavender", "guava", "cherry"], categories: ["air-fresheners", "car-organizers"], tags: ["style", "comfort"] },
    limit: 24,
  },
  {
    slug: "car-accessories-for-men",
    label: "Car Accessories for Men",
    title: "Car Accessories for Men in Nigeria",
    seoTitle: "Best Car Accessories for Men in Nigeria — Tech, Tools & All-Black Style",
    description: "Practical, clean-looking car accessories for men: LED headlights, fast chargers, carbon-fibre and all-black interiors, jump starters, hydraulic jacks and anti-theft locks.",
    intro: "Gear that earns its place in the car: tools that get you out of trouble, tech that makes daily driving easier, and understated all-black or carbon-fibre finishes. Prices are real and shown in Naira; fitment badges tell you whether an item is universal or made for your car.",
    icon: "Wrench",
    spec: { kind: "keywords", keywords: ["carbon fibre", "all black", "pure black", "black and grey", "gear knob", "led headlight", "jump starter", "jack", "charger", "steering wheel lock", "vacuum", "car cover", "pressure", "night driving", "led light kit", "escort"], categories: ["car-electronics", "emergency-kits", "safety-accessories"], tags: ["technology", "safety"] },
    limit: 24,
  },
  {
    slug: "new-car-owner-essentials",
    label: "New Car Owner Essentials",
    title: "New Car Owner Essentials in Nigeria",
    seoTitle: "New Car Owner Essentials in Nigeria — What to Buy First (Prices)",
    description: "Just bought a car in Nigeria? The essentials to buy first: safety kit, floor mats, seat covers, phone holder, air freshener and cleaning basics — with real prices.",
    intro: "Buying the car is the big spend; the first few accessories decide how well it holds its value and how safe it is to drive. This list is ordered the way our assistant prioritises it: FRSC safety items first, then interior protection, then comfort and tech. Want it tailored to your exact car and budget? Use the starter-pack builder.",
    icon: "Car",
    spec: { kind: "tag", tag: "new-car" },
    limit: 24,
  },
  {
    slug: "car-accessories-under-50000-naira",
    label: "Car Accessories Under ₦50,000",
    title: "Best Car Accessories Under ₦50,000 in Nigeria",
    seoTitle: "Best Car Accessories Under ₦50,000 in Nigeria (Real Prices)",
    description: "Every car accessory in our catalogue priced under ₦50,000 — safety items, steering covers, mats, chargers, fresheners and more, sorted by what matters most.",
    intro: "You can cover the essentials without spending big. Everything below is priced under ₦50,000, ordered so that must-have safety and protection items come first. Prices are live from our catalogue, never estimated.",
    icon: "Wallet",
    spec: { kind: "budget", max: 50_000 },
    limit: 48,
  },
  {
    slug: "car-accessories-under-100000-naira",
    label: "Car Accessories Under ₦100,000",
    title: "Best Car Accessories Under ₦100,000 in Nigeria",
    seoTitle: "Best Car Accessories Under ₦100,000 in Nigeria (Real Prices)",
    description: "Car accessories under ₦100,000 in Nigeria: leather seat covers, double-layer mats, jump starters, cleaning kits and everyday essentials with confirmed prices.",
    intro: "At this budget you can move beyond basics into quality seat covers, custom floor mats and a proper emergency kit. Every product below is under ₦100,000 and in our catalogue right now.",
    icon: "Wallet",
    spec: { kind: "budget", max: 100_000 },
    limit: 48,
  },
  {
    slug: "car-accessories-under-200000-naira",
    label: "Car Accessories Under ₦200,000",
    title: "Best Car Accessories Under ₦200,000 in Nigeria",
    seoTitle: "Best Car Accessories Under ₦200,000 in Nigeria (Real Prices)",
    description: "Premium car accessories under ₦200,000: 7-seater leather seat covers, Nappa leather sets, electric jack kits and full interior upgrades with real Naira prices.",
    intro: "Under ₦200,000 covers almost the whole catalogue, including premium Nappa leather seat covers and full 7-seater SUV sets. Use the budget shopper if you want a complete bundle built to a specific figure.",
    icon: "Wallet",
    spec: { kind: "budget", max: 200_000 },
    limit: 48,
  },
  {
    slug: "best-car-accessories-for-toyota",
    label: "Best Car Accessories for Toyota",
    title: "Best Car Accessories for Toyota Cars in Nigeria",
    seoTitle: "Best Toyota Car Accessories in Nigeria — Camry, Corolla, Highlander & More",
    description: "Toyota-specific accessories in Nigeria: branded floor mats, Camry leather mats, Toyota door logo lights, crystal gear knobs and key holders, plus universal must-haves.",
    intro: "Toyota is the most driven brand in Nigeria, so it also has the most model-specific accessories. Items marked “Fits” below are listed in our fitment database for Toyota; the rest are universal essentials every Toyota owner should have.",
    icon: "BadgeCheck",
    spec: { kind: "make", makeSlug: "toyota" },
    limit: 32,
  },
  {
    slug: "best-car-accessories-for-lexus",
    label: "Best Car Accessories for Lexus",
    title: "Best Car Accessories for Lexus Cars in Nigeria",
    seoTitle: "Best Lexus Car Accessories in Nigeria — RX 350, ES 350, GX 460 & More",
    description: "Lexus accessories in Nigeria: branded rubber and double-layer mats, LED door logo lights, crystal gear knobs, RX 350 key covers and premium universal upgrades.",
    intro: "Lexus owners in Nigeria look for accessories that match the car's premium finish. Everything marked “Fits” is confirmed for Lexus in our fitment data; universal luxury upgrades round out the list.",
    icon: "BadgeCheck",
    spec: { kind: "make", makeSlug: "lexus" },
    limit: 32,
  },
  {
    slug: "best-car-accessories-for-suvs",
    label: "Best Car Accessories for SUVs",
    title: "Best Car Accessories for SUVs in Nigeria",
    seoTitle: "Best SUV Car Accessories in Nigeria — 7-Seater Covers, Mats & Kits",
    description: "Accessories for SUVs and Jeeps in Nigeria: 7-seater leather seat covers, full-coverage floor mats, heavy-duty jacks and covers for Highlander, Prado, RX 350, Range Rover and more.",
    intro: "SUVs need bigger seat-cover sets, full-coverage mats and heavier-duty emergency gear. Items marked “Fits” are linked in our database to SUV models such as the Highlander, Prado, Land Cruiser, RX 350, GX 460 and Range Rover.",
    icon: "Truck",
    spec: { kind: "body", bodyTypes: ["suv", "crossover", "minivan"] },
    limit: 32,
  },
  {
    slug: "best-car-accessories-for-sedans",
    label: "Best Car Accessories for Sedans",
    title: "Best Car Accessories for Sedans in Nigeria",
    seoTitle: "Best Sedan Car Accessories in Nigeria — Camry, Corolla, Accord & ES 350",
    description: "Accessories for sedans in Nigeria: 5-seater leather seat covers, Camry and Elantra custom mats, steering covers, chargers and safety kits with real prices.",
    intro: "Most cars on Nigerian roads are 5-seater sedans — Camry, Corolla, Accord, ES 350, Elantra, Sonata. Items marked “Fits” are mapped to those models in our database; universal 5-seater sets and essentials complete the list.",
    icon: "CarFront",
    spec: { kind: "body", bodyTypes: ["sedan"] },
    limit: 32,
  },
  {
    slug: "best-car-accessories-for-uber-bolt-drivers",
    label: "Best Car Accessories for Uber/Bolt Drivers",
    title: "Best Car Accessories for Uber & Bolt Drivers in Nigeria",
    seoTitle: "Best Car Accessories for Uber & Bolt Drivers in Nigeria (2026)",
    description: "Ride-hailing essentials for Uber and Bolt drivers in Nigeria: durable seat covers, phone holders, fast chargers, air fresheners, tissue holders and FRSC safety items.",
    intro: "For ride-hailing, accessories are business tools: they protect the car from constant use, keep passengers comfortable (and ratings high), and keep you compliant with FRSC checks. This list is ordered by how strongly our assistant recommends each item for Uber/Bolt work.",
    icon: "Users",
    spec: { kind: "tag", tag: "ride-hailing" },
    limit: 32,
  },
];

export function findCollection(slug: string) {
  return COLLECTIONS.find((c) => c.slug === slug) ?? null;
}
