import { createFileRoute, redirect } from "@tanstack/react-router";
import { z } from "zod";

/** Legacy URL — category pages now live at /{slug}. Permanent redirect so rankings carry over. */
export const Route = createFileRoute("/category/$slug")({
  validateSearch: z.object({ page: z.number().int().min(1).optional() }),
  loaderDeps: ({ search }) => ({ page: search.page }),
  loader: ({ params, deps }) => {
    throw redirect({ to: "/$slug", params: { slug: params.slug }, search: deps.page && deps.page > 1 ? { page: deps.page } : {}, statusCode: 301 });
  },
  head: () => ({ meta: [{ name: "robots", content: "noindex" }] }),
  component: () => null,
});
