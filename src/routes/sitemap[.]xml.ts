import { createFileRoute } from "@tanstack/react-router";

/** Sitemap index pointing at the per-content-type sitemaps. */
export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        const { SITEMAP_BASE_URL, xmlResponse, staticPageUrls, categoryUrls, productUrls, blogUrls } = await import("@/lib/sitemap-urls.server");
        const groups = await Promise.all([Promise.resolve(staticPageUrls()), categoryUrls(), productUrls(), blogUrls()]);
        const files = ["sitemap-pages.xml", "sitemap-categories.xml", "sitemap-products.xml", "sitemap-blog.xml"].map((file, index) => ({ file, lastmod: groups[index]?.map(url => url.lastmod).filter((date): date is string => !!date).sort().at(-1) }));
        const xml = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${files.map(({ file, lastmod }) => `  <sitemap><loc>${SITEMAP_BASE_URL}/${file}</loc>${lastmod ? `<lastmod>${lastmod}</lastmod>` : ""}</sitemap>`).join("\n")}
</sitemapindex>`;
        return xmlResponse(xml);
      },
    },
  },
});
