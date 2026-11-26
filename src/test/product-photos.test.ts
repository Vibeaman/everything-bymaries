import { describe, expect, it } from "vitest";
import { applyProductPhotos, photoCategories } from "@/lib/product-photos";
import type { Product } from "@/lib/catalog";
const item: Product = { id: "bag", name: "Bag", category: "bags", image: "/original.webp", description: "", tags: [] };
describe("Product picture management", () => {
  it("shows descriptions saved by an admin", () => {
    expect(applyProductPhotos([item], [{ product_id: "bag", photos: [], description: "Matching purse included." }])[0]?.description).toBe("Matching purse included.");
  });
  it("keeps a removed description empty instead of restoring the original", () => {
    expect(applyProductPhotos([{ ...item, description: "Original detail" }], [{ product_id: "bag", photos: [], description: "" }])[0]?.description).toBe("");
  });
  it("keeps the catalog description when no description override exists", () => {
    expect(applyProductPhotos([{ ...item, description: "Original detail" }], [{ product_id: "bag", photos: [], description: null }])[0]?.description).toBe("Original detail");
  });
  it("keeps existing pictures until an admin changes them", () => {
    expect(applyProductPhotos([item], [])[0]?.image).toBe("/original.webp");
  });
  it("adds uploaded pictures to the gallery", () => {
    const photo = { url: "/uploaded.webp", path: "bag/photo.webp" };
    expect(applyProductPhotos([item], [{ product_id: "bag", photos: [photo] }])[0]?.photos).toEqual([photo]);
  });
  it("does not restore a removed last picture", () => {
    expect(applyProductPhotos([item], [{ product_id: "bag", photos: [] }])[0]?.image).toBe("");
  });
  it("starts products added in the admin with no pictures", () => {
    const [item] = applyProductPhotos([{ id: "new-bag", name: "New bag", category: "bags", image: "", description: "", tags: [], custom: true }], []);
    expect(item?.photos).toEqual([]);
    expect(item?.image).toBe("");
  });
  it("keeps an original product as a category's cover when a new product is added", () => {
    const items = applyProductPhotos([
      { id: "new-bag", name: "New bag", category: "bags", image: "", description: "", tags: [], custom: true },
      { id: "old-bag", name: "Old bag", category: "bags", image: "/old.webp", description: "", tags: [] },
    ], [{ product_id: "new-bag", photos: [{ url: "/new.webp", path: "new-bag/a.webp" }] }]);
    const [cat] = photoCategories([{ slug: "bags", name: "Bags", image: "", tagline: "" }], items);
    expect(cat?.image).toBe("/old.webp");
  });
  it("uses an added product's picture for a category that only has added products", () => {
    const items = applyProductPhotos([{ id: "wig", name: "Wig", category: "hair", image: "", description: "", tags: [], custom: true }],
      [{ product_id: "wig", photos: [{ url: "/wig.webp", path: "wig/a.webp" }] }]);
    expect(photoCategories([{ slug: "hair", name: "Hair", image: "", tagline: "", custom: true }], items)[0]?.image).toBe("/wig.webp");
  });
});
