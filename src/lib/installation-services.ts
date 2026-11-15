// Browser-safe content for individual installation service pages.
// Only facts confirmed in the catalogue are stated; anything else is confirmed on WhatsApp.
export type InstallationService = {
  slug: "seat-cover-installation" | "floor-mat-installation";
  categories: string[]; // installation record categories shown as real examples
  title: string; description: string; h1: string; eyebrow: string; intro: string;
  benefits: string[]; vehicles: string; options: { label: string; to: string; note: string }[];
  preparation: string[]; process: string[]; aftercare: string[];
  cost: string; duration: string; faqs: { q: string; a: string }[]; whatsapp: string;
};

export const SEAT_COVER_FITTING_FEE = 5000;

export const INSTALLATION_SERVICES: InstallationService[] = [
  {
    slug: "seat-cover-installation",
    categories: ["Seat covers", "Seat covers & floor mats"],
    title: "Seat Cover Installation in Lagos | ₦5,000 Fitting in Ikeja",
    description: "Have your car seat covers fitted at our Ikeja store for ₦5,000. See real Carfanzy fittings, check your car’s seat layout and book on WhatsApp.",
    h1: "Seat Cover Installation in Ikeja, Lagos",
    eyebrow: "Seat-cover fitting service",
    intro: "A seat cover only looks right when it is fitted properly—straps tight, seams lined up with the seat edges and headrest openings in the right place. Bring your car to our Ikeja store and our team fits the set you buy from us, so you drive away with a neat finish instead of loose fabric.",
    benefits: [
      "A tidy, firm fit that follows the shape of your seats",
      "Headrest, seatbelt and lever openings checked as the cover goes on",
      "You can inspect the set in person before fitting starts",
      "Protects original seats from sun, dust and daily wear",
    ],
    vehicles: "We fit covers made for specific models as well as universal-fit sets. Each product page lists the models and years it is sold for. Seat layouts differ between trims—rear headrests, armrests, split rear seats and third rows—so send your car’s make, model, year and a photo of the seats before booking, and we will confirm which sets suit it.",
    options: [
      { label: "All car seat covers", to: "/seat-covers", note: "Custom and universal sets with current prices" },
      { label: "Leather seat covers", to: "/collections/leather-car-seat-covers", note: "Leather-style sets for cars and SUVs" },
    ],
    preparation: [
      "Choose your set online or at the store and confirm it suits your model and year",
      "Empty the seats, seat pockets and boot area around the rear seats",
      "Tell us about any seat damage, heated seats or side airbags before we start",
      "Book a time on WhatsApp so a fitter is ready when you arrive",
    ],
    process: [
      "We check the set against your seats and confirm the layout with you",
      "Headrests are removed where your car allows it",
      "Each cover is positioned, then straps and hooks are secured under the seat",
      "Openings for headrests, seatbelts, levers and child-seat points are checked",
      "We walk you round the finished seats so you can inspect the fit",
    ],
    aftercare: [
      "Some covers settle in the first days—tell us if a strap loosens",
      "Wipe leather-style covers with a damp cloth; avoid harsh solvents",
      "Keep sharp objects off the seats and park in shade where possible",
      "Ask us before removing covers yourself so straps are not damaged",
    ],
    cost: "Fitting at our Ikeja store is ₦5,000 on top of the seat-cover price, as listed on each seat-cover product page.",
    duration: "Fitting time depends on your car’s seat layout and the set chosen. We confirm the expected time when you book on WhatsApp.",
    faqs: [
      { q: "How much does seat cover installation cost in Lagos?", a: "Fitting at our Ikeja store is ₦5,000 in addition to the price of the seat covers. The seat-cover price is shown on each product page." },
      { q: "Can you fit seat covers I bought somewhere else?", a: "Our listed fitting fee applies to seat covers bought from us. Send a WhatsApp message with photos of the covers and your car, and we will tell you whether we can help." },
      { q: "Will the covers fit my car?", a: "Each product page shows the models and years it is sold for. Seat layouts vary by trim, so send your make, model, year and a seat photo and we will confirm before you pay." },
      { q: "Do I need to book in advance?", a: "Booking on WhatsApp is best, so we can confirm stock of your set and have a fitter ready when you arrive." },
      { q: "Where is the fitting done?", a: "At Carfanzy Accessories, 98 Obafemi Awolowo Way, Allen, Ikeja, Lagos." },
    ],
    whatsapp: "Hello Carfanzy, I'd like to book seat cover installation in Ikeja.\nMy car model: ___\nYear: ___\nSeat cover I want: ___\nPreferred day: ___",
  },
  {
    slug: "floor-mat-installation",
    categories: ["Floor mats", "Seat covers & floor mats"],
    title: "Car Floor Mat Fitting in Lagos | TPE & Leather Mats, Ikeja",
    description: "Watch real Carfanzy floor-mat fittings, then bring your car to Ikeja so we can check the mat set against your floor before you drive off. Book on WhatsApp.",
    h1: "Car Floor Mat Fitting in Ikeja, Lagos",
    eyebrow: "Floor-mat fit check",
    intro: "Model-specific mats need to sit flat, clear the pedals and line up with your car’s floor shape. When you collect TPE or leather floor mats at our Ikeja store, our team can place them in your car and check the fit with you before you leave.",
    benefits: [
      "Mats checked against your real floor layout, not just the listing",
      "Driver’s mat positioned so it stays clear of the pedals",
      "Any fit question is spotted at the store, not after you get home",
      "Easy-to-clean protection for your original carpet",
    ],
    vehicles: "Our TPE and leather floor mats are listed for named models and years—see each product page. Floor shapes change between generations and trims, so confirm your exact make, model and year with us before ordering.",
    options: [
      { label: "All car floor mats", to: "/car-floor-mats", note: "TPE and leather sets with current prices" },
      { label: "TPE floor mats", to: "/collections/tpe-floor-mats", note: "Single- and double-layer TPE sets" },
      { label: "Leather floor mats", to: "/leather-floor-mats", note: "Double-layer leather sets" },
    ],
    preparation: [
      "Confirm your make, model and year so we prepare the right set",
      "Remove your old mats and any loose items from the footwells",
      "Book a time on WhatsApp so the set is ready when you arrive",
    ],
    process: [
      "We match the set to your car and check the pieces with you",
      "Old mats are removed and the footwells are cleared",
      "Each mat is placed and lined up with the floor shape",
      "The driver’s mat is checked for pedal clearance",
      "You inspect the fit before you drive off",
    ],
    aftercare: [
      "Check the driver’s mat stays in place before driving",
      "Never stack new mats on top of old ones",
      "Lift TPE mats out to rinse; wipe leather mats with a damp cloth",
      "Let mats dry fully before putting them back",
    ],
    cost: "We don’t list a separate fitting fee for floor mats. Ask on WhatsApp and we will confirm any charge before your visit.",
    duration: "We confirm timing when you book; the visit depends on your car and the set chosen.",
    faqs: [
      { q: "Is there a fee to fit floor mats?", a: "No separate floor-mat fitting fee is listed on our site. Ask on WhatsApp and we will confirm before you come." },
      { q: "Which mats fit my car?", a: "Each TPE and leather mat page lists the models and years it is sold for. Send your make, model and year and we will confirm the right set." },
      { q: "Can I inspect the mats before paying?", a: "Yes. You can reserve online, then inspect and pay at our Ikeja store." },
      { q: "What is the difference between TPE and leather mats?", a: "TPE mats are rubber-like and rinse clean easily. Leather mats have a stitched leather-style finish. Compare current prices on the floor-mat pages." },
    ],
    whatsapp: "Hello Carfanzy, I'd like to book floor mat fitting in Ikeja.\nMy car model: ___\nYear: ___\nTPE or leather: ___\nPreferred day: ___",
  },
];

export const serviceBySlug = (slug: string) => INSTALLATION_SERVICES.find(s => s.slug === slug)!;
export const matchesService = (service: InstallationService, category: string | null | undefined) => !!category && service.categories.includes(category);
