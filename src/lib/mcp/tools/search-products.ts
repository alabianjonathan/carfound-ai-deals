import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { productSummary, textResult } from "../format";

export default defineTool({
  name: "search_products",
  title: "Search car accessories",
  description:
    "Search the CarAccessories.ng catalogue of car accessories sold in Nigeria by keyword, category and price. Returns product names, prices in Naira and page links.",
  inputSchema: {
    query: z.string().trim().optional().describe("Keywords, e.g. 'leather seat covers' or 'dash cam'."),
    category: z.string().trim().optional().describe("Category slug or name, e.g. 'seat-covers'."),
    max_price: z.number().positive().optional().describe("Maximum price in Naira."),
    limit: z.number().int().positive().optional().describe("How many products to return (default 10, max 40)."),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async ({ query, category, max_price, limit }) => {
    const { getCatalog } = await import("@/lib/catalog.server");
    const cat = await getCatalog();
    const terms = (query ?? "").toLowerCase().split(/\s+/).filter((t) => t.length > 1);
    const catKey = category?.toLowerCase();
    const items = cat.products
      .filter((p) => {
        if (catKey && p.category_slug?.toLowerCase() !== catKey && p.category_name?.toLowerCase() !== catKey) return false;
        const price = p.sale_price ?? p.price;
        if (max_price && price > max_price) return false;
        if (!terms.length) return true;
        const hay = `${p.name} ${p.brand ?? ""} ${p.category_name ?? ""} ${p.description ?? ""}`.toLowerCase();
        return terms.every((t) => hay.includes(t));
      })
      .slice(0, Math.min(limit ?? 10, 40))
      .map(productSummary);
    return textResult({ count: items.length, items });
  },
});
