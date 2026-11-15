import { describe, expect, it } from "bun:test";
import { INSTALLATION_SERVICES, matchesService, serviceBySlug } from "./installation-services";
describe("installation services", () => {
  it("seat-cover page states the confirmed ₦5,000 fitting fee", () => {
    expect(serviceBySlug("seat-cover-installation").cost).toContain("₦5,000");
  });
  it("floor-mat page does not state a fitting price", () => {
    expect(serviceBySlug("floor-mat-installation").cost).not.toMatch(/₦\d/);
  });
  it("titles and descriptions are unique", () => {
    expect(new Set(INSTALLATION_SERVICES.map(s => s.title)).size).toBe(INSTALLATION_SERVICES.length);
    expect(new Set(INSTALLATION_SERVICES.map(s => s.description)).size).toBe(INSTALLATION_SERVICES.length);
  });
  it("matches only its own video categories", () => {
    expect(matchesService(serviceBySlug("floor-mat-installation"), "Seat covers")).toBe(false);
    expect(matchesService(serviceBySlug("seat-cover-installation"), "Seat covers")).toBe(true);
  });
});
