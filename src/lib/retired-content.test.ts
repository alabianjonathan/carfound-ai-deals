import { describe, it as test } from "node:test";
import { deepStrictEqual } from "node:assert/strict";
import { indexableBlogEntries, indexableProductEntries } from "./retired-content";

describe("sitemap retirement exclusions", () => {
  test("redirected adexin tyre polish is excluded while an active jack remains", () => {
    deepStrictEqual(indexableProductEntries([{ slug: "adexin-tyre-polish" }, { slug: "big-red-10-ton-hydraulic-jack" }]), [{ slug: "big-red-10-ton-hydraulic-jack" }]);
  });
  test("retired tyre articles are excluded while the tinted permit guide remains", () => {
    deepStrictEqual(indexableBlogEntries([{ slug: "5-best-car-tyres-in-nigeria-prices-and-why-we-rate-them" }, { slug: "tinted-glass-permit-nigeria-guide" }]), [{ slug: "tinted-glass-permit-nigeria-guide" }]);
  });
});