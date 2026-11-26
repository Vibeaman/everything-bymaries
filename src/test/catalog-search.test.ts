import { describe, expect, it } from "vitest";
import { filterCatalog } from "@/lib/catalog-search";

const products = [
  { name: "Chilled Zobo Drink", description: "Hibiscus in 75cl bottles", category: "drinks" },
  { name: "Classic Tote", description: "Sky blue with matching purse", category: "bags" },
];
const categories = [{ slug: "drinks", name: "Drinks" }, { slug: "bags", name: "Handbags" }];

describe("Catalogue search", () => {
  it("finds products by name regardless of case or surrounding spaces", () => {
    expect(filterCatalog(products, categories, "  ZOBO  ")).toEqual([products[0]]);
  });
  it("matches all words across descriptions and category names", () => {
    expect(filterCatalog(products, categories, "handbags blue")).toEqual([products[1]]);
  });
  it("keeps the selected category when searching", () => {
    expect(filterCatalog(products, categories, "zobo", "bags")).toEqual([]);
  });
  it("returns the full catalogue for an empty search", () => {
    expect(filterCatalog(products, categories, "  ")).toEqual(products);
  });
  it("returns no products for an unmatched search", () => {
    expect(filterCatalog(products, categories, "not stocked")).toEqual([]);
  });
});