import { test } from "node:test";
import { deepStrictEqual, strictEqual, rejects } from "node:assert/strict";
import { collectSitemapPages, lastmodDate, pageContentDate } from "./sitemap-policy";
import { indexableProductEntries, indexableBlogEntries } from "./retired-content";
import { finalInternalHref, repairMarkdownLinks } from "./internal-links";

test("sitemap omits retired and renamed product addresses", () => {
  deepStrictEqual(indexableProductEntries([{ slug: "adexin-tyre-polish" }, { slug: "foreign-made-double-layer-car-cover" }, { slug: "car-cover-for-sedan" }]), [{ slug: "car-cover-for-sedan" }]);
});
test("sitemap omits retired tyre articles", () => {
  deepStrictEqual(indexableBlogEntries([{ slug: "how-to-use-a-portable-tyre-inflator" }, { slug: "car-seat-cover-price-nigeria" }]), [{ slug: "car-seat-cover-price-nigeria" }]);
});
test("sitemap reads beyond its first source page", async () => {
  const rows = [1, 2, 3, 4, 5];
  const offsets: number[] = [];
  deepStrictEqual(await collectSitemapPages(async (offset, size) => { offsets.push(offset); return rows.slice(offset, offset + size); }, 2), rows);
  deepStrictEqual(offsets, [0, 2, 4]);
});
test("sitemap rejects a failed later source page instead of returning partial results", async () => {
  await rejects(collectSitemapPages(async offset => { if (offset === 2) throw new Error("Public source failed"); return [1, 2]; }, 2), /Public source failed/);
});
test("lastmod preserves the recorded UTC date and never invents an unknown date", () => {
  strictEqual(lastmodDate("2026-11-18T23:30:00-01:00"), "2026-11-19");
  strictEqual(lastmodDate(undefined), undefined);
  strictEqual(lastmodDate("invalid"), undefined);
  strictEqual(pageContentDate("/unknown-new-page"), undefined);
  strictEqual(pageContentDate("/unknown-new-page", "2026-11-19T10:00:00Z"), "2026-11-19");
});
test("old mat category and TPE collection links use their final pages", () => {
  strictEqual(finalInternalHref("/car-mats"), "/car-floor-mats");
  strictEqual(finalInternalHref("/tpe-floor-mats#products"), "/collections/tpe-floor-mats#products");
});
test("old sedan cover links use the confirmed current cover", () => {
  strictEqual(finalInternalHref("/product/foreign-made-double-layer-car-cover"), "/product/car-cover-for-sedan");
});
test("fire extinguisher links recover the exact catalogue product", () => {
  strictEqual(finalInternalHref("/product/1kg-fire-extinguisher-usable-in"), "/product/1kg-fire-extinguisher-usable");
});
test("Highlander TPE links recover the same seven-seater mat product", () => {
  strictEqual(finalInternalHref("/product/toyota-highlander-2003-2018-7-seater-tpe-floor-mats-3-rows"), "/product/toyota-highlander-2003-2018-7-seater-tpe-floor-mats");
});
test("Highlander double-layer links recover the same seven-seater mat product", () => {
  strictEqual(finalInternalHref("/product/toyota-highlander-7-seater-double-layer-floor-mats-3-rows"), "/product/toyota-highlander-7-seater-double-layer-floor-mats");
});
test("unavailable named products are unlinked without invented replacements", () => {
  strictEqual(finalInternalHref("/product/thinkcar-thinkdiag-obd2-scanner"), null);
  strictEqual(finalInternalHref("/product/7-inch-wireless-carplay-android-car-stereo"), null);
  strictEqual(finalInternalHref("https://example.org/product/thinkcar-thinkdiag-obd2-scanner"), "https://example.org/product/thinkcar-thinkdiag-obd2-scanner");
});
test("markdown link repair preserves product images and external destinations", () => {
  strictEqual(repairMarkdownLinks("![Cover](/product/foreign-made-double-layer-car-cover) [External](https://example.org)"), "![Cover](/product/foreign-made-double-layer-car-cover) [External](https://example.org)");
});