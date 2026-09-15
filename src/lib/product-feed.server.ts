/**
 * Google Merchant Center product feed (RSS 2.0 + google-base namespace).
 * Served at /product-feed.xml so Merchant Center can pull the catalogue on a schedule.
 */
import { SITEMAP_BASE_URL, escapeXml } from "@/lib/sitemap-urls.server";

function absoluteImage(src: string | null | undefined): string | null {
  if (!src) return null;
  if (/^https?:\/\//i.test(src)) return src;
  const base = process.env["VITE_SUPABASE_URL"] ?? "";
  if (src.startsWith("/")) return base ? `${base}${src}` : `${SITEMAP_BASE_URL}${src}`;
  return base ? `${base}/storage/v1/object/public/product-images/${src}` : null;
}

function plainText(html: string | null | undefined, max = 4900): string {
  const text = (html ?? "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return text.length > max ? `${text.slice(0, max - 1)}…` : text;
}

export async function renderProductFeed(): Promise<string> {
  const { getCatalog } = await import("@/lib/catalog.server");
  const cat = await getCatalog();

  const items = cat.products
    .map((p) => {
      const image = absoluteImage(p.image);
      if (!image) return "";
      const price = p.sale_price != null && p.sale_price > 0 ? p.sale_price : p.price;
      if (!price || price <= 0) return "";
      const availability = p.stock_status === "out_of_stock" ? "out_of_stock" : "in_stock";
      const extraImages = (p.images ?? [])
        .map(absoluteImage)
        .filter((u): u is string => !!u && u !== image)
        .slice(0, 10)
        .map((u) => `    <g:additional_image_link>${escapeXml(u)}</g:additional_image_link>`)
        .join("\n");
      const description = plainText(p.description) || `${p.name} available from CarAccessories.ng with delivery across Nigeria.`;
      return `  <item>
    <g:id>${escapeXml(p.sku || p.id)}</g:id>
    <title>${escapeXml(p.name)}</title>
    <description>${escapeXml(description)}</description>
    <link>${SITEMAP_BASE_URL}/product/${escapeXml(p.slug)}</link>
    <g:image_link>${escapeXml(image)}</g:image_link>
${extraImages}
    <g:availability>${availability}</g:availability>
    <g:price>${price.toFixed(2)} NGN</g:price>
    <g:condition>new</g:condition>
    <g:brand>${escapeXml(p.brand || "Carfanzy Accessories")}</g:brand>
    <g:identifier_exists>no</g:identifier_exists>
    <g:product_type>${escapeXml(p.category_name ?? "Car Accessories")}</g:product_type>
    <g:google_product_category>888</g:google_product_category>
    <g:shipping>
      <g:country>NG</g:country>
      <g:service>Standard</g:service>
      <g:price>0.00 NGN</g:price>
    </g:shipping>
  </item>`;
    })
    .filter(Boolean)
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">
<channel>
  <title>CarAccessories.ng Product Feed</title>
  <link>${SITEMAP_BASE_URL}</link>
  <description>Car accessories that fit your car, delivered across Nigeria.</description>
${items}
</channel>
</rss>`;
}
