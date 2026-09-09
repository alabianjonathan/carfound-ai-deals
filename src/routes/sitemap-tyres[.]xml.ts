import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/sitemap-tyres.xml")({
  server: {
    handlers: {
      GET: async () => {
        const { tyreUrls, renderUrlset, xmlResponse } = await import("@/lib/sitemap-urls.server");
        return xmlResponse(renderUrlset(await tyreUrls()));
      },
    },
  },
});
