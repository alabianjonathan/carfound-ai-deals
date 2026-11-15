import { test } from "node:test";
import assert from "node:assert/strict";
import { INSTALLATION_SERVICES, matchesService, serviceBySlug } from "./installation-services";
test("seat-cover page states the confirmed ₦5,000 fitting fee", () => { assert.ok(serviceBySlug("seat-cover-installation").cost.includes("₦5,000")); });
test("floor-mat page does not state a fitting price", () => { assert.doesNotMatch(serviceBySlug("floor-mat-installation").cost, /₦\d/); });
test("titles and descriptions are unique", () => {
  assert.equal(new Set(INSTALLATION_SERVICES.map(s => s.title)).size, INSTALLATION_SERVICES.length);
  assert.equal(new Set(INSTALLATION_SERVICES.map(s => s.description)).size, INSTALLATION_SERVICES.length);
});
test("matches only its own video categories", () => {
  assert.equal(matchesService(serviceBySlug("floor-mat-installation"), "Seat covers"), false);
  assert.equal(matchesService(serviceBySlug("seat-cover-installation"), "Seat covers"), true);
});
