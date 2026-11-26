import { queryOptions } from "@tanstack/react-query";
import { products, categories } from "./catalog";
import { buildCatalog } from "./custom-catalog";
import { applyProductPhotos, photoCategories } from "./product-photos";
import { readPhotoSets } from "./photos.functions";
import { readCustomCatalog } from "./catalog-admin.functions";

export const catalogQuery = queryOptions({
  queryKey: ["catalog-photos"],
  staleTime: 0,
  queryFn: async () => {
    const [sets, extra] = await Promise.all([readPhotoSets(), readCustomCatalog()]);
    const catalog = buildCatalog(categories, products, extra);
    const items = applyProductPhotos(catalog.products, sets);
    return { products: items, categories: photoCategories(catalog.categories, items) };
  },
});
