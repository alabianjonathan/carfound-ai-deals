import { createFileRoute } from "@tanstack/react-router";
import { readFileSync } from "node:fs";

export const Route = createFileRoute("/api/public/tmp-blog-import")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        if (request.headers.get("x-import-token") !== "7a87c91387d48267f7b42f3ad0c39099") return new Response("no", { status: 401 });
        const posts = JSON.parse(readFileSync("/tmp/blog/posts.json", "utf8")) as Record<string, unknown>[];
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const now = Date.now();
        const rows = posts.map((p, i) => ({ ...p, published_at: new Date(now - (posts.length - 1 - i) * 7 * 3600_000).toISOString() }));
        const { data, error } = await supabaseAdmin.from("blog_posts").upsert(rows, { onConflict: "slug" }).select("slug");
        return Response.json({ error: error?.message ?? null, inserted: data?.length ?? 0 });
      },
    },
  },
});
