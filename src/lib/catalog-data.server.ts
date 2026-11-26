import { getSupabaseAdmin, getSupabasePublic } from "@/integrations/supabase/client.server";
import { categories as builtInCategories, getProduct } from "./catalog";
import { EMPTY_CUSTOM_CATALOG, type CustomCatalog } from "./custom-catalog";

// Server-only helpers for products and categories added from /admin (stored in Supabase).

/** Admin-added categories and products, newest products first. Empty until Supabase is set up. */
export async function loadCustomCatalog(): Promise<CustomCatalog> {
  const client = getSupabasePublic();
  if (!client) return EMPTY_CUSTOM_CATALOG;
  const [categories, products] = await Promise.all([
    client.from("catalog_categories").select("slug, name, tagline, uses_sizes").order("created_at", { ascending: true }),
    client.from("catalog_products").select("id, name, category, description, tags").order("created_at", { ascending: false }),
  ]);
  if (categories.error || products.error) {
    // Don't take the storefront down if the tables are missing or unreachable.
    console.error("Could not load added products:", categories.error?.message ?? products.error?.message);
    return EMPTY_CUSTOM_CATALOG;
  }
  return { categories: categories.data ?? [], products: products.data ?? [] };
}

export type KnownProduct = { id: string; name: string; category: string; image: string; custom: boolean };

/** Finds a built-in product or one added from /admin. */
export async function findProduct(id: string): Promise<KnownProduct | undefined> {
  const builtIn = getProduct(id);
  if (builtIn) return { id: builtIn.id, name: builtIn.name, category: builtIn.category, image: builtIn.image, custom: false };
  const { data, error } = await getSupabaseAdmin().from("catalog_products").select("id, name, category").eq("id", id).maybeSingle();
  if (error || !data) return undefined;
  return { ...data, image: "", custom: true };
}

/** Slugs of every category a product can use: built-in plus admin-added. */
export async function knownCategorySlugs(): Promise<Set<string>> {
  const { data, error } = await getSupabaseAdmin().from("catalog_categories").select("slug");
  if (error) throw new Error("Could not load categories. Please try again.");
  return new Set([...builtInCategories.map((c) => c.slug), ...(data ?? []).map((c) => c.slug)]);
}
