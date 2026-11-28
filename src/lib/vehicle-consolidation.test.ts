import { test } from "node:test";
import { strictEqual, deepStrictEqual } from "node:assert/strict";
import { modelIsIndexable, modelPageYear, vehicleRedirect, consolidatedVehicleHref, vehicleCategorySections } from "./vehicle-consolidation";
import type { Product, Category, VehicleModel, VehicleMake } from "./types";

const make: VehicleMake = { id: "toyota", name: "Toyota", slug: "toyota" };
const model: VehicleModel = { id: "camry", make_id: "toyota", name: "Camry", slug: "camry", body_type: "sedan", seats: 5, year_start: 2002, year_end: 2026, is_featured: true };
const category: Category = { id: "electronics", name: "Electronics", slug: "car-electronics", description: null, icon: null, sort_order: 1 };
const product = (id: string): Product => ({ id, name: id, slug: id, description: null, price: 95000, sale_price: null, image: null, images: [], category_id: category.id, category_name: category.name, category_slug: category.slug, brand: null, sku: null, stock_status: "in_stock", fitment_type: "vehicle_specific", pickup_today_available: true, features: [], compatibility: [{ make_id: "toyota", model_id: "camry", year_start: 2012, year_end: 2017, note: null }], tags: [] });
const cat = { makes: [make], models: [model], categories: [category], products: [product("a"), product("b"), product("c")] };

test("category/model redirects directly to the one model page", () => strictEqual(vehicleRedirect("/car-electronics/toyota-camry", cat), "/toyota-camry-accessories"));
test("category/model/year redirects directly to the same model page", () => strictEqual(vehicleRedirect("/car-electronics/toyota-camry-2026", cat), "/toyota-camry-accessories"));
test("make/model/year/accessories redirects directly to the same model page", () => strictEqual(vehicleRedirect("/toyota/camry/2026/accessories", cat), "/toyota-camry-accessories"));
test("all other subpages of an existing model redirect to that model", () => strictEqual(vehicleRedirect("/toyota/camry/2010/seat-covers", cat), "/toyota-camry-accessories"));
test("missing model falls back to its category", () => strictEqual(vehicleRedirect("/car-electronics/toyota-unknown-2026", cat), "/car-electronics"));
test("retired aliases redirect in one hop", () => strictEqual(vehicleRedirect("/mats/toyota-camry-2012", cat), "/toyota-camry-accessories"));
test("database categories not in the old alias map also redirect", () => strictEqual(vehicleRedirect("/new-category/toyota-camry", { ...cat, categories: [{ ...category, slug: "new-category" }] }), "/toyota-camry-accessories"));
test("hyphenated makes and models resolve without guessing", () => strictEqual(vehicleRedirect("/seat-covers/mercedes-benz-c-class-2026", { ...cat, makes: [{ ...make, slug: "mercedes-benz" }], models: [{ ...model, slug: "c-class" }] }), "/mercedes-benz-c-class-accessories"));
test("unrelated product and collection pages are not redirected", () => { strictEqual(vehicleRedirect("/product/toyota-camry", cat), null); strictEqual(vehicleRedirect("/collections/tpe-floor-mats", cat), null); });
test("two model-specific products are not indexable", () => strictEqual(modelIsIndexable(cat.products.slice(0, 2), make.id, model.id), false));
test("three model-specific products are indexable", () => strictEqual(modelIsIndexable(cat.products, make.id, model.id), true));
test("universal and make-wide products cannot satisfy the three-model-product minimum", () => strictEqual(modelIsIndexable([product("a"), { ...product("b"), fitment_type: "universal" }, { ...product("c"), fitment_type: "make_specific" }], make.id, model.id), false));
test("brand-only compatibility cannot satisfy the model minimum", () => strictEqual(modelIsIndexable(cat.products.map((p) => ({ ...p, compatibility: p.compatibility.map((r) => ({ ...r, model_id: null })) })), make.id, model.id), false));
test("weakened fitment overrides cannot satisfy the minimum", () => strictEqual(modelIsIndexable(cat.products.map((p) => ({ ...p, fitment_status: "not_compatible" })), make.id, model.id), false));
test("duplicate records cannot inflate the minimum", () => strictEqual(modelIsIndexable([product("a"), product("a"), product("b")], make.id, model.id), false));
test("year filter honours recorded 2012–2017 boundaries and separates universal products", () => {
  const products = [product("a"), { ...product("u"), fitment_type: "universal" as const }];
  strictEqual(vehicleCategorySections(products, [category], { makeId: make.id, modelId: model.id, year: 2012 })[0]?.specific.length, 1);
  strictEqual(vehicleCategorySections(products, [category], { makeId: make.id, modelId: model.id, year: 2011 })[0]?.specific.length, 0);
  deepStrictEqual(vehicleCategorySections(products, [category], { makeId: make.id, modelId: model.id, year: 2011 })[0]?.universal.map((p) => p.id), ["u"]);
});
test("stored editorial links lose retired paths and year queries", () => strictEqual(consolidatedVehicleHref("/seat-covers/toyota-camry-2012?year=2012", cat), "/toyota-camry-accessories"));
test("thin model navigation links fall back without removing the model page", () => strictEqual(consolidatedVehicleHref("/car-electronics/toyota-camry", { ...cat, products: [] }), "/car-electronics"));
test("external links are preserved", () => strictEqual(consolidatedVehicleHref("https://carfanzy.com/seat-covers/toyota-camry", cat), "https://carfanzy.com/seat-covers/toyota-camry"));

for (const [makeSlug, modelSlug] of [
  ["toyota", "avalon"], ["toyota", "4runner"], ["toyota", "matrix"],
  ["lexus", "es330"], ["lexus", "gx470"], ["mercedes-benz", "ml-class"],
  ["land-rover", "range-rover"],
] as const) {
  test(`${makeSlug} ${modelSlug} thin page drops saved years and redirects year paths to its model-only address`, () => {
    const thinCat = { ...cat, makes: [{ ...make, slug: makeSlug }], models: [{ ...model, slug: modelSlug }], products: [] };
    strictEqual(modelPageYear(0, 2024), null);
    strictEqual(modelPageYear(2, 2024), null);
    strictEqual(vehicleRedirect(`/${makeSlug}/${modelSlug}/2024/accessories`, thinCat), `/${makeSlug}-${modelSlug}-accessories`);
    strictEqual(vehicleRedirect(`/seat-covers/${makeSlug}-${modelSlug}-2024`, thinCat), `/${makeSlug}-${modelSlug}-accessories`);
  });
}
test("eligible model pages retain local year filtering", () => strictEqual(modelPageYear(3, 2012), 2012));

test("legacy Hyundai brand address redirects to its vehicle hub section", () => {
  strictEqual(vehicleRedirect("/hyundai", { ...cat, makes: [{ ...make, slug: "hyundai" }] }), "/vehicles#hyundai");
});
test("every recorded brand-only address uses its matching hub section", () => {
  for (const slug of ["toyota", "lexus", "mercedes-benz", "land-rover", "honda", "acura", "kia"]) {
    strictEqual(vehicleRedirect(`/${slug}`, { ...cat, makes: [{ ...make, slug }] }), `/vehicles#${slug}`);
  }
});
test("unknown brand addresses and existing model pages are not redirected", () => {
  strictEqual(vehicleRedirect("/not-a-car-brand", cat), null);
  strictEqual(vehicleRedirect("/toyota-camry-accessories", cat), null);
});