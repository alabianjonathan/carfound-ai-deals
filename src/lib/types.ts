export type FitmentType = "universal" | "make_specific" | "vehicle_specific";
export type StockStatus = "in_stock" | "limited" | "out_of_stock" | "preorder";
/**
 * Three shopper-facing fitment levels (plus "not_compatible", which hides the product):
 *  fits      → Confirmed Fit
 *  universal → Universal Fit
 *  unknown   → Confirm Before Ordering
 */
export type FitVerdict = "fits" | "universal" | "not_compatible" | "unknown";
/** Admin override stored on the product; null means "derive from compatibility data". */
export type FitmentStatus = "confirmed" | "universal" | "confirm_before_ordering" | "not_compatible";

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  icon: string | null;
  sort_order: number;
}

export interface VehicleMake {
  id: string;
  name: string;
  slug: string;
}

export interface VehicleModel {
  id: string;
  make_id: string;
  name: string;
  slug: string;
  body_type: string;
  seats: number;
  year_start: number;
  year_end: number;
  is_featured: boolean;
  hero_installation_id?: string | null;
}

export interface Compatibility {
  make_id: string;
  model_id: string | null;
  year_start: number | null;
  year_end: number | null;
  note: string | null;
  make_name?: string | undefined;
  model_name?: string | undefined;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  price: number;
  sale_price: number | null;
  sale_ends_at?: string | null;
  image: string | null;
  images: string[];
  category_id: string | null;
  category_name: string | null;
  category_slug: string | null;
  brand: string | null;
  sku: string | null;
  stock_status: StockStatus;
  fitment_type: FitmentType;
  fitment_status?: FitmentStatus | null;
  fitment_notes?: string | null;
  installation_available?: boolean;
  seo_short_name?: string | null;
  installation_price?: number | null;
  bundle_eligible?: boolean;
  product_priority?: number;
  pickup_today_available: boolean;
  features: string[];
  updated_at?: string;
  compatibility: Compatibility[];
  tags: { slug: string; priority: number }[];
}

export interface VehicleSelection {
  makeId: string;
  makeName: string;
  makeSlug: string;
  modelId: string;
  modelName: string;
  modelSlug: string;
  year: number | null;
}

export type UseCase =
  | "personal"
  | "family"
  | "ride-hailing"
  | "business"
  | "new-car"
  | "long-distance"
  | "luxury"
  | "safety";

export const USE_CASES: { value: UseCase; label: string; hint: string }[] = [
  { value: "personal", label: "Personal car", hint: "Everyday driving" },
  { value: "family", label: "Family car", hint: "Kids, cargo, comfort" },
  { value: "ride-hailing", label: "Uber / Bolt", hint: "Passenger comfort & durability" },
  { value: "business", label: "Business vehicle", hint: "Professional, reliable" },
  { value: "new-car", label: "New car owner", hint: "Starter essentials" },
  { value: "long-distance", label: "Long-distance travel", hint: "Roadside readiness" },
  { value: "luxury", label: "Luxury upgrade", hint: "Premium look & feel" },
  { value: "safety", label: "Safety upgrade", hint: "Protection first" },
];

export type RecommendationGroup =
  | "Must Have"
  | "Interior"
  | "Safety"
  | "Comfort"
  | "Technology"
  | "Cleaning"
  | "Style";

export interface RecommendedItem {
  product: Product;
  reason: string;
  fit: FitVerdict;
  group: RecommendationGroup;
}

export interface RecommendationResult {
  intro: string;
  items: RecommendedItem[];
  groups: { name: RecommendationGroup; items: RecommendedItem[] }[];
  total: number;
  budget: number | null;
  remaining: number | null;
  vehicle: VehicleSelection | null;
  useCase: UseCase | null;
  noMatch: boolean;
  /** "bundle" = mixed set that fits the budget together; "options" = alternatives of one requested type. */
  mode: "bundle" | "options";
  parsed?: { budget: number | null; goal: string | null } | undefined;
}

export interface ProductReview {
  car_model?: string | null;
  photo_url?: string | null;
  id: string;
  author_name: string;
  rating: number;
  title: string | null;
  body: string;
  created_at: string;
}

export interface ReviewSummary {
  count: number;
  average: number;
}

export interface CartItemDTO {

  id: string;
  product: Product;
  quantity: number;
}

export interface CartDTO {
  items: CartItemDTO[];
  subtotal: number;
  count: number;
}
