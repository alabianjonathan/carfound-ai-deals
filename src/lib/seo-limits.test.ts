import { test } from "node:test";
import { strictEqual, ok } from "node:assert/strict";
import { fitDescription, fitTitle, productTitle } from "./seo-limits";

test("product titles drop brackets, marketing words and dash suffixes, staying within 60", () => {
  strictEqual(productTitle("Anything", "Carbon Fibre Smart Key Cover (4-Button)", "₦20,000"), "Carbon Fibre Smart Key Cover (4-Button) — ₦20,000");
  ok(productTitle("Custom-Fit Nappa Leather Ribbed Seat Covers for Toyota Camry 2012–2017 (Full Set)", null, "₦160,000").length <= 60);
});

test("long titles lose the brand suffix first; short ones keep it", () => {
  strictEqual(fitTitle("Car Accessories by Make & Model | CarAccessories.ng"), "Car Accessories by Make & Model | CarAccessories.ng");
  strictEqual(fitTitle("Car Accessories by Make & Model — Toyota, Lexus, Honda | CarAccessories.ng"), "Car Accessories by Make & Model — Toyota, Lexus, Honda");
});

test("descriptions are capped at 155 characters on a word boundary", () => {
  const d = fitDescription("word ".repeat(60));
  ok(d.length <= 155 && !d.endsWith(" "));
});

test("product titles keep the variant and shorten the base name", () => {
  strictEqual(productTitle("Ikeda Liquid Air Freshener - Lavender Scent 120ml", null, "₦9,500"), "Ikeda Liquid Air Freshener, Lavender — ₦9,500");
  strictEqual(productTitle("X-Willtop 30000W LED Headlight Kit - H11 (Low Beam / Fog)", null, "₦35,000"), "X-Willtop 30000W LED Headlight Kit, H11 — ₦35,000");
  strictEqual(productTitle("Carbon Fibre Metallic Key Holder with Remote Cover – 4-Button Smart Key with Power Liftgate Button", null, "₦20,000"), "Carbon Fibre Key Holder, 4-Button Liftgate — ₦20,000");
  const hongtu = productTitle("Hongtu 12D Full Coverage Leather Car Seat Cover - Black & Grey (24006)", null, "₦120,000");
  strictEqual(hongtu, "Hongtu 12D Car Seat Cover, Black & Grey 24006 — ₦120,000");
  ok(hongtu.length <= 60);
});

test("variants differing only by model code get distinct titles", () => {
  const a = productTitle("Hongtu 12D Full Coverage Leather Car Seat Cover - Black (24006)", null, "₦120,000");
  const b = productTitle("Hongtu 12D Full Coverage Leather Car Seat Cover - Black (24008)", null, "₦120,000");
  ok(a !== b);
});

test("long descriptive suffixes are not treated as variants", () => {
  strictEqual(productTitle("Branded Rubber Foot Mat for Honda - Perfect Fit for Five-Seater Models", null, "₦30,000"), "Branded Rubber Foot Mat for Honda — ₦30,000");
});
