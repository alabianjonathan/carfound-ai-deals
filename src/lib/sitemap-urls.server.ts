/**
 * Shared URL builders for the grouped sitemaps (products, categories, pages, blog)
 * plus the sitemap index at /sitemap.xml.
 * Always uses the canonical project domain so preview hosts never leak into search engines.
 */
export const SITEMAP_BASE_URL = "https://caraccessories.ng";

export type SitemapUrl = { loc: string; priority: string; changefreq: string; lastmod?: string | undefined };

export function escapeXml(s: string) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

export function xmlResponse(xml: string) {
  return new Response(xml, {
    headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=3600" },
  });
}

/** Page-specific timestamp (row updated_at) → YYYY-MM-DD; undefined when unknown. */
function lastmodDate(ts: string | null | undefined) {
  if (!ts) return undefined;
  const d = new Date(ts);
  return Number.isNaN(d.getTime()) ? undefined : d.toISOString().slice(0, 10);
}

export function renderUrlset(urls: SitemapUrl[]) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) =>
      `  <url><loc>${SITEMAP_BASE_URL}${escapeXml(u.loc)}</loc>${u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ""}<changefreq>${u.changefreq}</changefreq><priority>${u.priority}</priority></url>`,
  )
  .join("\n")}
</urlset>`;
}

/** Static marketing / informational pages. */
export function staticPageUrls(): SitemapUrl[] {
  return [
    { loc: "/", priority: "1.0", changefreq: "daily" },
    { loc: "/shop", priority: "0.9", changefreq: "daily" },
    { loc: "/vehicles", priority: "0.8", changefreq: "weekly" },
    { loc: "/assistant", priority: "0.7", changefreq: "monthly" },
    { loc: "/budget", priority: "0.7", changefreq: "monthly" },
    { loc: "/new-car", priority: "0.7", changefreq: "monthly" },
    { loc: "/about", priority: "0.6", changefreq: "monthly" },
    { loc: "/contact", priority: "0.6", changefreq: "monthly" },
    { loc: "/faq", priority: "0.6", changefreq: "monthly" },
    { loc: "/shipping", priority: "0.5", changefreq: "monthly" },
    { loc: "/return-policy", priority: "0.5", changefreq: "monthly" },
    { loc: "/terms", priority: "0.4", changefreq: "yearly" },
    { loc: "/privacy", priority: "0.4", changefreq: "yearly" },
  ];
}

/** Category, collection and vehicle landing pages. */
export async function categoryUrls(): Promise<SitemapUrl[]> {
  const { getCatalog } = await import("@/lib/catalog.server");
  const { COLLECTIONS } = await import("@/lib/collections");
  const { SEAT_COLORS } = await import("@/lib/seat-colors");
  const { CITIES } = await import("@/lib/cities");
  const cat = await getCatalog();
  const urls: SitemapUrl[] = [];
  for (const c of cat.categories) urls.push({ loc: `/${c.slug}`, priority: "0.8", changefreq: "weekly" });
  urls.push({ loc: "/collections", priority: "0.8", changefreq: "weekly" });
  for (const c of COLLECTIONS) urls.push({ loc: `/collections/${c.slug}`, priority: "0.9", changefreq: "weekly" });
  urls.push({ loc: "/seat-covers-by-colors", priority: "0.9", changefreq: "weekly" });
  for (const c of SEAT_COLORS) urls.push({ loc: `/seat-covers-by-colors/${c.slug}`, priority: "0.8", changefreq: "weekly" });
  urls.push({ loc: "/delivery", priority: "0.7", changefreq: "monthly" });
  for (const c of CITIES) urls.push({ loc: `/delivery/${c.slug}`, priority: "0.8", changefreq: "weekly" });
  for (const m of cat.models) {
    const make = cat.makes.find((x) => x.id === m.make_id);
    if (!make) continue;
    urls.push({ loc: `/${make.slug}-${m.slug}-accessories`, priority: m.is_featured ? "0.9" : "0.7", changefreq: "weekly" });
    // Year pages only for featured models, most recent 12 years, to keep the sitemap focused.
    if (m.is_featured) {
      for (let y = m.year_end; y >= Math.max(m.year_start, m.year_end - 11); y--) {
        urls.push({ loc: `/${make.slug}/${m.slug}/${y}/accessories`, priority: "0.5", changefreq: "monthly" });
      }
    }
  }
  return urls;
}

/** Individual product detail pages. */
export async function productUrls(): Promise<SitemapUrl[]> {
  const { getCatalog } = await import("@/lib/catalog.server");
  const cat = await getCatalog();
  return cat.products.map((p) => ({ loc: `/product/${p.slug}`, priority: "0.7", changefreq: "weekly", lastmod: lastmodDate(p.updated_at) }));
}

/** Blog index + published posts. */
export async function blogUrls(): Promise<SitemapUrl[]> {
  const { listPublishedPosts } = await import("@/lib/blog.server");
  const posts = await listPublishedPosts(500).catch(() => []);
  const urls: SitemapUrl[] = [];
  if (posts.length) urls.push({ loc: "/blog", priority: "0.8", changefreq: "weekly" });
  for (const b of posts) urls.push({ loc: `/blog/${b.slug}`, priority: "0.7", changefreq: "monthly", lastmod: lastmodDate(b.updated_at ?? b.published_at) });
  return urls;
}

/** Tyre hub, size, brand, make and model pages. */
export async function tyreUrls(): Promise<SitemapUrl[]> {
  const { getTyres } = await import("@/lib/tyres.server");
  const { groupModels, makesFrom, tyreUrlSlug } = await import("@/lib/tyres");
  const snap = await getTyres();
  const urls: SitemapUrl[] = [{ loc: "/car-tyres", priority: "0.9", changefreq: "weekly" }];
  for (const s of snap.sizes) urls.push({ loc: `/car-tyres/${tyreUrlSlug(s.slug)}`, priority: "0.8", changefreq: "weekly" });
  for (const b of snap.brands) urls.push({ loc: `/car-tyres/${tyreUrlSlug(b.slug)}`, priority: "0.8", changefreq: "weekly" });
  for (const m of makesFrom(snap.fitments)) urls.push({ loc: `/car-tyres/${tyreUrlSlug(m.slug)}`, priority: "0.7", changefreq: "weekly" });
  for (const m of groupModels(snap.fitments)) urls.push({ loc: `/car-tyres/${tyreUrlSlug(m.makeSlug)}/${m.modelSlug}`, priority: "0.8", changefreq: "weekly" });
  for (const t of snap.listings) urls.push({ loc: `/car-tyres/${tyreUrlSlug(t.brandSlug)}/${t.sizeSlug}`, priority: "0.7", changefreq: "weekly" });
  return urls;
}
