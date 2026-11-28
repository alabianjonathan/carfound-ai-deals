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

/** Product title: "[short name] — ₦price", no brand suffix, ≤ 60 characters. */
export function shortProductName(name: string): string {
  return name
    .replace(/\s*[([{][^)\]}]*[)\]}]/g, "")
    .replace(/\b(premium|high quality|universal fit)\b/gi, "")
    .split(/\s+[-–—|]\s+/)[0]!
    .replace(/\s+/g, " ")
    .trim();
}

export function productTitle(name: string, seoShortName: string | null | undefined, priceLabel: string): string {
  const suffix = ` — ${priceLabel}`;
  const base = seoShortName?.trim() || shortProductName(name) || name;
  return `${cutAtWord(base, TITLE_MAX - suffix.length)}${suffix}`;
}
