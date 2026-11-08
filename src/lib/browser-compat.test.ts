import { it } from "node:test";
import { strictEqual, ok } from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

/**
 * Safari before 16.4 cannot parse regex lookbehind (`(?<=` / `(?<!`). Because regex
 * literals are parsed when a script loads, one in code that ships to the browser
 * rejects the whole chunk and the site never becomes interactive.
 *
 * Server-only modules (`.server.ts`) are exempt: they never reach the client bundle,
 * and their lookbehind is built with `new RegExp` at runtime.
 */
const LOOKBEHIND_TOKENS = ["(?" + "<=", "(?" + "<!"];

function clientSourceFiles(dir: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) {
      out.push(...clientSourceFiles(full));
    } else if (
      /\.(ts|tsx)$/.test(entry) &&
      !entry.endsWith(".server.ts") &&
      !entry.endsWith(".server.tsx") &&
      !entry.endsWith(".test.ts") &&
      !entry.endsWith(".test.tsx")
    ) {
      out.push(full);
    }
  }
  return out;
}

it("ships no regex lookbehind to the browser", () => {
  const offenders: string[] = [];
  for (const file of clientSourceFiles("src")) {
    const text = readFileSync(file, "utf8");
    for (const token of LOOKBEHIND_TOKENS) {
      if (text.includes(token)) offenders.push(`${file} contains ${token}`);
    }
  }
  strictEqual(offenders.join("\n"), "");
});

it("builds product meta descriptions from the first sentence without lookbehind", async () => {
  const { firstSentence } = await import("../routes/product.$slug.tsx");
  strictEqual(firstSentence("Universal fit floor mats. Made of durable rubber.", 105), "Universal fit floor mats.");
  strictEqual(firstSentence("Great product!", 105), "Great product!");
  strictEqual(firstSentence("No punctuation here at all", 105), "No punctuation here at all");
  strictEqual(firstSentence("Line one\nLine two. More.", 105), "Line one\nLine two.");
  ok(firstSentence("x".repeat(200), 105).endsWith("…"));
});
