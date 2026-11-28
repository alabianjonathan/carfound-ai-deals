/** Search snippet limits: titles ≤ 60 characters, descriptions ≤ 155, always cut at a word boundary. */
export const TITLE_MAX = 60;
export const DESCRIPTION_MAX = 155;

const BRAND_SUFFIX = /\s*[|—–-]\s*CarAccessories\.ng\s*$/i;

export function cutAtWord(text: string, max: number): string {
  const t = text.replace(/\s+/g, " ").trim();
  if (t.length <= max) return t;
  const slice = t.slice(0, max + 1);
  const at = slice.lastIndexOf(" ");
  return (at > max * 0.5 ? slice.slice(0, at) : t.slice(0, max)).replace(/[\s,;:|—–-]+$/, "");
}

/** Keep the keyword-first title; drop the brand suffix only when it pushes the title past the limit. */
export function fitTitle(title: string): string {
  const t = title.replace(/\s+/g, " ").trim();
  if (t.length <= TITLE_MAX) return t;
  return cutAtWord(t.replace(BRAND_SUFFIX, ""), TITLE_MAX);
}

export function fitDescription(description: string): string {
  const d = cutAtWord(description, DESCRIPTION_MAX);
  return d.length < description.trim().length && !/[.!?]$/.test(d) ? d.replace(/[.,;:]$/, "") : d;
}

export function shortProductName(name: string): string {
  return name
    .replace(/\s*[([{][^)\]}]*[)\]}]/g, "")
    .replace(/\b(premium|high quality|universal fit)\b/gi, "")
    .split(/\s+[-–—|]\s+/)[0]!
    .replace(/\s+/g, " ")
    .trim();
}

/** Split "Base - Variant" product names; the variant keeps colour, scent, size, button count or bulb type. */
export function splitProductName(name: string): { base: string; variant: string } {
  const clean = name.replace(/\s*\|\s*premium universal fit\s*$/i, "").trim();
  const m = clean.match(/^(.*?)\s+[-–—]\s+(.+)$/);
  return m ? { base: m[1]!.trim(), variant: m[2]!.trim() } : { base: clean, variant: "" };
}

/** Shorten a variant to its distinguishing words; numeric codes in brackets (e.g. 24006) are kept. */
export function shortVariant(variant: string): string {
  return variant
    .replace(/\(\s*(\d{3,})\s*\)/g, " $1")
    .replace(/\s*\([^)]*\)/g, "")
    .replace(/\b\d+\s?(ml|g)\b/gi, "")
    .replace(/\b(scent|style|smart key|steering cover|with|power)\b/gi, "")
    .replace(/\s+button$/i, "")
    .replace(/\band\b/gi, "&")
    .replace(/\s+/g, " ")
    .trim();
}

const DESCRIPTIVE = /\b(fit|premium|durable|stylish|protection|powerful|perfect|quality)\b/i;

const BASE_DROPS: RegExp[] = [
  /\bhigh quality\b/i,
  /\bfull coverage\b/i,
  /\bwith (remote cover|tissue box)\b/i,
  /\bmetallic\b/i,
  /\bleather (?=(car )?seat cover)/i,
  /\/jeep\b/i,
  /\bcar (?=seat cover|air freshener)/i,
  /\bluxury\b/i,
  /\buniversal\b/i,
  /\b(dashboard|headlight)\b/i,
];

function trimDangling(text: string): string {
  return text.replace(/(\s+(and|with|for|in|of|&|\/|\+))+$/i, "").replace(/[\s,/&+-]+$/, "");
}

/** Product title: "[short base], [variant] — ₦price", ≤ 60 characters; the base shortens, the variant stays. */
export function productTitle(name: string, seoShortName: string | null | undefined, priceLabel: string): string {
  const suffix = ` — ${priceLabel}`;
  const { base: rawBase, variant: rawVariant } = splitProductName(name);
  const short = shortVariant(rawVariant);
  // Long trailing phrases are descriptions, not variants.
  const variant = short.length <= 34 && short.split(" ").length <= 6 && !DESCRIPTIVE.test(short) ? short : "";
  const tail = (variant ? `, ${variant}` : "") + suffix;
  let base = (seoShortName?.trim() || shortProductName(rawBase) || rawBase).replace(/\s+/g, " ");
  const budget = TITLE_MAX - tail.length;
  for (const drop of BASE_DROPS) {
    if (base.length <= budget) break;
    base = base.replace(drop, "").replace(/\s+/g, " ").trim();
  }
  if (budget < 12) return `${trimDangling(cutAtWord(`${base}${variant ? `, ${variant}` : ""}`, TITLE_MAX - suffix.length))}${suffix}`;
  return `${trimDangling(cutAtWord(base, budget))}${tail}`;
}
