import { createServerFn } from "@tanstack/react-start";
import { ASSISTANT_EXAMPLES } from "./assistant-content";
import { indexableProductEntries } from "./retired-content";

/** Public catalogue facts only; this does not call the paid recommendation service. */
export const getAssistantExamples = createServerFn({ method: "GET" }).handler(async () => {
  const { getCatalog } = await import("./catalog.server");
  const catalog = await getCatalog();
  const slugs = new Set<string>(ASSISTANT_EXAMPLES.map(example => example.slug));
  return indexableProductEntries(catalog.products)
    .filter(product => slugs.has(product.slug))
    .map(product => ({ slug: product.slug, name: product.name }));
});