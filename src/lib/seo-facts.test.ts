import { test } from "node:test";
import assert from "node:assert/strict";
import { productLd } from "./seo";
import type { Product } from "./types";

const product: Product = {
  id: "test-product", name: "Catalogue accessory", slug: "catalogue-accessory",
  description: "Recorded description", price: 20000, sale_price: null,
  image: null, images: [], category_id: null, category_name: null, category_slug: null,
  brand: null, sku: "STORE-123", stock_status: "in_stock", fitment_type: "universal",
  pickup_today_available: false, features: [], compatibility: [], tags: [],
};

test("search data does not invent a product brand or manufacturer identifier", () => {
  const data = productLd(product, "/product/catalogue-accessory");
  assert.equal(data.brand, undefined);
  assert.equal("mpn" in data, false);
  assert.equal(data.sku, "STORE-123");
});

test("search data preserves recorded brand, current price and stock without fake reviews", () => {
  const data = productLd({ ...product, brand: "BIG RED", sale_price: 15000, stock_status: "out_of_stock" }, "/product/catalogue-accessory");
  assert.equal(data.brand?.name, "BIG RED");
  assert.equal(data.offers.price, "15000");
  assert.equal(data.offers.availability, "https://schema.org/OutOfStock");
  assert.equal(data.aggregateRating, undefined);
  assert.equal(data.review, undefined);
  assert.equal("review" in JSON.parse(JSON.stringify(data)), false);
});