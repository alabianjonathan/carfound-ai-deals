import { publicClient } from "./catalog.server";

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string;
  cover_image: string | null;
  seo_title: string | null;
  seo_description: string | null;
  tags: string[];
  published_at: string | null;
  author_name: string | null;
  updated_at: string;
}

const COLS = "id,title,slug,excerpt,content,cover_image,seo_title,seo_description,tags,published_at,author_name,updated_at";

export async function listPublishedPosts(limit = 50): Promise<BlogPost[]> {
  const { data, error } = await publicClient().from("blog_posts").select(COLS).eq("status", "published").order("published_at", { ascending: false }).limit(limit);
  if (error) throw new Error(error.message);
  return (data ?? []) as BlogPost[];
}

export async function getPublishedPost(slug: string): Promise<BlogPost | null> {
  const { data, error } = await publicClient().from("blog_posts").select(COLS).eq("status", "published").eq("slug", slug).maybeSingle();
  if (error) throw new Error(error.message);
  return (data as BlogPost | null) ?? null;
}

/* ---------------- Site settings (cached) ---------------- */

export type SiteSettings = Record<string, string>;
let cache: { at: number; values: SiteSettings } | null = null;
const TTL = 60_000;

export function invalidateSettings() {
  cache = null;
}

export async function getSettings(): Promise<SiteSettings> {
  if (cache && Date.now() - cache.at < TTL) return cache.values;
  const { data } = await publicClient().from("site_settings").select("key,value");
  const values: SiteSettings = {};
  for (const r of data ?? []) values[r.key] = r.value;
  cache = { at: Date.now(), values };
  return values;
}
