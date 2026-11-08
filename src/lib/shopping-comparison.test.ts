import { test } from "node:test";
import { strictEqual, deepStrictEqual } from "node:assert/strict";
import { comparisonFacts } from "./shopping-comparison";
import type { Product } from "./types";

const product = { features: ["Tailored for non-removable rear headrests", "Full 5-seater set"], compatibility: [{ make_id: "toyota", model_id: "camry", year_start: 2012, year_end: 2017, note: "Fixed rear headrests" }], installation_available: true, installation_price: 5000 } as Product;
test("Camry comparison retains catalogue 2012–2017 restriction and fixed rear headrest note", () => {
  deepStrictEqual(comparisonFacts(product).years, ["2012–2017"]);
  deepStrictEqual(comparisonFacts(product).notes, ["Fixed rear headrests"]);
});
test("confirmed Camry fitting is a separate 5000 NGN fee", () => strictEqual(comparisonFacts(product).fittingFee, 5000));
test("missing fitting fee is not treated as free", () => strictEqual(comparisonFacts({ ...product, installation_price: null }).fittingFee, null));
test("unbounded compatibility is not expanded to the model year range", () => deepStrictEqual(comparisonFacts({ ...product, compatibility: [{ make_id: "toyota", model_id: "camry", note: null, year_start: null, year_end: null }] }).years, ["Confirm year on WhatsApp"]));
test("Android OS and camera inputs do not imply phone support or an included camera", () => {
  const facts = comparisonFacts({ ...product, features: ["Android operating system", "Reverse camera input", "Apple CarPlay not included"] });
  strictEqual(facts.carPlay, undefined); strictEqual(facts.androidAuto, undefined); strictEqual(facts.camera, undefined);
});