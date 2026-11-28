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
    const { getCatalog } = await import("./catalog.server");
    const { consolidatedVehicleHref } = await import("./vehicle-consolidation");
    const cat = await getCatalog();
    const content = post.content.replace(/(\]\()([^\s)]+)(\))/g, (_match, open: string, href: string, close: string) => `${open}${consolidatedVehicleHref(href, cat)}${close}`);
    const related = (await listPublishedPosts(6)).filter((p) => p.id !== post.id).slice(0, 3).map(({ content: _c, ...p }) => p);
    return { post: { ...post, content }, related };
  });

export const getSiteSettings = createServerFn({ method: "GET" }).handler(async () => {
  const { getSettings } = await import("./blog.server");
  const settings = await getSettings();
  if (!settings["header_menu"]) return settings;
  const { getCatalog } = await import("./catalog.server");
  const { consolidatedVehicleHref } = await import("./vehicle-consolidation");
  const cat = await getCatalog();
  try {
    const items: unknown = JSON.parse(settings["header_menu"]);
    if (!Array.isArray(items)) return settings;
    return { ...settings, header_menu: JSON.stringify(items.map((item: { to?: string }) => ({ ...item, ...(typeof item.to === "string" ? { to: consolidatedVehicleHref(item.to, cat) } : {}) }))) };
  } catch {
    return settings;
  }
});
