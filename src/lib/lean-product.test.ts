import { test } from "node:test";
import { deepStrictEqual, strictEqual } from "node:assert/strict";
import { cardItem, cardProduct } from "./lean-product";
import type { Product } from "./types";

const base = {
  id: "p1", name: "Mat", slug: "mat", description: "Long text", price: 50000, sale_price: null, image: "https://x/y.webp", images: ["a", "b"],
  category_id: "c", category_name: "Mats", category_slug: "car-floor-mats", brand: null, sku: null, stock_status: "in_stock", fitment_type: "model_specific",
  pickup_today_available: true, features: ["TPE material", "Easy to clean"], tags: [{ slug: "x", priority: 1 }],
  compatibility: [{ make_id: "toyota", model_id: "camry", year_start: 2012, year_end: 2017, note: null, make_name: "Toyota" }, { make_id: "lexus", model_id: "rx", year_start: null, year_end: null, note: null }],
} as unknown as Product;

test("list cards carry no description, gallery, tags or fitment payload", () => {
  const c = cardProduct(base);
  strictEqual(c.description, null);
  deepStrictEqual([c.images, c.tags, c.features, c.compatibility], [[], [], [], []]);
  strictEqual(c.price, 50000);
});

test("model-page cards carry only card fields", () => {
  deepStrictEqual(Object.keys(cardItem(base)).sort(), ["fitment_type", "id", "image", "name", "pickup_today_available", "price", "sale_price", "slug", "stock_status"]);
});

test("old price is kept only with a future sale end date", () => {
  const future = new Date(Date.now() + 86_400_000).toISOString();
  const past = new Date(Date.now() - 86_400_000).toISOString();
  strictEqual(cardItem({ ...base, sale_price: 40000, sale_ends_at: future }).sale_price, 40000);
  strictEqual(cardItem({ ...base, sale_price: 40000, sale_ends_at: past }).sale_price, null);
});
