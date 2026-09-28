import type { Product, VehicleMake, VehicleModel } from "./types";
import { queryTermGroups } from "./search-synonyms";

/**
 * Forgiving product search: synonyms, spacing ("arm rest" = "armrest"), plurals, small typos,
 * and car names ("camry seat cover"). Ranks by relevance; if nothing matches every word it
 * falls back to the products matching the most words, so shoppers rarely see an empty page.
 */
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const compact = (s: string) => s.replace(/ /g, "");
const stem = (w: string) => (w.length > 3 ? w.replace(/(es|s)$/, "") : w);

function editDistanceWithin(a: string, b: string, max: number): boolean {
  if (Math.abs(a.length - b.length) > max) return false;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    let rowMin = i;
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j]! + 1, cur[j - 1]! + 1, prev[j - 1]! + (a[i - 1] === b[j - 1] ? 0 : 1));
      rowMin = Math.min(rowMin, cur[j]!);
    }
    if (rowMin > max) return false;
    prev = cur;
  }
  return prev[b.length]! <= max;
}

interface Doc { text: string; flat: string; tokens: string[] }
const doc = (s: string): Doc => {
  const text = norm(s);
  return { text, flat: compact(text), tokens: text.split(" ").map(stem) };
};

function altMatches(alt: string, d: Doc): boolean {
  const a = norm(alt);
  if (!a) return false;
  if (d.text.includes(a) || d.flat.includes(compact(a))) return true;
  const words = a.split(" ").map(stem);
  return words.every((w) =>
    d.tokens.some((t) => t === w || (w.length >= 4 && t.startsWith(w)) || (w.length >= 4 && editDistanceWithin(w, t, w.length >= 7 ? 2 : 1))),
  );
}

export function smartSearch<P extends Product>(products: P[], query: string, makes: VehicleMake[], models: VehicleModel[]): P[] {
  const q = norm(query);
  if (!q) return products;
  const qFlat = compact(q);

  // Car names in the query narrow results to products that fit that car (or universal ones).
  const make = makes.find((m) => new RegExp(`\\b${norm(m.name)}\\b`).test(q) || q.split(" ").includes(m.slug));
  const model = models
    .filter((m) => (!make || m.make_id === make.id) && norm(m.name).length >= 2)
    .sort((a, b) => b.name.length - a.name.length)
    .find((m) => new RegExp(`\\b${norm(m.name)}\\b`).test(q) || qFlat.includes(compact(norm(m.name))) && norm(m.name).length >= 4);
  const ignore = new Set<string>();
  if (make) norm(make.name).split(" ").forEach((w) => ignore.add(w));
  if (model) norm(model.name).split(" ").forEach((w) => ignore.add(w));
  const vehicleMakeId = model?.make_id ?? make?.id ?? null;

  let groups = queryTermGroups(q, ignore);
  // Joined words like "armrest"/"seatcover" typed with or without spaces are handled by altMatches.
  if (!groups.length && !vehicleMakeId) groups = [[q]];

  const scored = products
    .filter((p) => {
      if (!vehicleMakeId) return true;
      if (p.fitment_type === "universal") return true;
      if (p.compatibility.some((c) => c.make_id === vehicleMakeId && (!model || c.model_id == null || c.model_id === model.id))) return true;
      // Products without fitment rows still match when the car is named in their title.
      const title = norm(p.name);
      const carName = model ? norm(model.name) : make ? norm(make.name) : "";
      return !!carName && (new RegExp(`\\b${carName}\\b`).test(title) || compact(title).includes(compact(carName)));
    })
    .map((p) => {
      const name = doc(`${p.name} ${p.brand ?? ""}`);
      const rest = doc(`${p.category_name ?? ""} ${p.category_slug ?? ""} ${p.tags.map((t) => t.slug).join(" ")} ${p.description ?? ""}`);
      let hits = 0;
      let score = 0;
      for (const g of groups) {
        if (g.some((a) => altMatches(a, name))) { hits++; score += 10; }
        else if (g.some((a) => altMatches(a, rest))) { hits++; score += 3; }
      }
      if (name.text.includes(q)) score += 20;
      if (vehicleMakeId && p.fitment_type !== "universal") score += 5;
      return { p, hits, score };
    });

  const need = groups.length;
  let pool = scored.filter((s) => s.hits === need);
  if (!pool.length && need > 1) {
    const best = Math.max(0, ...scored.map((s) => s.hits));
    pool = best > 0 ? scored.filter((s) => s.hits === best) : [];
  }
  return pool.sort((a, b) => b.score - a.score).map((s) => s.p);
}
