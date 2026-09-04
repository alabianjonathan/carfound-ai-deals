import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/sitemap-products.xml")({
  server: {
    handlers: {
      GET: async () => {
        const { productUrls, renderUrlset, xmlResponse } = await import("@/lib/sitemap-urls.server");
        return xmlResponse(renderUrlset(await productUrls()));
      },
    },
  },
});
