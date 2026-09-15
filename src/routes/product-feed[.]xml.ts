import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/product-feed.xml")({
  server: {
    handlers: {
      GET: async () => {
        const { renderProductFeed } = await import("@/lib/product-feed.server");
        const xml = await renderProductFeed();
        return new Response(xml, {
          headers: {
            "Content-Type": "application/xml; charset=utf-8",
            "Cache-Control": "public, max-age=3600",
          },
        });
      },
    },
  },
});
