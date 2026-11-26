import { FACEBOOK_URL, TIKTOK_URL, WHATSAPP_NUMBER } from "./catalog";

export const SITE_URL = "https://everything-bymaries.com";
export const SITE_NAME = "Everything by Maries";
export const SITE_TAGLINE = "Everything You Love. One Beautiful Place.";
export const DEFAULT_DESCRIPTION =
  "Curated handbags, fashion, handmade footwear, kitchen, home essentials and fresh chilled drinks. Quality you can trust. Order in seconds on WhatsApp.";
export const DEFAULT_OG_IMAGE = "/og-image.jpg";

export type MetaTag = { title: string } | { name: string; content: string } | { property: string; content: string };
export type LinkTag = { rel: string; href: string };
export type ScriptTag = { type: string; children: string };

/** Turn a site path (or an already absolute URL) into a full URL on the live domain. */
export function absoluteUrl(path = "/"): string {
  if (/^https?:\/\//i.test(path)) return path;
  return new URL(path.startsWith("/") ? path : `/${path}`, SITE_URL).toString();
}

/** Canonical URL for a page: no query string, no trailing slash except for the home page. */
export function canonicalUrl(path = "/"): string {
  const clean = (path.split(/[?#]/)[0] ?? "/").replace(/\/+$/, "");
  return absoluteUrl(clean || "/");
}

/** Keep descriptions within what search engines show (about 160 characters), cutting at a word. */
export function trimDescription(text: string | null | undefined, fallback = DEFAULT_DESCRIPTION, max = 160): string {
  const clean = (text ?? "").replace(/\s+/g, " ").trim();
  if (!clean) return fallback;
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(" ") > 80 ? cut.lastIndexOf(" ") : cut.length).replace(/[,;:\s]+$/, "")}…`;
}

export type SeoInput = {
  title: string;
  description?: string | null;
  /** Site path of the page, e.g. "/shop" or "/product/air-fryer". Used for the canonical and og:url. */
  path: string;
  /** Site path or absolute URL of the share image. Defaults to the brand image. */
  image?: string | undefined;
  imageAlt?: string;
  type?: "website" | "product" | "article";
  noindex?: boolean;
};

/** Everything a route's head() needs: title, description, canonical, Open Graph and Twitter tags. */
export function seo({ title, description, path, image, imageAlt, type = "website", noindex = false }: SeoInput) {
  const desc = trimDescription(description);
  const url = canonicalUrl(path);
  const img = absoluteUrl(image || DEFAULT_OG_IMAGE);
  const alt = imageAlt ?? title;
  const meta: MetaTag[] = [
    { title },
    { name: "description", content: desc },
    ...(noindex ? [{ name: "robots", content: "noindex, nofollow" }] : []),
    { property: "og:title", content: title },
    { property: "og:description", content: desc },
    { property: "og:type", content: type },
    { property: "og:url", content: url },
    { property: "og:image", content: img },
    { property: "og:image:alt", content: alt },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: title },
    { name: "twitter:description", content: desc },
    { name: "twitter:image", content: img },
  ];
  const links: LinkTag[] = noindex ? [] : [{ rel: "canonical", href: url }];
  return { meta, links };
}

/** Wrap structured data (JSON-LD) as a head <script>. "<" is escaped so it can't close the tag early. */
export function jsonLd(data: Record<string, unknown>): ScriptTag {
  return { type: "application/ld+json", children: JSON.stringify(data).replace(/</g, "\\u003c") };
}

/** Site-wide structured data: the store and the website (with shop search). */
export function siteJsonLd(): ScriptTag[] {
  return [
    jsonLd({
      "@context": "https://schema.org",
      "@type": "Store",
      "@id": `${SITE_URL}/#store`,
      name: SITE_NAME,
      url: SITE_URL,
      description: DEFAULT_DESCRIPTION,
      logo: absoluteUrl("/icon-512.png"),
      image: absoluteUrl(DEFAULT_OG_IMAGE),
      telephone: `+${WHATSAPP_NUMBER}`,
      areaServed: "NG",
      sameAs: [TIKTOK_URL, FACEBOOK_URL],
    }),
    jsonLd({
      "@context": "https://schema.org",
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      name: SITE_NAME,
      url: SITE_URL,
      inLanguage: "en",
      publisher: { "@id": `${SITE_URL}/#store` },
      potentialAction: {
        "@type": "SearchAction",
        target: { "@type": "EntryPoint", urlTemplate: `${SITE_URL}/shop?q={search_term_string}` },
        "query-input": "required name=search_term_string",
      },
    }),
  ];
}

export type SeoProduct = { id: string; name: string; description: string; category: string; image: string };

/** Product structured data. The shop has no listed prices (orders are confirmed on WhatsApp), so no offer is included. */
export function productJsonLd(product: SeoProduct, categoryName?: string): ScriptTag {
  return jsonLd({
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": `${canonicalUrl(`/product/${product.id}`)}#product`,
    name: product.name,
    description: trimDescription(product.description, product.name, 300),
    image: [absoluteUrl(product.image)],
    sku: product.id,
    category: categoryName ?? product.category,
    brand: { "@type": "Brand", name: SITE_NAME },
    url: canonicalUrl(`/product/${product.id}`),
  });
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]): ScriptTag {
  return jsonLd({
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: canonicalUrl(item.path),
    })),
  });
}

/** Pages that belong in sitemap.xml (the admin page is deliberately left out). */
export function sitemapPaths(productIds: string[]): string[] {
  return ["/", "/shop", "/about", ...productIds.map((id) => `/product/${id}`)];
}

export function renderSitemap(paths: string[]): string {
  const urls = paths.map((p) => `  <url><loc>${canonicalUrl(p)}</loc></url>`).join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

// robots.txt does not mention /admin on purpose: listing it would publish the address.
// The admin page keeps itself out of search results with a noindex tag instead.
export function renderRobots(): string {
  return `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`;
}
