import { publicClient } from "./catalog.server";

export interface TyreSize {
  id: string;
  size: string;
  slug: string;
  width: number;
  aspect: number;
  rim: number;
}

export type TyreTier = "premium" | "mid" | "budget" | "tokunbo";

export interface TyreBrand {
  id: string;
  name: string;
  slug: string;
  tier: TyreTier;
  origin: string | null;
  blurb: string | null;
  color: string | null;
  logo: string | null;
  about: string | null;
  founded: string | null;
  strengths: string[];
}

export interface TyreListing {
  id: string;
  slug: string;
  brandSlug: string;
  brandName: string;
  tier: TyreTier;
  sizeSlug: string;
  size: string;
  width: number;
  aspect: number;
  rim: number;
  condition: string;
  priceFrom: number;
  priceTo: number | null;
  origin: string | null;
  warranty: string | null;
  image: string | null;
  description: string | null;
  features: string[];
}

export interface TyreFitment {
  makeSlug: string;
  makeName: string;
  modelSlug: string;
  modelName: string;
  yearStart: number;
  yearEnd: number;
  sizeSlug: string;
  size: string;
  isDefault: boolean;
  sortOrder: number;
}

export interface TyreSnapshot {
  sizes: TyreSize[];
  brands: TyreBrand[];
  listings: TyreListing[];
  fitments: TyreFitment[];
  loadedAt: number;
}

let snapshot: TyreSnapshot | null = null;
let inflight: Promise<TyreSnapshot> | null = null;
const TTL_MS = 300_000;

async function load(): Promise<TyreSnapshot> {
  const db = publicClient();
  const [sizesRes, brandsRes, tyresRes, fitRes] = await Promise.all([
    db.from("tyre_sizes").select("id,size,slug,width,aspect,rim,sort_order").order("rim").order("width"),
    db.from("tyre_brands").select("id,name,slug,tier,origin,blurb,color,logo,about,founded,strengths,sort_order").eq("is_active", true).order("sort_order"),
    db.from("tyres").select("id,slug,brand_id,size_id,condition,price_from,price_to,origin,warranty,image,description,features").eq("is_active", true),
    db.from("tyre_fitments").select("make_slug,make_name,model_slug,model_name,year_start,year_end,size_id,is_default,sort_order").order("sort_order"),
  ]);

  const sizes: TyreSize[] = (sizesRes.data ?? []).map((s) => ({ id: s.id, size: s.size, slug: s.slug, width: s.width, aspect: s.aspect, rim: s.rim }));
  const brands: TyreBrand[] = (brandsRes.data ?? []).map((b) => ({
    id: b.id,
    name: b.name,
    slug: b.slug,
    tier: b.tier as TyreTier,
    origin: b.origin,
    blurb: b.blurb,
    color: b.color ?? null,
    logo: b.logo ?? null,
    about: b.about ?? null,
    founded: b.founded ?? null,
    strengths: b.strengths ?? [],
  }));
  const sizeById = new Map(sizes.map((s) => [s.id, s]));
  const brandById = new Map(brands.map((b) => [b.id, b]));

  const listings: TyreListing[] = [];
  for (const t of tyresRes.data ?? []) {
    const s = sizeById.get(t.size_id);
    const b = brandById.get(t.brand_id);
    if (!s || !b) continue;
    listings.push({
      id: t.id,
      slug: t.slug ?? `${b.slug}-${s.slug}`,
      brandSlug: b.slug,
      brandName: b.name,
      tier: b.tier,
      sizeSlug: s.slug,
      size: s.size,
      width: s.width,
      aspect: s.aspect,
      rim: s.rim,
      condition: t.condition,
      priceFrom: Number(t.price_from),
      priceTo: t.price_to == null ? null : Number(t.price_to),
      origin: t.origin,
      warranty: t.warranty,
      image: t.image ?? null,
      description: t.description ?? null,
      features: t.features ?? [],
    });
  }

  const fitments: TyreFitment[] = [];
  for (const f of fitRes.data ?? []) {
    const s = sizeById.get(f.size_id);
    if (!s) continue;
    fitments.push({
      makeSlug: f.make_slug,
      makeName: f.make_name,
      modelSlug: f.model_slug,
      modelName: f.model_name,
      yearStart: f.year_start,
      yearEnd: f.year_end,
      sizeSlug: s.slug,
      size: s.size,
      isDefault: f.is_default,
      sortOrder: f.sort_order,
    });
  }

  return { sizes, brands, listings, fitments, loadedAt: Date.now() };
}

export async function getTyres(): Promise<TyreSnapshot> {
  if (snapshot && Date.now() - snapshot.loadedAt < TTL_MS) return snapshot;
  if (!inflight) {
    inflight = load()
      .then((s) => {
        snapshot = s;
        return s;
      })
      .finally(() => {
        inflight = null;
      });
  }
  return inflight;
}
