/** Server-rendered buying intros and FAQs for thinner category pages. No prices or fitment claims: those come from the live catalogue. */
export type Guide = { intro: string; faqs: { q: string; a: string }[]; more?: { title: string; body: string }[] };

const STORE = "You can inspect items and pay at our store at 98 Awolowo Way, Ikeja, or order for delivery in Lagos and nationwide.";

export const CATEGORY_GUIDES: Record<string, Guide> = {
  "car-care": {
    intro: `Car care products help keep paint, glass and trim looking newer for longer in Nigerian conditions. Dust in the dry season, heavy rain and strong sun all wear down a car's finish, and regular cleaning with the right products stops grime from building up. Choose products made for car surfaces rather than household cleaners, which can strip wax or dull plastic trim. Check the label for the surfaces each product is meant for and follow its instructions. The current options and Naira prices are listed below. ${STORE}`,
    more: [
      { title: "Building a simple car care routine", body: "Start with a gentle wash using a car shampoo, rinse well and dry with a clean microfibre towel so water spots do not form in the sun. Work from the roof downwards and keep a separate cloth for wheels and tyres, which collect the most brake dust and road dirt. After washing, a wax or shine product adds a layer that makes the next wash easier. Inside, wipe the dashboard and door panels with a product made for plastic and vinyl, and treat leather seats with a leather-safe cleaner." },
      { title: "Storing products in a hot car", body: "Strong heat can thicken or separate some liquids, so keep bottles closed, upright and out of direct sun. Store sprays and polishes at home where possible and carry only what you use often. If you are unsure which product suits a surface, ask our team when you visit the store and bring a photo of the area you want to clean." },
    ],
    faqs: [
      { q: "How often should I wash and protect my car?", a: "Washing every week or two keeps dust and road grime from building up. Protect the paint more often if the car is parked outside in strong sun." },
      { q: "Can I use household detergent on my car?", a: "It is better not to. Household detergents can strip wax and dry out rubber and plastic trim. Use products labelled for car surfaces." },
      { q: "Where can I buy car care products in Lagos?", a: STORE },
    ],
  },
  "safety-accessories": {
    intro: `Safety accessories help you deal with breakdowns, checkpoints and emergencies on Nigerian roads. FRSC officers commonly check for a fire extinguisher and a C-caution warning triangle, so those come first. After that, think about what you would need if the car stopped in traffic or on a highway: lighting, a seat-belt cutter, or tools to change a tyre safely. Keep safety items where you can reach them quickly, and check expiry or pressure gauges on extinguishers regularly. Compare the options and current prices below. ${STORE}`,
    more: [
      { title: "A practical safety checklist", body: "Keep a working fire extinguisher, a C-caution triangle and a basic first aid kit in every car. Add a reflective jacket or torch if you drive at night, and jump-start cables or a tow rope for longer trips. Check the extinguisher gauge every month, replace used first aid items, and make sure the triangle is complete and folds open properly." },
      { title: "Using safety items correctly", body: "After a breakdown, move to a safe spot if you can, switch on hazard lights and place the warning triangle far enough behind the car for approaching drivers to react. Stand away from moving traffic while you wait for help. Read the instructions on your extinguisher before you need it, so you know how to release the pin and aim at the base of a fire." },
    ],
    faqs: [
      { q: "What safety items does the FRSC check?", a: "Officers commonly check for a fire extinguisher and a C-caution warning triangle. Keep both in the car and in usable condition." },
      { q: "Where should I keep a fire extinguisher in the car?", a: "Keep it secured where the driver can reach it quickly, not loose in the boot under luggage." },
      { q: "Do safety accessories fit every car?", a: "Most safety items are universal. Check each product's details for size and mounting before ordering." },
    ],
  },
  "exterior-accessories": {
    intro: `Exterior accessories protect and personalise the outside of your car. Car covers shield paint from sun, dust and bird droppings when the car is parked outdoors, while other add-ons improve visibility or convenience. In Lagos, where many cars are parked on the street or in open compounds, outside protection can make a real difference to how the paint ages. Before buying, check the size or vehicle type listed on each product, since sedans and SUVs often need different versions. The current options and Naira prices are listed below. ${STORE}`,
    faqs: [
      { q: "Do I need a different car cover for an SUV?", a: "Usually yes. Choose the cover listed for your body type, such as sedan or SUV, so it fits properly." },
      { q: "Will exterior accessories damage my paint?", a: "Fit them on a clean, dry car and follow the product instructions. Dirt trapped under a cover or mount can scratch paint." },
      { q: "Can I see exterior accessories before buying?", a: STORE },
    ],
  },
  "steering-covers": {
    intro: `A steering wheel cover improves grip and protects the original wheel from sweat, heat and wear. In Nigerian heat, a wheel left in the sun can get uncomfortably hot, and a cover can make it more pleasant to hold. Covers also hide worn or peeling leather on older cars. The main thing to check is size: most covers are made for standard wheel diameters, so measure your wheel before ordering. Pick a material and colour that suit your interior, and make sure the cover sits firmly without slipping. Compare the current options and prices below. ${STORE}`,
    faqs: [
      { q: "How do I know which steering cover size I need?", a: "Measure the outer diameter of your steering wheel and compare it with the size in the product details." },
      { q: "Is a steering cover safe to use?", a: "Choose one that fits tightly and does not slip or rotate on the wheel. A loose cover can affect grip." },
      { q: "Can I get a steering cover fitted in Ikeja?", a: "Visit our Ikeja store at 98 Awolowo Way to see the options and ask about fitting." },
    ],
  },
  "cleaning-products": {
    intro: `Cleaning products keep your car's interior and exterior fresh between full washes. Dashboard and leather cleaners remove dust and sweat marks, glass cleaners improve visibility, and microfibre cloths and sponges help you clean without scratching. In the rainy season, mud and damp mats make interior cleaning especially important to stop smells building up. Use each product only on the surfaces it is designed for, and test a small hidden area first on leather or delicate trim. Browse the current cleaning products and Naira prices below. ${STORE}`,
    faqs: [
      { q: "What do I need to clean my car interior?", a: "A dashboard or interior cleaner, a leather cleaner if you have leather seats, microfibre cloths and a way to dry wet mats." },
      { q: "Can I use one cleaner on every surface?", a: "Check the label. Some cleaners are made only for glass, leather or plastic, and using the wrong one can leave marks." },
      { q: "Where can I buy car cleaning products in Lagos?", a: STORE },
    ],
  },
  "car-organizers": {
    intro: `Car organisers keep the cabin tidy and make everyday items easier to find. Back-seat organisers hold bottles, tablets and children's items, while boot organisers stop shopping bags and tools from sliding around. A tidy car is also safer, because loose objects can roll under the pedals or fly forward when you brake. Before buying, check the size against your seat or boot space, and look at how each organiser attaches. Family cars, ride-hailing drivers and anyone who carries tools will usually get the most use from them. Compare the current options and prices below. ${STORE}`,
    faqs: [
      { q: "Will a back-seat organiser fit my car?", a: "Most hang from the front-seat headrests. Check the product dimensions and strap design against your seats." },
      { q: "Are organisers useful for Uber and Bolt drivers?", a: "Yes. They keep chargers, water and passenger items tidy and out of the way." },
      { q: "Can I see the organisers before buying?", a: STORE },
    ],
  },
  "phone-holders": {
    intro: `A phone holder keeps your phone in view for navigation and calls, so you are not looking down at your lap while driving. This matters in busy Lagos traffic, where many drivers rely on maps and ride-hailing apps all day. The main choices are where the holder mounts, such as the dashboard, windscreen or air vent, and how it grips the phone. Check that it suits your phone size and does not block your view or any airbag. Use voice navigation where possible and set your route before moving. Compare the current options and prices below. ${STORE}`,
    more: [
      { title: "Choosing the right type of mount", body: "Dashboard and windscreen mounts keep the phone higher, close to your line of sight, which suits drivers who follow maps all day. Vent mounts sit lower and are easy to move between cars, but they need sturdy vent slats and may get warm when the heater or cooling blows directly onto the phone. Check the grip width against your phone with its case on, and look for a holder you can operate with one hand." },
      { title: "Fitting and everyday use", body: "Clean the surface before attaching a suction or adhesive mount, and let adhesive set before loading a heavy phone. Position the holder so it does not cover warning lights, controls or any airbag cover. Set your destination before you move, keep the volume up for spoken directions, and pull over safely if you need to change anything on the screen." },
    ],
    faqs: [
      { q: "Where should I mount a phone holder?", a: "Mount it where it does not block your view of the road or any airbag, and where you can glance at it easily." },
      { q: "Will a phone holder fit my phone?", a: "Check the supported phone sizes in the product details, especially for larger phones or thick cases." },
      { q: "Can I buy a phone holder in Ikeja?", a: STORE },
    ],
  },
  "comfort-accessories": {
    intro: `Comfort accessories make long drives and daily Lagos traffic easier on your body. Neck and back cushions support your posture, and other add-ons reduce fatigue or make the cabin more pleasant. Drivers who spend hours on the road, including ride-hailing drivers, often notice the difference most. When choosing, think about where you feel strain after driving and pick an item that addresses it without changing your seating position too much or affecting the seat belt. The current comfort accessories and Naira prices are listed below. ${STORE}`,
    faqs: [
      { q: "Do comfort cushions affect driving position?", a: "They can. Choose one that supports you without pushing you too far forward or interfering with the seat belt." },
      { q: "Are comfort accessories universal?", a: "Most are universal. Check each product's size and how it attaches to your seat." },
      { q: "Where can I try comfort accessories?", a: STORE },
    ],
  },
};

export const VEHICLES_GUIDE: Guide = {
  intro: `Start with your car's make and model to see accessories that suit it. Each model page lists products with recorded fitment for that car, plus universal items that work across most vehicles. Vehicle-specific products such as custom floor mats, some seat covers and Android screens depend on your exact model and often the year, so always check the listed fitment and your trim before ordering. Universal items like safety kits, air fresheners and phone holders fit most cars. If your car is not listed, message us on WhatsApp with the make, model and year. ${STORE}`,
  faqs: [
    { q: "How do I find accessories for my exact car?", a: "Choose your make, then your model. The model page shows vehicle-specific products first, then universal-fit add-ons." },
    { q: "What does universal fit mean?", a: "It means the item is designed to work in most cars. You should still check sizes and mounting details for your vehicle." },
    { q: "My car is not listed. Can you still help?", a: "Yes. Send your make, model and year on WhatsApp and we will check what is available." },
  ],
};
