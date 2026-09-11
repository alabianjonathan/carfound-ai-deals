/**
 * Colour-led seat cover landing pages (/seat-covers-by-colors/{colour}).
 * Client-safe metadata + a pure matcher over product names.
 */
export interface SeatColorMeta {
  slug: string;
  label: string;
  title: string;
  seoTitle: string;
  description: string;
  intro: string;
  /** Swatch colours (CSS values) shown on the hub tiles. */
  swatch: string[];
  /** Any of these words in the product name puts it in this group. */
  keywords: string[];
}

/** Accent words that mean a cover is NOT a pure single-colour black set. */
const ACCENTS = ["grey", "gray", "ash", "cream", "beige", "brown", "coffee", "red", "white", "blue", "pink", "apricot", "orange", "tan", "british"];

export const SEAT_COLORS: SeatColorMeta[] = [
  {
    slug: "pure-black",
    label: "Pure Black",
    title: "Pure Black Car Seat Covers in Nigeria",
    seoTitle: "Pure Black Car Seat Covers in Nigeria — Prices in Naira",
    description: "All-black leather car seat covers in Nigeria — Crown, Nappa, Hongtu 9D and 12D full-coverage sets with real Naira prices and universal five-seater fit.",
    intro: "All-black is the safest, cleanest choice for any interior — it hides everyday dirt, matches every dashboard colour and never looks dated. These are full-coverage sets: two front seats and the three-seat rear bench.",
    swatch: ["#111111"],
    keywords: [],
  },
  {
    slug: "black-and-grey",
    label: "Black & Ash/Grey",
    title: "Black and Ash/Grey Car Seat Covers in Nigeria",
    seoTitle: "Black & Grey (Ash) Car Seat Covers in Nigeria — Real Prices",
    description: "Black and ash/grey leather car seat covers in Nigeria. Two-tone grey interiors that stay clean-looking, with confirmed Naira prices and full-coverage fit.",
    intro: "Grey and ash two-tone sets sit between all-black and cream: brighter than black, far easier to keep clean than cream. A good match for grey and black factory interiors.",
    swatch: ["#111111", "#9a9a9a"],
    keywords: ["grey", "gray", "ash"],
  },
  {
    slug: "black-and-cream",
    label: "Black & Cream",
    title: "Black and Cream Car Seat Covers in Nigeria",
    seoTitle: "Cream & Black Car Seat Covers in Nigeria — Prices in Naira",
    description: "Cream and black leather car seat covers in Nigeria. Bright, executive-looking interiors in full-coverage five-seater and 7-seater sets with real prices.",
    intro: "Cream faces with black backs and sides give the executive look without the upkeep of an all-cream interior — the parts that get dirty fastest stay dark.",
    swatch: ["#efe3cf", "#111111"],
    keywords: ["cream"],
  },
  {
    slug: "beige-leather",
    label: "Beige Leather",
    title: "Beige Leather Car Seat Covers in Nigeria",
    seoTitle: "Beige Leather Car Seat Covers in Nigeria — Real Naira Prices",
    description: "Beige leather car seat covers in Nigeria, including beige and black Nappa and Hongtu 12D full-coverage sets. Real prices, universal five-seater fit.",
    intro: "Beige warms up a dark cabin and is the closest match to factory tan and camel interiors. Most sets pair beige faces with black bolsters so wear points stay dark.",
    swatch: ["#d9c3a0", "#111111"],
    keywords: ["beige"],
  },
  {
    slug: "black-and-brown",
    label: "Black & Brown/Coffee",
    title: "Brown and Black Car Seat Covers in Nigeria",
    seoTitle: "Brown & Coffee Car Seat Covers in Nigeria — Prices in Naira",
    description: "Brown, coffee and black leather car seat covers in Nigeria. Warm two-tone interiors in full-coverage sets with confirmed Naira prices.",
    intro: "Brown and coffee sets look richest in cars with wood or dark-tan trim. Warmer than grey, and far more forgiving than cream on daily-use seats.",
    swatch: ["#5b3a24", "#111111"],
    keywords: ["brown", "coffee"],
  },
  {
    slug: "black-and-red",
    label: "Black & Red",
    title: "Red and Black Car Seat Covers in Nigeria",
    seoTitle: "Red & Black Car Seat Covers in Nigeria — Real Prices",
    description: "Red and black leather car seat covers in Nigeria, from subtle red stitch lines to full red-and-black sport sets. Real Naira prices and full coverage.",
    intro: "Red-and-black is the sport look — some sets are mostly black with a red line, others are properly two-tone. Both are full-coverage sets.",
    swatch: ["#b3151d", "#111111"],
    keywords: ["red"],
  },
  {
    slug: "black-and-white",
    label: "Black & White",
    title: "White and Black Car Seat Covers in Nigeria",
    seoTitle: "White & Black Car Seat Covers in Nigeria — Prices in Naira",
    description: "White and black leather car seat covers in Nigeria. Sharp, high-contrast interiors in full-coverage sets with real Naira prices.",
    intro: "High-contrast white-on-black sets make an interior look brand new. Best for cars that are cleaned often, or as the accent on a mostly black set.",
    swatch: ["#f4f4f4", "#111111"],
    keywords: ["white"],
  },
  {
    slug: "blue-and-black",
    label: "Blue & Black",
    title: "Blue and Black Car Seat Covers in Nigeria",
    seoTitle: "Blue & Black Car Seat Covers in Nigeria — Real Prices",
    description: "Blue and black leather car seat covers in Nigeria. Cool-toned two-tone interiors in full-coverage sets with confirmed Naira prices.",
    intro: "Blue accents suit blue, silver and white cars especially well, and stay far less common than red on Nigerian roads.",
    swatch: ["#1e3a8a", "#111111"],
    keywords: ["blue"],
  },
  {
    slug: "pink-and-black",
    label: "Pink & Black",
    title: "Pink and Black Car Seat Covers in Nigeria",
    seoTitle: "Pink & Black Car Seat Covers in Nigeria — Prices in Naira",
    description: "Pink and black leather car seat covers in Nigeria, including smiley-face designs. Full-coverage sets with real Naira prices.",
    intro: "The most personal pick in the range — pink accents on a black base, including the smiley-face quilted designs.",
    swatch: ["#e8a0bf", "#111111"],
    keywords: ["pink"],
  },
  {
    slug: "apricot-and-orange",
    label: "Apricot & Orange",
    title: "Apricot and Orange Car Seat Covers in Nigeria",
    seoTitle: "Apricot & Orange Car Seat Covers in Nigeria — Real Prices",
    description: "Apricot and orange leather car seat covers in Nigeria, including lambskin and Hongtu 12D sets. Real Naira prices, full-coverage fit.",
    intro: "Warm apricot and orange tones for owners who want something nobody else in the car park has. Full-coverage sets, real catalogue prices.",
    swatch: ["#e07b39", "#111111"],
    keywords: ["apricot", "orange"],
  },
];

export function findSeatColor(slug: string) {
  return SEAT_COLORS.find((c) => c.slug === slug) ?? null;
}

/** True when a seat-cover product name belongs to the given colour group. */
export function matchesSeatColor(name: string, meta: SeatColorMeta): boolean {
  const n = name.toLowerCase();
  if (meta.slug === "pure-black") return n.includes("black") && !ACCENTS.some((a) => n.includes(a));
  return meta.keywords.some((k) => n.includes(k));
}
