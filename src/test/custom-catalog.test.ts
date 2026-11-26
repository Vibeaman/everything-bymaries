import { describe, expect, it } from "vitest";
import type { Category, Product } from "@/lib/catalog";
import { buildCatalog, slugify, uniqueSlug } from "@/lib/custom-catalog";
import { FOOTWEAR_SIZES } from "@/lib/footwear";

const baseCategories: Category[] = [
  { slug: "bags", name: "Handbags", image: "/bags.webp", tagline: "" },
  { slug: "footwear", name: "Footwear", image: "/shoes.webp", tagline: "", usesSizes: true },
];
const baseProducts: Product[] = [{ id: "old-bag", name: "Old bag", category: "bags", image: "/old.webp", description: "", tags: [] }];

describe("Admin-added catalog", () => {
  it("makes readable, safe slugs", () => {
    expect(slugify("Hair & Beauty")).toBe("hair-and-beauty");
    expect(slugify("  Café   Crème!! ")).toBe("cafe-creme");
    expect(slugify("???")).toBe("");
  });

  it("never reuses a slug", () => {
    expect(uniqueSlug("Bags", ["bags"])).toBe("bags-2");
    expect(uniqueSlug("Bags", ["bags", "bags-2"])).toBe("bags-3");
    expect(uniqueSlug("???", [], "product")).toBe("product");
    expect(uniqueSlug("Air Fryer", [])).toBe("air-fryer");
  });

  it("puts added products first and their categories after the built-in ones", () => {
    const { categories, products } = buildCatalog(baseCategories, baseProducts, {
      categories: [{ slug: "beauty", name: "Beauty", tagline: "Glow", uses_sizes: false }],
      products: [{ id: "lip-gloss", name: "Lip gloss", category: "beauty", description: "Shiny", tags: ["new", "bogus"] }],
    });
    expect(categories.map((c) => c.slug)).toEqual(["bags", "footwear", "beauty"]);
    expect(categories[2]).toMatchObject({ custom: true, tagline: "Glow" });
    expect(products.map((p) => p.id)).toEqual(["lip-gloss", "old-bag"]);
    expect(products[0]).toMatchObject({ custom: true, image: "", tags: ["new"] });
    expect(products[0]?.availableSizes).toBeUndefined();
  });

  it("shows the shoe sizes for added products in a category that uses them", () => {
    const { products } = buildCatalog(baseCategories, baseProducts, {
      categories: [{ slug: "heels", name: "Heels", tagline: "", uses_sizes: true }],
      products: [
        { id: "red-heel", name: "Red heel", category: "heels", description: "", tags: [] },
        { id: "new-sandal", name: "New sandal", category: "footwear", description: "", tags: [] },
      ],
    });
    expect(products.find((p) => p.id === "red-heel")?.availableSizes).toEqual(FOOTWEAR_SIZES);
    expect(products.find((p) => p.id === "new-sandal")?.availableSizes).toEqual(FOOTWEAR_SIZES);
  });

  it("leaves out products whose category no longer exists", () => {
    const { products } = buildCatalog(baseCategories, baseProducts, {
      categories: [],
      products: [{ id: "orphan", name: "Orphan", category: "gone", description: "", tags: [] }],
    });
    expect(products.map((p) => p.id)).toEqual(["old-bag"]);
  });

  it("returns the built-in catalog unchanged when nothing was added", () => {
    const { categories, products } = buildCatalog(baseCategories, baseProducts, { categories: [], products: [] });
    expect(categories).toEqual(baseCategories);
    expect(products).toEqual(baseProducts);
  });
});
