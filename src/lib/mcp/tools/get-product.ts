import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { errorResult, productDetail, textResult } from "../format";

export default defineTool({
  name: "get_product",
  title: "Get product details",
  description:
    "Get full details for one CarAccessories.ng product by its slug: price, description, features, photos and which cars it fits.",
  inputSchema: { slug: z.string().trim().describe("Product slug, e.g. 'big-red-10-ton-hydraulic-jack'.") },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async ({ slug }) => {
    const { getCatalog } = await import("@/lib/catalog.server");
    const cat = await getCatalog();
    const key = slug.toLowerCase().replace(/^\/+/, "");
    const product = cat.products.find((p) => p.slug.toLowerCase() === key);
    if (!product) return errorResult(`No product found with slug "${slug}". Use search_products to find one.`);
    return textResult(productDetail(product));
  },
});
