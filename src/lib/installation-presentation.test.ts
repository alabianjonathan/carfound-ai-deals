import { test } from "node:test";
import assert from "node:assert/strict";
import { visibleInstallations } from "./installation-presentation";

test("installation galleries initially show six and expand by six without dropping rows", () => {
  const rows = Array.from({ length: 23 }, (_, i) => i);
  assert.deepEqual(visibleInstallations(rows, 1), [0, 1, 2, 3, 4, 5]);
  assert.equal(visibleInstallations(rows, 2).length, 12);
  assert.deepEqual(visibleInstallations(rows, 4), rows);
});