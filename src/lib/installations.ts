import { z } from "zod";

export function youtubeId(value: string | null | undefined): string | null {
  if (!value) return null;
  try {
    const url = new URL(value);
    if (url.protocol !== "https:") return null;
    const host = url.hostname.replace(/^www\./, "");
    const id = host === "youtu.be" ? url.pathname.slice(1) : host === "youtube.com" ? (url.searchParams.get("v") ?? url.pathname.match(/^\/(?:shorts|embed)\/([^/]+)\/?$/)?.[1]) : null;
    return id && /^[\w-]{11}$/.test(id) ? id : null;
  } catch { return null; }
}

export function installationPlatform(source: string): "YouTube" | "Instagram" | "TikTok" | null {
  try {
    const u = new URL(source);
    if (u.protocol !== "https:") return null;
    const host = u.hostname.replace(/^www\./, "");
    if (youtubeId(source)) return "YouTube";
    if (host === "instagram.com" && /^\/(?:[\w.]+\/)?reels?\/[\w-]+\/?$/.test(u.pathname)) return "Instagram";
    if (host === "tiktok.com" && /^\/@[\w.]+\/video\/\d+$/.test(u.pathname)) return "TikTok";
    return null;
  } catch { return null; }
}

const text = z.string().trim().max(500).nullable();
const cover = z.string().max(2000).refine(v => /^https:\/\//.test(v) || /^\/__l5e\/assets-v1\/[\w-]+\/[\w.-]+$/.test(v), "Use an uploaded cover image").nullable();
export const installationSchema = z.object({
  id: z.string().uuid(), source_url: z.string().url().refine(v => installationPlatform(v) !== null, "Use an Instagram reel, TikTok video or YouTube URL"),
  title: text, vehicle_model: text, vehicle_year: z.number().int().min(1900).max(2100).nullable(), category: text,
  description: z.string().trim().max(1500).nullable(), cover_image: cover, cover_small: cover, cover_alt: text,
  youtube_url: z.string().url().refine(v => youtubeId(v) !== null, "Use a valid YouTube video URL").nullable(),
  product_ids: z.array(z.string().uuid()).max(12), featured: z.boolean(), display_order: z.number().int().min(0).max(9999), is_visible: z.boolean(),
}).refine(v => !v.cover_image || !!v.cover_alt?.trim(), { message: "Describe the genuine cover image", path: ["cover_alt"] });
export type Installation = z.infer<typeof installationSchema>;
export type InstallationProduct = { id: string; name: string; slug: string; price: number; sale_price: number | null; sale_ends_at?: string | null };
export type InstallationView = Installation & { products: InstallationProduct[] };
export function featuredInstallations<T extends Installation>(rows: T[]): T[] {
  return rows.filter(r => r.is_visible && r.featured).sort((a,b) => a.display_order - b.display_order || a.id.localeCompare(b.id)).slice(0, 3);
}
export function installationMessage(row: Installation) {
  return `Hello Carfanzy, I'd like this upgrade: ${row.title || "Carfanzy installation"}.\n${row.source_url}\nMy car model: ___\nYear: ___\nPlease confirm the suitable products and fitting options for my car.`;
}
export function trackInstallation(event: "installation_video_click" | "installation_playback_request" | "installation_product_click" | "installation_upgrade_click", id: string, productId?: string) {
  if (typeof window === "undefined") return;
  const w = window as Window & { dataLayer?: Record<string, unknown>[] };
  (w.dataLayer ??= []).push({ event, installation_id: id, ...(productId ? { product_id: productId } : {}) });
}