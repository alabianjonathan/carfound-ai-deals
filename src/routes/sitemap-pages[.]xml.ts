import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/sitemap-pages.xml")({
  server: {
    handlers: {
      GET: async () => {
        const { staticPageUrls, renderUrlset, xmlResponse } = await import("@/lib/sitemap-urls.server");
        return xmlResponse(renderUrlset(staticPageUrls()));
      },
    },
  },
});
