import { describe, expect, test } from "bun:test";
import { indexableBlogEntries, indexableProductEntries } from "./retired-content";

describe("sitemap retirement exclusions", () => {
  test("redirected adexin tyre polish is excluded while an active jack remains", () => {
    expect(indexableProductEntries([{ slug: "adexin-tyre-polish" }, { slug: "big-red-10-ton-hydraulic-jack" }])).toEqual([{ slug: "big-red-10-ton-hydraulic-jack" }]);
  });
  test("retired tyre articles are excluded while the tinted permit guide remains", () => {
    expect(indexableBlogEntries([{ slug: "5-best-car-tyres-in-nigeria-prices-and-why-we-rate-them" }, { slug: "tinted-glass-permit-nigeria-guide" }])).toEqual([{ slug: "tinted-glass-permit-nigeria-guide" }]);
  });
});