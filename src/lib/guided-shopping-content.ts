/** Server-rendered public copy for /new-car and /budget; personalised AI picks stay behind sign-in. */
export type GuideKind = "new-car" | "budget";

export const GUIDE_CONTENT: Record<GuideKind, { h1: string; intro: string[]; picksTitle: string; faqs: { q: string; a: string }[] }> = {
  "new-car": {
    h1: "New Car Accessories Starter Pack",
    intro: [
      "Just bought a car in Nigeria? Congratulations. The first week is the best time to protect it, because new seats, carpets and paint are easiest to keep clean from day one. Start with the items the FRSC expects you to carry: a fire extinguisher and a C-caution warning triangle. Then add breakdown cover such as a jump starter, jack or emergency kit for Lagos traffic and long trips.",
      "Next, protect the interior. Floor mats catch mud and water in the rainy season, and seat covers save the original upholstery from sweat, sun and spills. Finish with comfort and tech, like a phone holder, charger or dash cam, only once the essentials are in place.",
      "The products below are popular starter items from our live catalogue, with current Naira prices. You can inspect them and pay at our Ikeja store, or get delivery. Sign in to build a starter pack matched to your exact car.",
    ],
    picksTitle: "Popular starter items",
    faqs: [
      { q: "What should I buy first after buying a car in Nigeria?", a: "Start with safety essentials — a fire extinguisher, a warning triangle and a jump starter or emergency kit — then protect the interior with floor mats and seat covers." },
      { q: "Which accessories does the FRSC check?", a: "Officers commonly check for a fire extinguisher and a C-caution warning triangle. Keep both in the car and make sure the extinguisher is in usable condition." },
      { q: "Do these items fit my exact car?", a: "Safety and cleaning items are universal. Floor mats and seat covers depend on your model and year, so check the listed fitment or sign in for picks matched to your car." },
      { q: "Can I inspect items before paying?", a: "Yes. Reserve online and inspect, then pay at our store at 98 Awolowo Way, Ikeja, or choose delivery in Lagos and nationwide." },
    ],
  },
  budget: {
    h1: "Shop Car Accessories Within Your Budget",
    intro: [
      "Not every driver wants to spend the same amount, so start from your budget instead of a long product list. With about ₦20,000 to ₦50,000 you can usually cover the basics: a warning triangle, an air freshener, a phone holder or a fire extinguisher. Higher budgets leave room for floor mats, seat covers, a jump starter or an Android screen.",
      "A good rule is to buy safety first, then protection, then comfort. Safety items help on the road and at checkpoints. Mats and seat covers protect resale value. Comfort and tech upgrades make daily driving easier.",
      "Below are popular items under ₦50,000 from our live catalogue, with current Naira prices. Sign in to have our assistant build a bundle for your car that stays within the exact amount you choose.",
    ],
    picksTitle: "Popular picks under ₦50,000",
    faqs: [
      { q: "How much should I budget for basic car accessories in Nigeria?", a: "Basic safety and convenience items can fit in a small budget. Check the current prices below; floor mats and seat covers need a larger budget depending on the material." },
      { q: "Will a bundle ever go over my budget?", a: "No. Personalised bundles only add items whose combined current price stays at or under the amount you choose, and they show your remaining budget." },
      { q: "What should I prioritise on a tight budget?", a: "Safety first — a warning triangle and fire extinguisher — then protection such as floor mats, then comfort and tech upgrades." },
      { q: "Do prices include installation?", a: "Product prices do not include fitting unless stated. Installation is booked separately where available, and the price is confirmed before work starts." },
    ],
  },
};
