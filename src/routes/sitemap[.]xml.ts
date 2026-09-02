import { createFileRoute } from "@tanstack/react-router";

/**
 * Dynamic XML sitemap generated from real vehicle + product data.
 * Always uses the canonical project domain so preview hosts never leak into search engines.
 */
const BASE_URL = "https://caraccessories.ng";

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        const { getCatalog } = await import("@/lib/catalog.server");
        const cat = await getCatalog();
        const base = BASE_URL;

        const urls: { loc: string; priority: string; changefreq: string }[] = [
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
        for (const c of cat.categories) urls.push({ loc: `/category/${c.slug}`, priority: "0.8", changefreq: "weekly" });
        const { COLLECTIONS } = await import("@/lib/collections");
        urls.push({ loc: "/collections", priority: "0.8", changefreq: "weekly" });
        for (const c of COLLECTIONS) urls.push({ loc: `/collections/${c.slug}`, priority: "0.9", changefreq: "weekly" });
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
        const { listPublishedPosts } = await import("@/lib/blog.server");
        const posts = await listPublishedPosts(500).catch(() => []);
        if (posts.length) urls.push({ loc: "/blog", priority: "0.8", changefreq: "weekly" });
        for (const b of posts) urls.push({ loc: `/blog/${b.slug}`, priority: "0.7", changefreq: "monthly" });
        for (const p of cat.products) urls.push({ loc: `/product/${p.slug}`, priority: "0.7", changefreq: "weekly" });

        const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${base}${escapeXml(u.loc)}</loc><changefreq>${u.changefreq}</changefreq><priority>${u.priority}</priority></url>`).join("\n")}
</urlset>`;
        return new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=3600" } });
      },
    },
  },
});

function escapeXml(s: string) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
