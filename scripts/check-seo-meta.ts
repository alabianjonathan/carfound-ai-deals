/**
 * Automated share-metadata check for every published URL.
 *
 * Reads /sitemap.xml, fetches each URL's server-rendered HTML and verifies:
 *   - HTTP 200
 *   - exactly one non-empty, non-placeholder <title> (unique across the site)
 *   - social titles are present (intentional different wording is a warning)
 *   - optional og:image and twitter:image are paired, identical, absolute https URLs
 *   - the image itself loads (2xx, image/* content-type, < 5 MB)
 *   - canonical + og:url point at the page itself
 *
 * Usage:
 *   bun scripts/check-seo-meta.ts                       # checks https://caraccessories.ng
 *   BASE_URL=http://localhost:8080 bun scripts/check-seo-meta.ts
 *   bun scripts/check-seo-meta.ts --limit 50 --concurrency 4
 *
 * Exits 1 when any URL fails, so it can run in CI / a scheduled job.
 */

const argv = process.argv.slice(2);
const argValue = (flag: string) => {
  const i = argv.indexOf(flag);
  return i >= 0 ? argv[i + 1] : undefined;
};

const BASE_URL = (process.env.BASE_URL ?? argValue("--base") ?? "https://caraccessories.ng").replace(/\/$/, "");
const CANONICAL_ORIGIN = "https://caraccessories.ng";
const LIMIT = Number(argValue("--limit") ?? 0) || Infinity;
const CONCURRENCY = Number(argValue("--concurrency") ?? 6) || 6;
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const PLACEHOLDER_TITLES = [/lovable app/i, /lovable generated/i, /^untitled$/i];

type Result = { url: string; status: number; title: string; image: string; errors: string[]; warnings: string[] };

function decode(s: string) {
  return s
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .trim();
}

function parseHead(html: string) {
  const headMatch = html.match(/<head[^>]*>([\s\S]*?)<\/head>/i);
  const head = headMatch ? headMatch[1] : html;

  const titles = [...head.matchAll(/<title[^>]*>([\s\S]*?)<\/title>/gi)].map((m) => decode(m[1]));

  const metas = new Map<string, string[]>();
  for (const tag of head.matchAll(/<meta\b[^>]*>/gi)) {
    const attrs = tag[0];
    const key = attrs.match(/\b(?:property|name)\s*=\s*["']([^"']+)["']/i)?.[1];
    const content = attrs.match(/\bcontent\s*=\s*["']([^"']*)["']/i)?.[1];
    if (!key || content === undefined) continue;
    metas.set(key, [...(metas.get(key) ?? []), decode(content)]);
  }

  const canonicals = [...head.matchAll(/<link\b[^>]*rel\s*=\s*["']canonical["'][^>]*>/gi)]
    .map((m) => m[0].match(/\bhref\s*=\s*["']([^"']+)["']/i)?.[1])
    .filter((v): v is string => !!v)
    .map(decode);

  return { titles, metas, canonicals };
}

async function fetchSitemapUrls(): Promise<string[]> {
  const res = await fetch(`${BASE_URL}/sitemap.xml`, { headers: { "user-agent": "caraccessories-seo-check" } });
  if (!res.ok) throw new Error(`sitemap.xml returned HTTP ${res.status}`);
  const xml = await res.text();
  const locs = [...xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/gi)].map((m) => decode(m[1]));
  // Nested sitemap index support.
  const nested = locs.filter((l) => /sitemap[^/]*\.xml$/i.test(l));
  if (nested.length && nested.length === locs.length) {
    const all: string[] = [];
    for (const n of nested) {
      const r = await fetch(toFetchUrl(n));
      if (!r.ok) throw new Error(`nested sitemap returned HTTP ${r.status}: ${n}`);
      const x = await r.text();
      all.push(...[...x.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/gi)].map((m) => decode(m[1])));
    }
    return all;
  }
  return locs;
}

/** Sitemap URLs are always canonical (production) URLs; rewrite the origin so the check can target a preview/local server. */
function toFetchUrl(canonicalUrl: string) {
  const u = new URL(canonicalUrl);
  return `${BASE_URL}${u.pathname}${u.search}`;
}

const imageCache = new Map<string, Promise<string | null>>();
function checkImage(imageUrl: string): Promise<string | null> {
  if (!imageCache.has(imageUrl)) {
    imageCache.set(
      imageUrl,
      (async () => {
        try {
          const target = imageUrl.startsWith(CANONICAL_ORIGIN) ? `${BASE_URL}${imageUrl.slice(CANONICAL_ORIGIN.length)}` : imageUrl;
          let res: Response | null = null;
          // Image hosts rate-limit bursts (429) — retry with backoff before calling it a failure.
          for (let attempt = 0; attempt < 4; attempt++) {
            if (attempt) await new Promise((r) => setTimeout(r, 1500 * 2 ** (attempt - 1)));
            res = await fetch(target, { method: "HEAD", redirect: "follow" });
            if (!res.ok || !res.headers.get("content-type")) res = await fetch(target, { redirect: "follow" });
            if (res.status !== 429) break;
          }
          if (!res || !res.ok) return `image returned HTTP ${res?.status ?? "?"}`;
          const type = res.headers.get("content-type") ?? "";
          if (!type.startsWith("image/")) return `image content-type is "${type}"`;
          const len = Number(res.headers.get("content-length") ?? 0);
          if (len > MAX_IMAGE_BYTES) return `image is ${(len / 1024 / 1024).toFixed(1)} MB (> 5 MB share limit)`;
          return null;
        } catch (e) {
          return `image fetch failed: ${(e as Error).message}`;
        }
      })(),
    );
  }
  return imageCache.get(imageUrl) ?? Promise.resolve("image check unavailable");
}

async function checkUrl(canonicalUrl: string): Promise<Result> {
  const result: Result = { url: canonicalUrl, status: 0, title: "", image: "", errors: [], warnings: [] };
  let html = "";
  try {
    const res = await fetch(toFetchUrl(canonicalUrl), { redirect: "manual", headers: { accept: "text/html", "user-agent": "caraccessories-seo-check" } });
    result.status = res.status;
    if (res.status !== 200) {
      result.errors.push(`HTTP ${res.status}${res.headers.get("location") ? ` → ${res.headers.get("location")}` : ""}`);
      return result;
    }
    html = await res.text();
  } catch (e) {
    result.errors.push(`fetch failed: ${(e as Error).message}`);
    return result;
  }

  const { titles, metas, canonicals } = parseHead(html);
  const first = (k: string) => metas.get(k)?.[0];

  // Title
  if (titles.length === 0) result.errors.push("missing <title>");
  else if (titles.length > 1) result.errors.push(`${titles.length} <title> tags`);
  const title = titles[0] ?? "";
  result.title = title;
  if (!title.trim()) result.errors.push("empty <title>");
  if (PLACEHOLDER_TITLES.some((re) => re.test(title))) result.errors.push(`placeholder title "${title}"`);
  if (title.length > 70) result.warnings.push(`title is ${title.length} chars (>70 may truncate)`);
  if (/\b\d{2,}\s+(products?|that fit)\b/i.test(title)) result.warnings.push("title contains a changing product count");

  const ogTitle = first("og:title");
  if (!ogTitle) result.errors.push("missing og:title");
  else if (ogTitle !== title) result.warnings.push(`og:title "${ogTitle}" ≠ <title>`);
  const twTitle = first("twitter:title");
  if (twTitle && twTitle !== title) result.warnings.push(`twitter:title ≠ <title>`);
  if (!first("description")) result.errors.push("missing meta description");
  if (!first("og:description")) result.errors.push("missing og:description");

  // Images
  const ogImages = metas.get("og:image") ?? [];
  const twImages = metas.get("twitter:image") ?? [];
  if (ogImages.length > 0 && twImages.length === 0) result.errors.push("missing paired twitter:image");
  if (twImages.length > 0 && ogImages.length === 0) result.errors.push("missing paired og:image");
  if (ogImages.length > 1) result.warnings.push(`${ogImages.length} og:image tags`);
  const ogImage = ogImages[0] ?? "";
  const twImage = twImages[0] ?? "";
  result.image = ogImage;
  if (ogImage && !/^https:\/\//i.test(ogImage)) result.errors.push(`og:image is not absolute https: "${ogImage}"`);
  if (twImage && !/^https:\/\//i.test(twImage)) result.errors.push(`twitter:image is not absolute https: "${twImage}"`);
  if (ogImage && twImage && ogImage !== twImage) result.errors.push("og:image and twitter:image differ");
  if (ogImage && /^https:\/\//i.test(ogImage)) {
    const imgErr = await checkImage(ogImage);
    if (imgErr) result.errors.push(imgErr);
  }
  if (first("twitter:card") !== "summary_large_image") result.warnings.push(`twitter:card is "${first("twitter:card") ?? "missing"}"`);

  // Self-referencing URLs
  if (canonicals.length !== 1) result.errors.push(`${canonicals.length} canonical links`);
  else if (canonicals[0] !== canonicalUrl) result.errors.push(`canonical "${canonicals[0]}" ≠ page URL`);
  const ogUrl = first("og:url");
  if (!ogUrl) result.errors.push("missing og:url");
  else if (ogUrl !== canonicalUrl) result.errors.push(`og:url "${ogUrl}" ≠ page URL`);

  return result;
}

async function runPool<T, R>(items: T[], size: number, fn: (item: T, i: number) => Promise<R>) {
  const out: R[] = new Array(items.length);
  let next = 0;
  await Promise.all(
    Array.from({ length: Math.min(size, items.length) }, async () => {
      while (next < items.length) {
        const i = next++;
        out[i] = await fn(items[i], i);
      }
    }),
  );
  return out;
}

async function main() {
  console.log(`Checking share metadata on ${BASE_URL}\n`);
  let urls = await fetchSitemapUrls();
  if (!urls.length) throw new Error("sitemap.xml contains no URLs");
  urls = urls.slice(0, LIMIT);
  console.log(`Found ${urls.length} URLs in sitemap.xml`);

  let done = 0;
  const results = await runPool(urls, CONCURRENCY, async (u) => {
    const r = await checkUrl(u);
    done++;
    if (done % 25 === 0 || done === urls.length) process.stdout.write(`  ${done}/${urls.length} checked\r`);
    return r;
  });
  console.log("");

  // Duplicate titles across pages
  const byTitle = new Map<string, string[]>();
  for (const r of results) if (r.title) byTitle.set(r.title, [...(byTitle.get(r.title) ?? []), r.url]);
  for (const [t, pages] of byTitle) {
    if (pages.length > 1) for (const p of pages) results.find((r) => r.url === p)?.errors.push(`duplicate title "${t}" shared by ${pages.length} pages`);
  }

  const failed = results.filter((r) => r.errors.length);
  const warned = results.filter((r) => !r.errors.length && r.warnings.length);

  for (const r of failed) {
    console.log(`\n✖ ${r.url}`);
    for (const e of r.errors) console.log(`    error: ${e}`);
    for (const w of r.warnings) console.log(`    warn:  ${w}`);
  }
  if (warned.length && argv.includes("--verbose")) {
    for (const r of warned) {
      console.log(`\n⚠ ${r.url}`);
      for (const w of r.warnings) console.log(`    warn:  ${w}`);
    }
  }

  const images = new Set(results.map((r) => r.image).filter(Boolean));
  console.log(`\nSummary: ${results.length} URLs · ${results.length - failed.length} passed · ${failed.length} failed · ${warned.length} with warnings · ${images.size} distinct share images`);
  if (warned.length && !argv.includes("--verbose")) console.log("Run with --verbose to list warnings.");

  process.exit(failed.length ? 1 : 0);
}

main().catch((e) => {
  console.error(`Check aborted: ${(e as Error).message}`);
  process.exit(2);
});
