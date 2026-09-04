/**
 * Search vocabulary: the everyday words Nigerian shoppers type, mapped to the words that
 * actually appear in product titles.
 *
 * A query is turned into a list of "term groups". A product matches a group when its name
 * contains ANY alternative in that group, and matches the query when it satisfies every group.
 * So "steering cover" becomes one group ["steering wheel cover", "steering cover", "steering"]
 * and matches both "3pcs Wool Fur Soft Furry Steering Covers" and "5D Steering Wheel Cover".
 */

export const SEARCH_STOP_WORDS = new Set([
  "i", "me", "my", "a", "an", "the", "for", "to", "of", "in", "on", "and", "or", "with", "want", "need", "looking", "buy",
  "get", "show", "find", "please", "pls", "abeg", "some", "any", "good", "best", "nice", "quality", "cheap", "car", "cars",
  "accessory", "accessories", "under", "below", "budget", "naira", "ngn", "k", "set", "new", "black", "white", "red", "grey",
  "gray", "brown", "beige", "cream", "blue", "pink", "green", "orange", "yellow", "purple", "gold", "silver",
]);

/**
 * Multi-word phrases recognised before single words. The matched phrase is removed from the
 * query and replaced by one group of alternatives.
 */
export const PHRASE_SYNONYMS: [RegExp, string[]][] = [
  // Steering
  [/\bsteering(?:\s*wheel)?\s*(?:cover|covers|wrap|wraps|sock|socks)\b/, ["steering wheel cover", "steering cover", "steering wrap"]],
  [/\bsteering\s*wheel\s*lock\b/, ["steering wheel lock"]],
  [/\bsteering\s*wheel\b/, ["steering wheel", "steering"]],
  // Seats & interior
  [/\b(?:seat|chair|car\s*seat)\s*(?:cover|covers|leather)\b/, ["seat cover", "seat covers", "leather seat"]],
  [/\b(?:arm\s*rest|armrest|elbow\s*rest)\b/, ["armrest", "arm rest", "console box"]],
  [/\b(?:head\s*rest|headrest|neck\s*pillow|neck\s*rest)\b/, ["headrest", "head rest", "neck pillow"]],
  [/\b(?:tissue\s*box|tissue\s*holder)\b/, ["tissue"]],
  [/\b(?:seat\s*belt\s*cover|belt\s*pad|seatbelt\s*cover)\b/, ["seat belt cover", "seat belt pad", "belt cover"]],
  [/\b(?:boot|trunk)\s*(?:mat|liner|organizer|organiser)\b/, ["trunk", "boot"]],
  // Mats
  [/\b(?:foot|floor|car|rubber|tpe|leather)\s*mats?\b/, ["mat", "mats"]],
  // Lighting
  [/\b(?:head\s*lamp|headlamp|head\s*light|headlight|head\s*bulb)s?\b/, ["headlight", "head lamp", "led"]],
  [/\b(?:interior|ambient|atmosphere)\s*(?:light|lights|lighting)\b/, ["ambient light", "interior light", "led"]],
  [/\b(?:fog\s*light|fog\s*lamp)s?\b/, ["fog", "headlight"]],
  // Tech
  [/\b(?:head\s*unit|car\s*stereo|stereo|car\s*radio|dvd\s*player|infotainment|android\s*screen)\b/, ["android", "head unit", "stereo"]],
  [/\b(?:dash\s*cam|dashcam|dash\s*camera|driving\s*recorder|car\s*dvr|dvr)\b/, ["dash", "dvr", "camera"]],
  [/\b(?:reverse|reversing|back\s*up|backup|rear)\s*camera\b/, ["reverse camera", "rear camera", "camera"]],
  [/\b(?:phone\s*(?:holder|mount|stand|clip)|car\s*mount)\b/, ["phone holder", "phone mount", "holder"]],
  [/\b(?:car\s*charger|fast\s*charger|usb\s*charger|charger)\b/, ["charger", "charging"]],
  [/\b(?:tyre|tire)\s*(?:inflator|pump|compressor)\b/, ["inflator", "pump", "compressor"]],
  // Safety
  [/\b(?:fire\s*extinguisher|extinguisher)\b/, ["extinguisher"]],
  [/\b(?:c\s*caution|caution\s*(?:sign|triangle)|warning\s*triangle|reflective\s*triangle)\b/, ["caution", "triangle"]],
  [/\b(?:jumper\s*cable|jump\s*(?:starter|lead|cable)|booster\s*cable|battery\s*charger)s?\b/, ["jump", "jumper", "booster"]],
  [/\b(?:first\s*aid(?:\s*(?:kit|box))?)\b/, ["first aid"]],
  [/\b(?:emergency\s*(?:kit|box)|frsc\s*kit|safety\s*kit)\b/, ["emergency kit", "emergency"]],
  [/\b(?:hydraulic\s*jack|bottle\s*jack|car\s*jack|jack)\b/, ["jack"]],
  [/\b(?:wheel\s*spanner|lug\s*wrench|tyre\s*spanner)\b/, ["spanner", "wrench"]],
  // Care & cleaning
  [/\b(?:air\s*freshener|car\s*perfume|perfume|fragrance|scent|freshener)\b/, ["air freshener", "perfume", "ikeda"]],
  [/\b(?:vacuum\s*cleaner|car\s*vacuum|hoover)\b/, ["vacuum"]],
  [/\b(?:wiper\s*blade|windscreen\s*wiper|wiper)s?\b/, ["wiper"]],
  [/\b(?:sun\s*shade|sunshade|window\s*shade|window\s*curtain|car\s*curtain)s?\b/, ["sun shade", "curtain", "shade"]],
  [/\b(?:key\s*(?:fob|holder)?\s*cover|key\s*case|key\s*fob)\b/, ["key cover", "key fob", "key"]],
  [/\b(?:body\s*cover|car\s*cover|rain\s*cover)\b/, ["body cover", "car cover"]],
];

/** Single everyday words → the alternatives used in product titles. */
export const WORD_SYNONYMS: Record<string, string[]> = {
  bulb: ["headlight", "led", "bulb"],
  bulbs: ["headlight", "led", "bulb"],
  lamp: ["headlight", "lamp", "led"],
  lamps: ["headlight", "lamp", "led"],
  light: ["led", "light"],
  lights: ["led", "light"],
  steering: ["steering"],
  wrap: ["cover", "wrap"],
  cover: ["cover"],
  covers: ["cover"],
  mat: ["mat"],
  mats: ["mat"],
  footmat: ["mat"],
  footmats: ["mat"],
  carpet: ["mat", "carpet"],
  perfume: ["air freshener", "perfume", "ikeda"],
  freshener: ["air freshener", "freshener"],
  scent: ["air freshener", "perfume"],
  speaker: ["speaker", "audio"],
  stereo: ["android", "stereo"],
  radio: ["android", "radio"],
  screen: ["android", "screen"],
  camera: ["camera"],
  dashcam: ["dash", "dvr", "camera"],
  charger: ["charger", "charging"],
  cable: ["cable"],
  organizer: ["organizer", "organiser"],
  organiser: ["organizer", "organiser"],
  hoover: ["vacuum"],
  polish: ["polish", "wax"],
  wax: ["wax", "polish"],
  shampoo: ["shampoo", "wash"],
  towel: ["towel", "microfibre", "microfiber"],
  tint: ["tint"],
  spanner: ["spanner", "wrench"],
  triangle: ["caution", "triangle"],
  extinguisher: ["extinguisher"],
  armrest: ["armrest", "arm rest", "console box"],
  headrest: ["headrest", "head rest"],
  pillow: ["pillow"],
  boot: ["trunk", "boot"],
  trunk: ["trunk", "boot"],
};

/**
 * Turn a shopper's words into term groups.
 * `ignore` holds words that must not be treated as product words (e.g. vehicle names).
 */
export function queryTermGroups(prompt: string, ignore: Set<string> = new Set()): string[][] {
  let text = prompt.toLowerCase().replace(/[₦,]/g, " ").replace(/\b\d+\s?k?\b/g, " ");
  const groups: string[][] = [];

  for (const [re, alternatives] of PHRASE_SYNONYMS) {
    const m = text.match(re);
    if (!m) continue;
    // Skip a phrase whose words are all vehicle names (e.g. a model literally called "Jack").
    const phraseWords = m[0].split(/[^a-z0-9]+/).filter(Boolean);
    if (phraseWords.length && phraseWords.every((w) => ignore.has(w))) continue;
    text = text.replace(re, " ");
    groups.push(alternatives);
  }

  for (const w of text.split(/[^a-z0-9]+/)) {
    if (w.length <= 2 || SEARCH_STOP_WORDS.has(w) || ignore.has(w)) continue;
    groups.push(WORD_SYNONYMS[w] ?? [w]);
  }
  return groups;
}
