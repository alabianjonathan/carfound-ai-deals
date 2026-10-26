import { it } from "node:test";
import { strictEqual } from "node:assert/strict";
import { PRODUCT_SLUG_REDIRECTS } from "./product-redirects";

it("maps the old TK303H address to the confirmed current tracker", () => {
  strictEqual(PRODUCT_SLUG_REDIRECTS["tk303h-gps-car-tracker"], "gps-car-tracker");
});