import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { geoBlockResponse } from "./geo-block";

describe("country access rules", () => {
  test("Singapore visitors and crawlers receive 403 on pages and APIs", () => {
    for (const path of ["/", "/seat-covers", "/api/public/install-banner-event"]) {
      for (const agent of ["Mozilla/5.0", "Googlebot", "curl/8.0"]) {
        const request = new Request(`https://caraccessories.ng${path}`, {
          headers: { "cf-ipcountry": "SG", "user-agent": agent },
        });
        assert.equal(geoBlockResponse(request)?.status, 403);
      }
    }
  });
  test("Singapore matching handles lowercase and edge request country fallback", () => {
    assert.equal(geoBlockResponse(new Request("https://caraccessories.ng", {
      headers: { "cf-ipcountry": "sg" },
    }))?.status, 403);
    const request = Object.assign(new Request("https://caraccessories.ng"), { cf: { country: "SG" } });
    assert.equal(geoBlockResponse(request)?.status, 403);
  });
  test("existing China and Hong Kong blocks remain", () => {
    for (const country of ["CN", "HK"]) {
      assert.equal(geoBlockResponse(new Request("https://caraccessories.ng", {
        headers: { "cf-ipcountry": country },
      }))?.status, 403);
    }
  });
  test("Nigeria and other unblocked or unknown locations continue", () => {
    for (const country of ["NG", "US", "GB", "XX", ""]) {
      assert.equal(geoBlockResponse(new Request("https://caraccessories.ng", {
        headers: { "cf-ipcountry": country },
      })), undefined);
    }
  });
});