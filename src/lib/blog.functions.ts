import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

export const getBlogIndex = createServerFn({ method: "GET" }).handler(async () => {
  const { listPublishedPosts } = await import("./blog.server");
  const posts = await listPublishedPosts(500);
  return posts.map(({ content: _c, ...p }) => p);
});

export const getBlogPost = createServerFn({ method: "GET" })
  .inputValidator((d: unknown) => z.object({ slug: z.string().max(160) }).parse(d))
  .handler(async ({ data }) => {
    const { getPublishedPost, listPublishedPosts } = await import("./blog.server");
    const post = await getPublishedPost(data.slug);
    if (!post) return null;
    const related = (await listPublishedPosts(6)).filter((p) => p.id !== post.id).slice(0, 3).map(({ content: _c, ...p }) => p);
    return { post, related };
  });

export const getSiteSettings = createServerFn({ method: "GET" }).handler(async () => {
  const { getSettings } = await import("./blog.server");
  return getSettings();
});
