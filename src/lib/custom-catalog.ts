import type { Category, Product } from "./catalog";
import { FOOTWEAR_SIZES } from "./footwear";

// Products and categories added from /admin live in Supabase. This module merges them with the
// built-in catalog in src/lib/catalog.ts. It is pure (no network) so it is easy to test.

export const PRODUCT_TAGS = ["new", "best", "gift"] as const;
export type ProductTag = (typeof PRODUCT_TAGS)[number];

export type CustomCategoryRow = { slug: string; name: string; tagline: string; uses_sizes: boolean };
export type CustomProductRow = { id: string; name: string; category: string; description: string; tags: string[] };
export type CustomCatalog = { categories: CustomCategoryRow[]; products: CustomProductRow[] };

export const EMPTY_CUSTOM_CATALOG: CustomCatalog = { categories: [], products: [] };

const isTag = (value: string): value is ProductTag => (PRODUCT_TAGS as readonly string[]).includes(value);

/** "Hair & Beauty" -> "hair-and-beauty". Accents are removed; only a-z, 0-9 and dashes remain. */
export function slugify(text: string): string {
  return text
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60)
    .replace(/-+$/g, "");
}

/** A slug based on `base` that isn't in `taken`: "bags", "bags-2", "bags-3", ... */
export function uniqueSlug(base: string, taken: Iterable<string>, fallback = "item"): string {
  const used = new Set(taken);
  const root = slugify(base) || fallback;
  if (!used.has(root)) return root;
  for (let n = 2; ; n++) {
    const candidate = `${root}-${n}`;
    if (!used.has(candidate)) return candidate;
  }
}

/**
 * Built-in catalog + admin-added items. Admin-added products come first (newest first, as the
 * database returns them) so a new product is easy to spot; their categories are appended after the
 * built-in ones. A product whose category no longer exists is left out.
 */
export function buildCatalog(baseCategories: Category[], baseProducts: Product[], extra: CustomCatalog) {
  const added: Category[] = extra.categories.map((c) => ({
    slug: c.slug,
    name: c.name,
    tagline: c.tagline,
    image: "",
    usesSizes: c.uses_sizes,
    custom: true,
  }));
  const categories = [...baseCategories, ...added];
  const known = new Set(categories.map((c) => c.slug));
  const sized = new Set(categories.filter((c) => c.usesSizes).map((c) => c.slug));
  const addedProducts: Product[] = extra.products
    .filter((p) => known.has(p.category))
    .map((p) => ({
      id: p.id,
      name: p.name,
      category: p.category,
      image: "",
      description: p.description,
      tags: p.tags.filter(isTag),
      ...(sized.has(p.category) ? { availableSizes: FOOTWEAR_SIZES } : {}),
      custom: true,
    }));
  return { categories, products: [...addedProducts, ...baseProducts] };
}
