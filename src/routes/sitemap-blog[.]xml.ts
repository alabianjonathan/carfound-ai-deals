import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/sitemap-blog.xml")({
  server: {
    handlers: {
      GET: async () => {
        const { blogUrls, renderUrlset, xmlResponse } = await import("@/lib/sitemap-urls.server");
        return xmlResponse(renderUrlset(await blogUrls()));
      },
    },
  },
});
