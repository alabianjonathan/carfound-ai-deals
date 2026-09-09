import { createFileRoute } from "@tanstack/react-router";

/** Sitemap index pointing at the per-content-type sitemaps. */
export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        const { SITEMAP_BASE_URL, xmlResponse } = await import("@/lib/sitemap-urls.server");
        const files = ["sitemap-pages.xml", "sitemap-categories.xml", "sitemap-products.xml", "sitemap-tyres.xml", "sitemap-blog.xml"];
        const xml = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${files.map((f) => `  <sitemap><loc>${SITEMAP_BASE_URL}/${f}</loc></sitemap>`).join("\n")}
</sitemapindex>`;
        return xmlResponse(xml);
      },
    },
  },
});
