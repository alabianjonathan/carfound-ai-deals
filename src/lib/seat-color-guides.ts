/** Short colour buying guides for Nigerian weather; general care advice only, no product claims. */
export type ColorGuide = { heat: string; cleaning: string; suits: string; installKeyword?: string };

const DARK_HEAT = "Dark leather absorbs more sun, so it can feel hot after the car has been parked outside in Lagos. Use a windscreen sunshade and park in the shade where you can.";
const LIGHT_HEAT = "Lighter shades stay cooler to the touch in strong Nigerian sun than all-black covers, which helps if your car is often parked outdoors.";
const MIXED_HEAT = "A black base with lighter panels sits between all-black and light covers for heat. The lighter areas warm up less in direct sun.";

export const SEAT_COLOR_GUIDES: Record<string, ColorGuide> = {
  "pure-black": { heat: DARK_HEAT, cleaning: "Black hides stains and dust well. It is the easiest colour to keep looking clean day to day. Wipe with a damp cloth and a leather-safe cleaner.", suits: "Suits almost any interior, especially black or dark grey dashboards and trim." },
  "black-and-grey": { heat: MIXED_HEAT, cleaning: "Grey panels show dust less than cream but more than black. Wipe them regularly so dirt does not settle into the texture.", suits: "Works well with grey or black interiors and silver trim." },
  "black-and-cream": { heat: MIXED_HEAT, cleaning: "Cream panels show dirt, denim dye and sweat marks sooner. Clean them often with a leather-safe cleaner and avoid dark wet clothing on the seats.", suits: "Suits beige or cream interiors and brightens darker cabins." },
  "beige-leather": { heat: LIGHT_HEAT, cleaning: "Beige needs regular cleaning to stay bright. Wipe spills straight away and clean with a leather-safe product every week or two.", suits: "A good match for beige, tan or cream interiors, and popular for a premium look." },
  "black-and-brown": { heat: MIXED_HEAT, cleaning: "Brown and coffee tones hide everyday dust well. Clean with a leather-safe product to keep the colour even.", suits: "Suits wood-trim interiors and tan or brown dashboards." },
  "black-and-red": { heat: DARK_HEAT, cleaning: "Red accents can fade with constant sun exposure, so a sunshade helps. Clean with a leather-safe product and avoid harsh chemicals.", suits: "Suits black interiors and sporty styling; red stitching or trim pairs well.", installKeyword: "red" },
  "black-and-white": { heat: MIXED_HEAT, cleaning: "White panels show marks quickly. Clean often and treat stains early before they set.", suits: "Suits black interiors for a high-contrast look." },
  "blue-and-black": { heat: DARK_HEAT, cleaning: "Blue panels hide light dust but can show sun fading over time. Use a sunshade and a leather-safe cleaner.", suits: "Suits black interiors and blue exterior colours.", installKeyword: "blue" },
  "pink-and-black": { heat: DARK_HEAT, cleaning: "Pink panels show dirt sooner than black. Wipe them regularly with a leather-safe cleaner.", suits: "Suits black interiors for a personalised look.", installKeyword: "pink" },
  "apricot-and-orange": { heat: MIXED_HEAT, cleaning: "Bright orange and apricot tones show dust and can fade in strong sun. Clean regularly and use a sunshade.", suits: "Suits black or dark interiors for a bold, sporty look." },
};
