import { auth, defineMcp } from "@lovable.dev/mcp-js";
import searchProducts from "./tools/search-products";
import getProduct from "./tools/get-product";
import listCategories from "./tools/list-categories";
import recommendAccessories from "./tools/recommend-accessories";

const projectRef = import.meta.env['VITE_SUPABASE_PROJECT_ID'] ?? "project-ref-unset";

export default defineMcp({
  name: "car-accessory-finder",
  title: "Car Accessory Finder",
  version: "0.1.0",
  instructions:
    "Tools for CarAccessories.ng, a Nigerian car accessories shop. Use search_products and list_categories to browse the catalogue, get_product for full details and fitment, and recommend_accessories to get an AI-picked accessory bundle for a specific car and budget. All prices are in Nigerian Naira.",
  auth: auth.oauth.issuer({
    issuer: `https://${projectRef}.supabase.co/auth/v1`,
    acceptedAudiences: "authenticated",
  }),
  tools: [searchProducts, getProduct, listCategories, recommendAccessories],
});
