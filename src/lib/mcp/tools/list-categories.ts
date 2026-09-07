import { defineTool } from "@lovable.dev/mcp-js";
import { SITE_URL, textResult } from "../format";

export default defineTool({
  name: "list_categories",
  title: "List categories",
  description: "List the car accessory categories sold on CarAccessories.ng, with how many products each holds.",
  inputSchema: {},
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async () => {
    const { getCatalog } = await import("@/lib/catalog.server");
    const cat = await getCatalog();
    const items = cat.categories.map((c) => ({
      name: c.name,
      slug: c.slug,
      description: c.description,
      url: `${SITE_URL}/category/${c.slug}`,
      product_count: cat.products.filter((p) => p.category_id === c.id).length,
    }));
    return textResult({ count: items.length, items });
  },
});
