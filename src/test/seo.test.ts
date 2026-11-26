import { describe, expect, it } from "vitest";
import {
  SITE_URL,
  absoluteUrl,
  breadcrumbJsonLd,
  canonicalUrl,
  jsonLd,
  productJsonLd,
  renderRobots,
  renderSitemap,
  seo,
  sitemapPaths,
  trimDescription,
} from "@/lib/seo";

describe("SEO utilities", () => {
  it("uses the live domain", () => {
    expect(SITE_URL).toBe("https://everything-bymaries.com");
  });

  it("builds absolute and canonical URLs", () => {
    expect(absoluteUrl("/og-image.jpg")).toBe("https://everything-bymaries.com/og-image.jpg");
    expect(absoluteUrl("https://example.com/a.jpg")).toBe("https://example.com/a.jpg");
    expect(canonicalUrl("/")).toBe("https://everything-bymaries.com/");
    expect(canonicalUrl("/shop/")).toBe("https://everything-bymaries.com/shop");
    expect(canonicalUrl("/shop?category=bags#top")).toBe("https://everything-bymaries.com/shop");
  });

  it("shortens long descriptions at a word and falls back when empty", () => {
    const long = "word ".repeat(80);
    const out = trimDescription(long);
    expect(out.length).toBeLessThanOrEqual(160);
    expect(out.endsWith("…")).toBe(true);
    expect(trimDescription("", "Fallback")).toBe("Fallback");
    expect(trimDescription("  Short   text ")).toBe("Short text");
  });

  it("creates page tags with a canonical link and share image", () => {
    const { meta, links } = seo({ title: "Shop", description: "Desc", path: "/shop" });
    expect(links).toEqual([{ rel: "canonical", href: "https://everything-bymaries.com/shop" }]);
    expect(meta).toContainEqual({ property: "og:url", content: "https://everything-bymaries.com/shop" });
    expect(meta).toContainEqual({ property: "og:image", content: "https://everything-bymaries.com/og-image.jpg" });
    expect(meta).toContainEqual({ name: "twitter:card", content: "summary_large_image" });
    expect(meta.some((m) => "name" in m && m.name === "robots")).toBe(false);
  });

  it("marks private pages noindex and gives them no canonical link", () => {
    const { meta, links } = seo({ title: "Admin", path: "/admin", noindex: true });
    expect(meta).toContainEqual({ name: "robots", content: "noindex, nofollow" });
    expect(links).toEqual([]);
  });

  it("escapes structured data so it can't close the script tag", () => {
    expect(jsonLd({ name: "</script><b>" }).children).not.toContain("<");
  });

  it("describes a product without inventing a price", () => {
    const script = productJsonLd({ id: "air-fryer", name: "Air Fryer", description: "Crisp food.", category: "appliances", image: "/a.webp" }, "Appliances");
    const data = JSON.parse(script.children);
    expect(data["@type"]).toBe("Product");
    expect(data.image).toEqual(["https://everything-bymaries.com/a.webp"]);
    expect(data.category).toBe("Appliances");
    expect(data.offers).toBeUndefined();
  });

  it("numbers breadcrumb items from 1", () => {
    const data = JSON.parse(breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Shop", path: "/shop" }]).children);
    expect(data.itemListElement.map((i: { position: number }) => i.position)).toEqual([1, 2]);
  });

  it("lists public pages in the sitemap and leaves the admin out", () => {
    const xml = renderSitemap(sitemapPaths(["air-fryer"]));
    expect(xml).toContain("<loc>https://everything-bymaries.com/</loc>");
    expect(xml).toContain("<loc>https://everything-bymaries.com/product/air-fryer</loc>");
    expect(xml).not.toContain("admin");
  });

  it("points robots.txt at the sitemap without advertising the admin address", () => {
    const robots = renderRobots();
    expect(robots).toContain("Sitemap: https://everything-bymaries.com/sitemap.xml");
    expect(robots).not.toContain("admin");
  });
});
