/**
 * City delivery landing pages (/delivery/{city}).
 * Deliberately limited to cities where we actually deliver orders, and each entry carries
 * its own delivery narrative, popular categories, areas and extra FAQs — no templated clones.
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
  /** Body of the "How we deliver to {city}" section — city-specific, never templated. */
  howWeDeliver: string;
  /** Delivery window shown on the page and in the FAQs. */
  eta: string;
  /** How the order leaves us for this city. */
  dispatch: string;
  /** What people in this city buy most — category slugs, used to order the product grid. */
  popular: string[];
  /** Why seat covers sell the way they do in this city. */
  seatCoverNote: string;
  /** Neighbourhoods we deliver to — kept to well-known areas of each city. */
  areas: string[];
  /** Extra FAQs unique to this city, merged into the shared ordering FAQs. */
  extraFaqs: { q: string; a: string }[];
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
      "Shop quality car accessories in Lagos. Seat covers, floor mats, car electronics, phone holders and safety kits, with same-day dispatch riders across Lagos.",
    intro:
      "Lagos is our home city. Orders confirmed before 2:00 PM go out the same day by dispatch rider, and you can walk into our shop at 98 Awolowo Way, Ikeja (opposite MAN House, adjacent SLOT HQ) to see items in person and have seat covers fitted while you wait.",
    howWeDeliver:
      "Lagos runs on our own dispatch riders, not couriers. Once you confirm on WhatsApp before 2:00 PM, the rider leaves Ikeja the same afternoon — mainland addresses usually the same day, island addresses same day or first thing the next morning depending on traffic on Third Mainland and Lekki-Epe. Rider fees are quoted by area before you pay, and you can pay on delivery for most Lagos addresses. Seat cover fitting is free at the Ikeja shop if you prefer to bring the car.",
    eta: "Same day on orders confirmed before 2:00 PM",
    dispatch: "Own dispatch riders from Ikeja",
    popular: ["seat-covers", "car-floor-mats", "car-electronics"],
    seatCoverNote:
      "Lagos buyers mostly want dark sets — the dust and traffic hours are hard on cream. If you can bring the car to Ikeja we fit the set for free.",
    areas: ["Ikeja", "Lekki", "Victoria Island", "Ikoyi", "Surulere", "Yaba", "Ajah", "Ikorodu", "Festac", "Magodo", "Gbagada", "Agege"],
    extraFaqs: [
      {
        q: "Can I come to your shop in Lagos?",
        a: "Yes. We are at 98 Awolowo Way, Ikeja — opposite MAN House, adjacent SLOT HQ. It is the only walk-in shop we have anywhere in Nigeria. Message us on WhatsApp first so the item you want is set aside.",
      },
      {
        q: "Do you fit seat covers in Lagos?",
        a: "Yes, at the Ikeja shop. Fitting a full five-seater set takes about 30–45 minutes and is free when you buy the covers from us. We do not fit at your home or office.",
      },
      {
        q: "Can I pay on delivery in Lagos?",
        a: "For most Lagos addresses, yes — you pay the rider on arrival after checking the item. For high-value electronics we ask for payment before the rider leaves.",
      },
    ],
    hasShop: true,
  },
  {
    slug: "abuja",
    name: "Abuja",
    state: "FCT",
    seoTitle: "Car Accessories in Abuja – Shop Online | CarAccessories.ng",
    description:
      "Shop quality car accessories in Abuja, FCT. Find seat covers, floor mats, car electronics, phone holders and more, with courier delivery in 1–2 working days.",
    intro:
      "Abuja is our biggest market outside Lagos, and it leans premium — leather sets, dash cams and full interior refreshes. Orders leave Lagos within 24 hours of confirmation and land in 1–2 working days.",
    howWeDeliver:
      "Abuja orders go by tracked courier from Ikeja on the next dispatch run, with delivery to your door in Wuse, Garki, Maitama, Gwarinpa and the rest of the FCT in 1–2 working days. We send the waybill number on WhatsApp the moment it leaves us, so you can follow it yourself. Payment is confirmed before dispatch — courier bookings to Abuja cannot be paid at the door — and the delivery fee is quoted with the item total in the same message.",
    eta: "1–2 working days by tracked courier",
    dispatch: "Tracked courier, next dispatch run after payment",
    popular: ["seat-covers", "car-electronics", "interior-accessories"],
    seatCoverNote:
      "Abuja orders skew to beige, cream and two-tone executive sets — they suit the lighter factory interiors common on Abuja-bought vehicles.",
    areas: ["Wuse", "Garki", "Maitama", "Asokoro", "Gwarinpa", "Jabi", "Lugbe", "Kubwa", "Life Camp", "Katampe", "Apo", "Karu"],
    extraFaqs: [
      {
        q: "Do you have a shop in Abuja?",
        a: "No. CarAccessories.ng is an online car accessories store delivering to customers across Abuja and the FCT. Our only walk-in shop is at 98 Awolowo Way, Ikeja, Lagos.",
      },
      {
        q: "Who fits my seat covers in Abuja?",
        a: "The sets are slip-on and come with fitting straps and hooks, so most people fit them at home in under an hour. If you would rather not, any upholstery shop or car wash in Wuse or Gwarinpa will fit them for a small fee.",
      },
      {
        q: "Can I track my Abuja delivery?",
        a: "Yes. We send you the courier's waybill number on WhatsApp as soon as the parcel leaves Ikeja, and we follow it on our side until it is signed for.",
      },
    ],
  },
  {
    slug: "port-harcourt",
    name: "Port Harcourt",
    state: "Rivers State",
    seoTitle: "Car Accessories in Port Harcourt – Shop Online | CarAccessories.ng",
    description:
      "Shop quality car accessories in Port Harcourt, Rivers State. Find seat covers, floor mats, car electronics, phone holders and more, with convenient delivery.",
    intro:
      "CarAccessories.ng is an online car accessories store delivering to customers across Port Harcourt and Rivers State. Orders are confirmed on WhatsApp, dispatched from Lagos and delivered to your address in GRA, Trans Amadi, Woji and the rest of the city.",
    howWeDeliver:
      "Port Harcourt orders are dispatched within 24 hours of confirmation and usually arrive in 1–2 working days. We confirm stock, the total cost, and payment with you on WhatsApp before dispatch, so there are no surprises at the door. Parcels travel by road courier on the Lagos–Port Harcourt route, and you can either have them delivered to your address or pick them up at the courier's office off Aba Road if that is easier for your working hours.",
    eta: "1–2 working days by road courier",
    dispatch: "Road courier on the Lagos–Port Harcourt route",
    popular: ["car-floor-mats", "seat-covers", "car-care"],
    seatCoverNote:
      "Port Harcourt's rain and red mud are the reason mats and dark covers move fastest here — waterproof TPE mats are the most requested item in the city.",
    areas: ["GRA Phase 1", "GRA Phase 2", "Trans Amadi", "Woji", "Rumuokoro", "Rumuola", "Eliozu", "Ada George", "Peter Odili Road", "Rumuokwuta", "Elelenwo"],
    extraFaqs: [
      {
        q: "Do you have a shop in Port Harcourt?",
        a: "No. CarAccessories.ng is an online car accessories store delivering to customers across Port Harcourt and Rivers State. Our only walk-in shop is at 98 Awolowo Way, Ikeja, Lagos.",
      },
      {
        q: "Can I pick up my order in Port Harcourt instead?",
        a: "Yes. If you prefer, we address the parcel to the courier's Port Harcourt office and you collect it with your ID and the waybill number. Say so before we dispatch and it costs less than door delivery.",
      },
      {
        q: "Which mats survive Port Harcourt rain?",
        a: "TPE and double-layer leather mats. They hold water and mud in the tray instead of soaking into the carpet, and they rinse clean — carpet-style mats do not last a rainy season here.",
      },
    ],
  },
  {
    slug: "ibadan",
    name: "Ibadan",
    state: "Oyo State",
    seoTitle: "Car Accessories in Ibadan – Shop Online | CarAccessories.ng",
    description:
      "Shop quality car accessories in Ibadan, Oyo State. Seat covers, floor mats, car electronics and safety kits, delivered in 1–2 working days from Lagos.",
    intro:
      "Ibadan is our fastest route outside Lagos — a single expressway away. Orders confirmed in the morning are often on the road the same day and with you the next.",
    howWeDeliver:
      "Ibadan is served from Lagos on the Lagos–Ibadan expressway, so parcels usually reach Bodija, Ring Road, Challenge and Akobo in 1–2 working days — often the next morning if you confirm before noon. We use park-to-park transport for bulky items like full mat sets and courier for smaller parcels, and we tell you which one applies before you pay so you know whether to expect a call from the park or a rider at your gate.",
    eta: "1–2 working days by courier or park-to-park",
    dispatch: "Expressway courier or park-to-park transport",
    popular: ["seat-covers", "car-care", "safety-accessories"],
    seatCoverNote:
      "Ibadan buyers keep cars long, so hard-wearing 9D and 12D leather sets in black or black-and-grey outsell the lighter colours here.",
    areas: ["Bodija", "Ring Road", "Challenge", "Dugbe", "Akobo", "Jericho", "Iwo Road", "Apata", "Mokola", "Eleyele", "Oluyole"],
    extraFaqs: [
      {
        q: "Do you have a shop in Ibadan?",
        a: "No. CarAccessories.ng is an online car accessories store delivering to customers across Ibadan and Oyo State. Our only walk-in shop is at 98 Awolowo Way, Ikeja, Lagos.",
      },
      {
        q: "What is park-to-park delivery in Ibadan?",
        a: "For bulky orders we book the parcel on a transport company travelling to Ibadan. You get a call from the park (usually Iwo Road or Challenge) when it lands and collect it there. It is cheaper than door delivery on big items.",
      },
      {
        q: "Can I get it the next day in Ibadan?",
        a: "Usually yes, if the item is in stock and payment is confirmed before noon. We will tell you plainly on WhatsApp if a next-day arrival is not realistic for your order.",
      },
    ],
  },
  {
    slug: "owerri",
    name: "Owerri",
    state: "Imo State",
    seoTitle: "Car Accessories in Owerri – Shop Online | CarAccessories.ng",
    description:
      "Shop quality car accessories in Owerri, Imo State. Find seat covers, floor mats, car electronics, phone holders and more, delivered in 1–2 working days.",
    intro:
      "We deliver to customers across Owerri and Imo State, from Owerri Municipal to New Owerri and Naze. Orders leave Lagos within 24 hours of confirmation.",
    howWeDeliver:
      "Owerri sits on the Lagos–East corridor, so parcels ride with the eastbound courier run and reach Douglas Road, Wetheral Road, New Owerri and Egbu in 1–2 working days. Because seat covers and mats are vehicle-specific, we confirm your make, model and year on WhatsApp before the parcel is packed — returning a wrong set across that distance costs you days, and we would rather spend two minutes checking.",
    eta: "1–2 working days by courier",
    dispatch: "Eastbound courier run from Lagos",
    popular: ["seat-covers", "interior-accessories", "air-fresheners"],
    seatCoverNote:
      "Owerri leans towards bright, showy interiors — cream, beige and two-tone red sets get requested here far more than in Lagos.",
    areas: ["Owerri Municipal", "New Owerri", "Wetheral Road", "Douglas Road", "Egbu", "Naze", "Orji", "Akwakuma", "World Bank Estate"],
    extraFaqs: [
      {
        q: "Do you have a shop in Owerri?",
        a: "No. CarAccessories.ng is an online car accessories store delivering to customers across Owerri and Imo State. Our only walk-in shop is at 98 Awolowo Way, Ikeja, Lagos.",
      },
      {
        q: "What if the seat cover does not fit my car in Owerri?",
        a: "We check fitment against your make, model and year before dispatch precisely so this does not happen. If we still get it wrong, we replace it and cover the return courier both ways.",
      },
      {
        q: "Can you deliver to a business address in Owerri?",
        a: "Yes, and for working hours it is usually the better choice. Give us the shop or office name along the street — Douglas Road and Wetheral Road addresses are found faster by landmark than by number.",
      },
    ],
  },
  {
    slug: "benin-city",
    name: "Benin City",
    state: "Edo State",
    seoTitle: "Car Accessories in Benin City – Shop Online | CarAccessories.ng",
    description:
      "Shop quality car accessories in Benin City, Edo State. Seat covers, floor mats, car electronics and safety kits, delivered in 1–2 working days.",
    intro:
      "Benin City sits on the Lagos–East highway, which makes it one of the easier cities for us to reach. We deliver to Ugbowo, Sapele Road, Airport Road and the rest of the city.",
    howWeDeliver:
      "Benin City is the first major stop on the eastbound run, so parcels often arrive at the shorter end of the 1–2 working day window. We dispatch within 24 hours of payment and share the waybill on WhatsApp. Ring Road and Sapele Road addresses are easiest to reach before 4:00 PM — give us a landmark with the address and the courier will not call you three times for directions.",
    eta: "1–2 working days by courier",
    dispatch: "Eastbound courier, first major stop after Lagos",
    popular: ["car-floor-mats", "safety-accessories", "emergency-kits"],
    seatCoverNote:
      "Benin drivers cover long highway distances, so full-coverage leather sets with proper headrest and armrest pieces are what we send here most.",
    areas: ["Ugbowo", "GRA", "Sapele Road", "Airport Road", "Ekenwan", "Ring Road", "Ikpoba Hill", "Ugbor", "Sakponba"],
    extraFaqs: [
      {
        q: "Do you have a shop in Benin City?",
        a: "No. CarAccessories.ng is an online car accessories store delivering to customers across Benin City and Edo State. Our only walk-in shop is at 98 Awolowo Way, Ikeja, Lagos.",
      },
      {
        q: "Which safety items should I keep for the Benin–Lagos highway?",
        a: "The FRSC set: two C-caution triangles, a fire extinguisher, a first aid kit and a working jack with a wheel spanner. We sell them as one boot kit so nothing is missing at a checkpoint.",
      },
      {
        q: "Do you deliver outside Benin City in Edo State?",
        a: "Yes — Auchi, Ekpoma and Uromi are reachable, usually a day longer than Benin City itself. Send your address on WhatsApp and we will confirm the fee first.",
      },
    ],
  },
  {
    slug: "enugu",
    name: "Enugu",
    state: "Enugu State",
    seoTitle: "Car Accessories in Enugu – Shop Online | CarAccessories.ng",
    description:
      "Shop quality car accessories in Enugu State. Seat covers, floor mats, car electronics, phone holders and safety kits, delivered in 1–2 working days.",
    intro:
      "We deliver to customers across Enugu — Independence Layout, New Haven, GRA, Trans-Ekulu and Nsukka. Everything is confirmed on WhatsApp before it ships.",
    howWeDeliver:
      "Enugu orders join the eastbound courier and reach the city in 1–2 working days, with Nsukka usually a day behind the city centre. The hills matter for what people buy here: shock-absorbing boot kits and reliable jacks sell more than they do on the coast. We confirm the total, including the courier fee to your exact area, before you send any money.",
    eta: "1–2 working days by courier",
    dispatch: "Eastbound courier from Lagos",
    popular: ["emergency-kits", "seat-covers", "car-floor-mats"],
    seatCoverNote:
      "Harmattan dust is heavy in Enugu, so wipe-clean leather sets in black or black-and-grey are the practical pick over fabric.",
    areas: ["Independence Layout", "New Haven", "GRA", "Trans-Ekulu", "Achara Layout", "Abakpa", "Emene", "Nsukka"],
    extraFaqs: [
      {
        q: "Do you have a shop in Enugu?",
        a: "No. CarAccessories.ng is an online car accessories store delivering to customers across Enugu State. Our only walk-in shop is at 98 Awolowo Way, Ikeja, Lagos.",
      },
      {
        q: "Do you deliver to Nsukka?",
        a: "Yes. Nsukka is served through the same Enugu run and normally arrives a working day after the city centre. The fee is quoted before you pay.",
      },
      {
        q: "Which jack should I buy for Enugu's hills?",
        a: "A hydraulic bottle jack rather than the thin scissor jack that came with the car — it is stable on a slope and lifts higher. Tell us your vehicle weight class on WhatsApp and we will point you to the right tonnage.",
      },
    ],
  },
  {
    slug: "kano",
    name: "Kano",
    state: "Kano State",
    seoTitle: "Car Accessories in Kano – Shop Online | CarAccessories.ng",
    description:
      "Shop quality car accessories in Kano State. Seat covers, floor mats, sunshades, car electronics and safety kits, delivered in 1–2 working days.",
    intro:
      "Kano is our main northern route. We deliver across Nassarawa GRA, Bompai, Sabon Gari and Tarauni, with everything confirmed on WhatsApp before dispatch.",
    howWeDeliver:
      "Kano orders travel the northern courier route and take an estimated 1–2 working days from dispatch. We confirm the expected arrival for your address on WhatsApp before payment. Heat drives what we send north: sunshades, ventilated covers and steering covers that do not burn your hands at midday. Payment is confirmed before the parcel leaves Lagos, and we share the waybill so you can follow it.",
    eta: "1–2 working days by northern courier",
    dispatch: "Northern courier route from Lagos",
    popular: ["interior-accessories", "seat-covers", "car-care"],
    seatCoverNote:
      "Kano's heat is the deciding factor — perforated and lighter-toned leather sets stay far cooler than dark unventilated ones parked in the sun.",
    areas: ["Nassarawa GRA", "Bompai", "Sabon Gari", "Tarauni", "Fagge", "Kano Municipal", "Hotoro", "Gwale"],
    extraFaqs: [
      {
        q: "Do you have a shop in Kano?",
        a: "No. CarAccessories.ng is an online car accessories store delivering to customers across Kano State. Our only walk-in shop is at 98 Awolowo Way, Ikeja, Lagos.",
      },
      {
        q: "Which accessories hold up best in Kano's heat?",
        a: "Windscreen sunshades, perforated leather covers, a steering cover with a real grip layer, and TPE mats — vinyl and cheap PVC harden and crack after a season of that sun.",
      },
      {
        q: "How long does delivery to Kano take?",
        a: "Delivery to Kano is estimated at 1–2 working days. Confirm your address on WhatsApp so we can check the courier schedule before dispatch.",
      },
    ],
  },
  {
    slug: "abeokuta",
    name: "Abeokuta",
    state: "Ogun State",
    seoTitle: "Car Accessories in Abeokuta – Shop Online | CarAccessories.ng",
    description:
      "Shop quality car accessories in Abeokuta, Ogun State. Seat covers, floor mats, car electronics and safety kits, delivered in 1–2 working days.",
    intro:
      "Abeokuta is close enough to Lagos that most orders land the next working day. We deliver to Oke-Ilewo, Ibara, Panseke, Kuto and the FUNAAB area.",
    howWeDeliver:
      "Abeokuta is a short run from Ikeja, so orders confirmed in the morning usually arrive the next working day and rarely take more than two. For customers along the Sagamu–Abeokuta corridor we sometimes send a Lagos rider straight out rather than booking a courier, which is quicker and often cheaper — we will tell you which option we are using when we quote the fee.",
    eta: "1–2 working days",
    dispatch: "Short-run courier or Lagos dispatch rider",
    popular: ["seat-covers", "car-floor-mats", "phone-holders"],
    seatCoverNote:
      "Plenty of Abeokuta orders are for Corolla, Camry and Highlander sets — we confirm the year before packing because the rear bench splits differ between generations.",
    areas: ["Oke-Ilewo", "Ibara", "Panseke", "Kuto", "Asero", "Obantoko", "Camp", "Adigbe", "FUNAAB area"],
    extraFaqs: [
      {
        q: "Do you have a shop in Abeokuta?",
        a: "No. CarAccessories.ng is an online car accessories store delivering to customers across Abeokuta and Ogun State. Our only walk-in shop is at 98 Awolowo Way, Ikeja, Lagos.",
      },
      {
        q: "Can I collect in Lagos instead of paying delivery to Abeokuta?",
        a: "Yes, many Abeokuta customers do. Buy online, then pick the order up at 98 Awolowo Way, Ikeja whenever you are next in Lagos — we hold it for you and there is no delivery fee.",
      },
      {
        q: "Do you deliver to Sagamu and Ota?",
        a: "Yes. Both are on the same short run as Abeokuta and usually arrive within a working day or two. Send the address on WhatsApp for the exact fee.",
      },
    ],
  },
  {
    slug: "uyo",
    name: "Uyo",
    state: "Akwa Ibom State",
    seoTitle: "Car Accessories in Uyo – Shop Online | CarAccessories.ng",
    description:
      "Shop quality car accessories in Uyo, Akwa Ibom State. Seat covers, floor mats, car care and safety accessories, delivered in 1–2 working days.",
    intro:
      "We deliver to customers across Uyo and Akwa Ibom — Ewet Housing, Shelter Afrique, Oron Road and Nwaniba Road. Nothing ships until you approve the total.",
    howWeDeliver:
      "Uyo is at the far end of the eastbound run, so we quote 1–2 working days and dispatch within 24 hours of payment. Uyo's roads are good but the rain is constant for much of the year, so we push waterproof TPE mats over carpet ones and tell customers plainly which items will not last the season. The delivery fee is confirmed on WhatsApp with the item total before you pay.",
    eta: "1–2 working days by courier",
    dispatch: "Eastbound courier, final leg",
    popular: ["car-floor-mats", "car-care", "seat-covers"],
    seatCoverNote:
      "Humidity is the enemy here: leatherette sets that wipe dry beat fabric, which holds damp and starts to smell after a wet season.",
    areas: ["Ewet Housing", "Shelter Afrique", "Oron Road", "Nwaniba Road", "Ikot Ekpene Road", "Abak Road", "Itam", "Four Lanes"],
    extraFaqs: [
      {
        q: "Do you have a shop in Uyo?",
        a: "No. CarAccessories.ng is an online car accessories store delivering to customers across Uyo and Akwa Ibom State. Our only walk-in shop is at 98 Awolowo Way, Ikeja, Lagos.",
      },
      {
        q: "Do you deliver to Eket and Ikot Ekpene?",
        a: "Yes, through the same Uyo run, usually a working day later. Confirm the address on WhatsApp and we will quote the fee before you pay.",
      },
      {
        q: "What keeps a car interior fresh in Uyo's humidity?",
        a: "Wipe-clean covers, TPE mats that do not hold water underneath, and a vent or gel air freshener rather than a hanging card. Leaving damp mats in the car is what causes the smell, not the covers.",
      },
    ],
  },
  {
    slug: "asaba",
    name: "Asaba",
    state: "Delta State",
    seoTitle: "Car Accessories in Asaba – Shop Online | CarAccessories.ng",
    description:
      "Shop quality car accessories in Asaba, Delta State. Seat covers, floor mats, car electronics and emergency kits, delivered in 1–2 working days.",
    intro:
      "Asaba sits right on the Niger bridge, on the main Lagos–East route, so it is one of the quicker eastern cities for us to reach. We deliver across Okpanam Road, Nnebisi Road and Infant Jesus.",
    howWeDeliver:
      "Asaba orders ride the eastbound courier and typically arrive in 1–2 working days. Because the city is a bridge stop, many of our Asaba customers are long-distance drivers running to Onitsha and beyond — for them we prioritise boot safety kits, jacks and dash cams, and we will pack an order the same day if you tell us you travel that week.",
    eta: "1–2 working days by courier",
    dispatch: "Eastbound courier via the Niger bridge route",
    popular: ["emergency-kits", "car-electronics", "safety-accessories"],
    seatCoverNote:
      "Long-distance drivers here ask for full-coverage sets with proper lumbar shaping rather than the cheapest option — comfort matters more when you are on the road for hours.",
    areas: ["Okpanam Road", "Nnebisi Road", "Infant Jesus", "Summit Road", "Cable Point", "Ibusa Road", "GRA", "Core Area"],
    extraFaqs: [
      {
        q: "Do you have a shop in Asaba?",
        a: "No. CarAccessories.ng is an online car accessories store delivering to customers across Asaba and Delta State. Our only walk-in shop is at 98 Awolowo Way, Ikeja, Lagos.",
      },
      {
        q: "Do you deliver to Onitsha from the same run?",
        a: "Yes. Onitsha is just across the bridge and lands on the same schedule as Asaba, often the same day the courier clears the bridge.",
      },
      {
        q: "What should a long-distance driver keep in the boot?",
        a: "A hydraulic jack sized to the vehicle, a wheel spanner, two C-caution triangles, a fire extinguisher, a first aid kit and a tyre inflator. We sell these as a single kit so nothing is missing at a checkpoint or on the road.",
      },
    ],
  },
  {
    slug: "warri",
    name: "Warri",
    state: "Delta State",
    seoTitle: "Car Accessories in Warri – Shop Online | CarAccessories.ng",
    description:
      "Shop quality car accessories in Warri, Delta State. Seat covers, waterproof floor mats, car care and safety accessories, delivered in 1–2 working days.",
    intro:
      "We deliver to customers across Warri and Effurun — Airport Road, Enerhen, DSC Expressway and Ekpan. Everything is confirmed on WhatsApp before dispatch.",
    howWeDeliver:
      "Warri and Effurun are served together on the Delta courier leg, typically 1–2 working days from dispatch. Salt-heavy air and constant rain are the local reality, so we steer Warri customers away from chrome-plated trim that pits and towards waterproof mats, sealed covers and proper cleaning products. We quote item total plus courier fee on WhatsApp, and nothing leaves Lagos until you approve it.",
    eta: "1–2 working days by courier",
    dispatch: "Delta courier leg, Warri and Effurun together",
    popular: ["car-floor-mats", "cleaning-products", "car-care"],
    seatCoverNote:
      "Damp is the issue in Warri. Sealed leatherette that wipes dry lasts; fabric and suede sets hold moisture and go musty within a rainy season.",
    areas: ["Effurun", "Airport Road", "Enerhen", "DSC Expressway", "Ekpan", "Warri GRA", "Okumagba Avenue", "Jakpa Road"],
    extraFaqs: [
      {
        q: "Do you have a shop in Warri?",
        a: "No. CarAccessories.ng is an online car accessories store delivering to customers across Warri, Effurun and Delta State. Our only walk-in shop is at 98 Awolowo Way, Ikeja, Lagos.",
      },
      {
        q: "Does the salt air affect chrome accessories in Warri?",
        a: "Yes. Cheap chrome-plated trim pits and lifts near the coast. We recommend stainless or coated finishes for exterior items here and will say so before you order.",
      },
      {
        q: "Is Effurun charged the same as Warri?",
        a: "Yes. Effurun addresses go on the same run at the same fee. Add the nearest landmark and the courier will find it first time.",
      },
    ],
  },
  {
    slug: "kaduna",
    name: "Kaduna",
    state: "Kaduna State",
    seoTitle: "Car Accessories in Kaduna – Shop Online | CarAccessories.ng",
    description:
      "Shop quality car accessories in Kaduna State. Seat covers, floor mats, sunshades, car electronics and safety kits, delivered in 1–2 working days.",
    intro:
      "Kaduna is served on our northern route, with delivery across Barnawa, Malali, Ungwan Rimi, Kawo and Sabon Tasha. Nothing ships before you approve the total.",
    howWeDeliver:
      "Kaduna orders go north by courier and take 1–2 working days from dispatch, which happens within 24 hours of payment. Harmattan is the seasonal factor here: between November and February we send more sunshades, cabin cleaning kits and wipe-clean covers than anything else, because fine dust gets into everything. We send the waybill on WhatsApp and follow the parcel until it is signed for.",
    eta: "1–2 working days by northern courier",
    dispatch: "Northern courier route from Lagos",
    popular: ["car-care", "seat-covers", "cleaning-products"],
    seatCoverNote:
      "Harmattan dust settles on everything in Kaduna, so smooth leather sets that wipe down in one pass beat textured or fabric finishes that trap it.",
    areas: ["Barnawa", "Malali", "Ungwan Rimi", "Kawo", "Sabon Tasha", "Kaduna GRA", "Narayi", "Rigasa"],
    extraFaqs: [
      {
        q: "Do you have a shop in Kaduna?",
        a: "No. CarAccessories.ng is an online car accessories store delivering to customers across Kaduna State. Our only walk-in shop is at 98 Awolowo Way, Ikeja, Lagos.",
      },
      {
        q: "How do I keep harmattan dust out of the cabin in Kaduna?",
        a: "Change the cabin filter at the start of the season, use rubber or TPE mats you can shake out, and keep a microfibre and interior cleaner in the car. Dusting a textured fabric cover never fully works.",
      },
      {
        q: "Do you deliver to Zaria?",
        a: "Yes, on the same northern run, usually a working day after Kaduna city. Confirm your address on WhatsApp for the exact fee.",
      },
    ],
  },
];

export function findCity(slug: string) {
  return CITIES.find((c) => c.slug === slug) ?? null;
}
