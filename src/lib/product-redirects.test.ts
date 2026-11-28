import { it } from "node:test";
import { strictEqual } from "node:assert/strict";
import { PRODUCT_SLUG_REDIRECTS } from "./product-redirects";

it("maps the old TK303H address to the confirmed current tracker", () => {
  strictEqual(PRODUCT_SLUG_REDIRECTS["tk303h-gps-car-tracker"], "gps-car-tracker");
});

it("maps the old combined car-cover address to the sedan cover", () => {
  strictEqual(PRODUCT_SLUG_REDIRECTS["foreign-made-double-layer-car-cover"], "car-cover-for-sedan");
});

it("recovers the truncated fire-extinguisher address", () => {
  strictEqual(PRODUCT_SLUG_REDIRECTS["1kg-fire-extinguisher-usable-in"], "1kg-fire-extinguisher-usable");
});

it("recovers the old Highlander seven-seater TPE address", () => {
  strictEqual(PRODUCT_SLUG_REDIRECTS["toyota-highlander-2003-2018-7-seater-tpe-floor-mats-3-rows"], "toyota-highlander-2003-2018-7-seater-tpe-floor-mats");
});

it("recovers the old Highlander seven-seater double-layer address", () => {
  strictEqual(PRODUCT_SLUG_REDIRECTS["toyota-highlander-7-seater-double-layer-floor-mats-3-rows"], "toyota-highlander-7-seater-double-layer-floor-mats");
});