import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { categories as builtInCategories, products as builtInProducts } from "./catalog";
import { PRODUCT_TAGS, uniqueSlug } from "./custom-catalog";

// Add, edit and delete categories and products from /admin. There is no sign-in, so these use the
// service-role client on the server (same as the picture functions in photos.functions.ts).
const BUCKET = "product-pictures";

const productFields = {
  name: z.string().trim().min(2, "Give the product a name.").max(120),
  category: z.string().min(1, "Choose a category."),
  tags: z.array(z.enum(PRODUCT_TAGS)).max(3),
};

export const readCustomCatalog = createServerFn({ method: "GET" }).handler(async () => {
  const { loadCustomCatalog } = await import("./catalog-data.server");
  return loadCustomCatalog();
});

export const createCategory = createServerFn({ method: "POST" })
  .inputValidator((input) => z.object({
    name: z.string().trim().min(2, "Give the category a name.").max(40),
    tagline: z.string().trim().max(60),
    usesSizes: z.boolean(),
  }).parse(input))
  .handler(async ({ data }) => {
    const { getSupabaseAdmin } = await import("@/integrations/supabase/client.server");
    const db = getSupabaseAdmin();
    const existing = await db.from("catalog_categories").select("slug, name");
    if (existing.error) throw new Error("Could not save the category. Please try again.");
    const rows = existing.data ?? [];
    const names = [...builtInCategories.map((c) => c.name), ...rows.map((c) => c.name)].map((n) => n.toLowerCase());
    if (names.includes(data.name.toLowerCase())) throw new Error("A category with that name already exists.");
    const slug = uniqueSlug(data.name, [...builtInCategories.map((c) => c.slug), ...rows.map((c) => c.slug)], "category");
    const { error } = await db.from("catalog_categories").insert({ slug, name: data.name, tagline: data.tagline, uses_sizes: data.usesSizes });
    if (error) throw new Error("Could not save the category. Please try again.");
    return { slug };
  });

export const deleteCategory = createServerFn({ method: "POST" })
  .inputValidator((input) => z.object({ slug: z.string().min(1) }).parse(input))
  .handler(async ({ data }) => {
    const { getSupabaseAdmin } = await import("@/integrations/supabase/client.server");
    const db = getSupabaseAdmin();
    if (builtInCategories.some((c) => c.slug === data.slug)) throw new Error("The original categories can't be deleted.");
    const used = await db.from("catalog_products").select("id", { count: "exact", head: true }).eq("category", data.slug);
    if (used.error) throw new Error("Could not delete the category. Please try again.");
    if ((used.count ?? 0) > 0) throw new Error("This category still has products. Move or delete them first.");
    const { error } = await db.from("catalog_categories").delete().eq("slug", data.slug);
    if (error) throw new Error("Could not delete the category. Please try again.");
    return { success: true };
  });

export const createProduct = createServerFn({ method: "POST" })
  .inputValidator((input) => z.object({ ...productFields, description: z.string().trim().max(2000) }).parse(input))
  .handler(async ({ data }) => {
    const { getSupabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { knownCategorySlugs } = await import("./catalog-data.server");
    const db = getSupabaseAdmin();
    if (!(await knownCategorySlugs()).has(data.category)) throw new Error("That category doesn't exist.");
    const existing = await db.from("catalog_products").select("id");
    if (existing.error) throw new Error("Could not save the product. Please try again.");
    const id = uniqueSlug(data.name, [...builtInProducts.map((p) => p.id), ...(existing.data ?? []).map((p) => p.id)], "product");
    const { error } = await db.from("catalog_products").insert({ id, name: data.name, category: data.category, description: data.description, tags: data.tags });
    if (error) throw new Error("Could not save the product. Please try again.");
    return { id };
  });

export const updateProduct = createServerFn({ method: "POST" })
  .inputValidator((input) => z.object({ id: z.string().min(1), ...productFields }).parse(input))
  .handler(async ({ data }) => {
    const { getSupabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { knownCategorySlugs } = await import("./catalog-data.server");
    const db = getSupabaseAdmin();
    if (!(await knownCategorySlugs()).has(data.category)) throw new Error("That category doesn't exist.");
    const { data: rows, error } = await db.from("catalog_products")
      .update({ name: data.name, category: data.category, tags: data.tags })
      .eq("id", data.id).select("id");
    if (error) throw new Error("Could not save the changes. Please try again.");
    if (!rows?.length) throw new Error("Only products you added can be edited here.");
    return { success: true };
  });

export const deleteProduct = createServerFn({ method: "POST" })
  .inputValidator((input) => z.object({ id: z.string().min(1) }).parse(input))
  .handler(async ({ data }) => {
    const { getSupabaseAdmin } = await import("@/integrations/supabase/client.server");
    const db = getSupabaseAdmin();
    const { data: rows, error } = await db.from("catalog_products").delete().eq("id", data.id).select("id");
    if (error) throw new Error("Could not delete the product. Please try again.");
    if (!rows?.length) throw new Error("Only products you added can be deleted.");
    await db.from("product_photo_sets").delete().eq("product_id", data.id);
    // Clean up the stored pictures; the product is already gone, so a failure here isn't fatal.
    const listed = await db.storage.from(BUCKET).list(data.id, { limit: 100 });
    const paths = (listed.data ?? []).map((f) => `${data.id}/${f.name}`);
    if (paths.length) {
      const removed = await db.storage.from(BUCKET).remove(paths);
      if (removed.error) console.error("Could not remove stored pictures:", removed.error.message);
    }
    return { success: true };
  });
