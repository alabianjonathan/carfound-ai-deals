import { test } from "node:test";
import assert from "node:assert/strict";
import { returnPolicyLd, shippingLd } from "./seo";

test("merchant returns allow exactly 3 days", () => {
  assert.equal(returnPolicyLd().merchantReturnDays, 3);
});

test("outside-Lagos merchant delivery is 1–2 days", () => {
  const nationwide = shippingLd().find((entry) => !("addressRegion" in entry.shippingDestination));
  assert.ok(nationwide);
  assert.equal(nationwide.deliveryTime.transitTime.minValue, 1);
  assert.equal(nationwide.deliveryTime.transitTime.maxValue, 2);
});