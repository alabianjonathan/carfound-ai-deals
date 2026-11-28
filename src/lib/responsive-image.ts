const PUBLIC_OBJECT_PATH = "/storage/v1/object/public/";
const PUBLIC_RENDER_PATH = "/storage/v1/render/image/public/";

/**
 * Build responsive variants for public catalogue images while preserving the
 * original URL as the fallback. Other hosts and signed URLs are left alone.
 */
export function publicImageSrcSet(src: string, widths = [240, 400, 640]): string | undefined {
  if (!src.includes(PUBLIC_OBJECT_PATH) || src.includes("/sign/")) return undefined;
  const renderUrl = src.replace(PUBLIC_OBJECT_PATH, PUBLIC_RENDER_PATH);
  const separator = renderUrl.includes("?") ? "&" : "?";
  return widths.map((width) => `${renderUrl}${separator}width=${width}&height=${width}&resize=contain&quality=78 ${width}w`).join(", ");
}
/** A resized rendition (WebP from storage) for public catalogue images; other URLs are returned unchanged. */
export function publicImageAt(src: string, width: number): string {
  if (!src.includes(PUBLIC_OBJECT_PATH) || src.includes("/sign/")) return src;
  const renderUrl = src.replace(PUBLIC_OBJECT_PATH, PUBLIC_RENDER_PATH);
  const separator = renderUrl.includes("?") ? "&" : "?";
  return `${renderUrl}${separator}width=${width}&height=${width}&resize=contain&quality=78`;
}
