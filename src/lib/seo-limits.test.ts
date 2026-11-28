import { test } from "node:test";
import { strictEqual, ok } from "node:assert/strict";
import { fitDescription, fitTitle, productTitle } from "./seo-limits";

test("product titles drop brackets, marketing words and dash suffixes, staying within 60", () => {
  strictEqual(productTitle("Premium Carbon Fibre Smart Key Cover - 4 Button", null, "₦20,000"), "Carbon Fibre Smart Key Cover — ₦20,000");
  strictEqual(productTitle("Crown Leather Car Seat Cover - Face Cream & Back Black | Premium Universal Fit", null, "₦75,000"), "Crown Leather Car Seat Cover — ₦75,000");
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
