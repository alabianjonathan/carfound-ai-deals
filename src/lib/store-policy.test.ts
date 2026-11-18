import { test } from "node:test";
import assert from "node:assert/strict";
import { BUSINESS, returnPolicyLd, shippingLd } from "./seo";

test("merchant returns allow exactly 3 days", () => {
  assert.equal(returnPolicyLd().merchantReturnDays, 3);
});

test("confirmed store hours are Monday–Saturday 09:00–18:30", () => {
  assert.deepEqual(BUSINESS.openingHoursSpecification[0].dayOfWeek, ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]);
  assert.equal(BUSINESS.openingHoursSpecification[0].opens, "09:00");
  assert.equal(BUSINESS.openingHoursSpecification[0].closes, "18:30");
});

test("outside-Lagos merchant delivery is 1–2 days", () => {
  const nationwide = shippingLd().find((entry) => !("addressRegion" in entry.shippingDestination));
  assert.ok(nationwide);
  assert.equal(nationwide.deliveryTime.transitTime.minValue, 1);
  assert.equal(nationwide.deliveryTime.transitTime.maxValue, 2);
});