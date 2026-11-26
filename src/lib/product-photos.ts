import { z } from "zod";
import type { Product, Category } from "./catalog";

export const photoSchema = z.object({ url: z.string(), path: z.string().nullable() });
export type ProductPhoto = z.infer<typeof photoSchema>;
export type PhotoProduct = Product & { photos: ProductPhoto[] };
export function applyProductPhotos(items: Product[], sets: { product_id: string; photos: ProductPhoto[]; description?: string | null }[]): PhotoProduct[] {
  return items.map((p) => {
    const saved = sets.find((s) => s.product_id === p.id);
    // Products added from /admin have no bundled picture, so they start with none.
    const photos = saved ? saved.photos : p.image ? [{ url: p.image, path: null }] : [];
    return { ...p, description: saved?.description ?? p.description, photos, image: photos[0]?.url ?? "" };
  });
}
export function photoCategories(categories: Category[], items: PhotoProduct[]): Category[] {
  // Prefer the original products' pictures so adding a product doesn't change an existing category's cover.
  return categories.map((c) => {
    const inCategory = items.filter((p) => p.category === c.slug && p.image);
    return { ...c, image: (inCategory.find((p) => !p.custom) ?? inCategory[0])?.image ?? "" };
  });
}
