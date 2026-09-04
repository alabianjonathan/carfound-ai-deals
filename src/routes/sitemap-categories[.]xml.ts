import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/sitemap-categories.xml")({
  server: {
    handlers: {
      GET: async () => {
        const { categoryUrls, renderUrlset, xmlResponse } = await import("@/lib/sitemap-urls.server");
        return xmlResponse(renderUrlset(await categoryUrls()));
      },
    },
  },
});
