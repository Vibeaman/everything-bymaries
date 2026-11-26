import { createFileRoute } from "@tanstack/react-router";
import { categories, products } from "@/lib/catalog";
import { buildCatalog } from "@/lib/custom-catalog";
import { renderSitemap, sitemapPaths } from "@/lib/seo";

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        // Includes products added from /admin, so new products are listed automatically.
        const { loadCustomCatalog } = await import("@/lib/catalog-data.server");
        const catalog = buildCatalog(categories, products, await loadCustomCatalog());
        return new Response(renderSitemap(sitemapPaths(catalog.products.map((p) => p.id))), {
          headers: {
            "content-type": "application/xml; charset=utf-8",
            "cache-control": "public, max-age=3600, s-maxage=3600",
          },
        });
      },
    },
  },
});
