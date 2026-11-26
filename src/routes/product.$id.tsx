import { createFileRoute, notFound, Link } from "@tanstack/react-router";
import { getProduct, whatsappLink } from "@/lib/catalog";
import { breadcrumbJsonLd, productJsonLd, seo } from "@/lib/seo";
import { ProductCard, SectionTitle } from "@/components/ui-bits";
import { useState } from "react";
import { FootwearSizes } from "@/components/footwear-sizes";
import { footwearMessage, type FootwearSize } from "@/lib/footwear";
import { useSuspenseQuery } from "@tanstack/react-query";
import { catalogQuery } from "@/lib/catalog-query";
import { ProductPicture } from "@/components/product-picture";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/product/$id")({
  loader: async ({ params, context }) => {
    const data = await context.queryClient.ensureQueryData(catalogQuery);
    const product = data.products.find((p) => p.id === params.id);
    if (!product) throw notFound();
    return { product };
  },
  head: ({ loaderData, params }) => {
    if (!loaderData) return seo({ title: "Unavailable — Everything by Maries", path: `/product/${params.id}`, noindex: true });
    const { product } = loaderData;
    // Products added in /admin have no bundled picture; their link is created fresh on every page load.
    const shareImage = getProduct(product.id)?.image ?? (product.image.startsWith("http") ? product.image : undefined);
    const tags = seo({
      title: `${product.name} — Everything by Maries`,
      description: product.description,
      path: `/product/${product.id}`,
      image: shareImage,
      imageAlt: product.name,
      type: "product",
    });
    return {
      ...tags,
      scripts: [
        productJsonLd({ ...product, image: shareImage ?? product.image }),
        breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Shop", path: "/shop" },
          { name: product.name, path: `/product/${product.id}` },
        ]),
      ],
    };
  },
  notFoundComponent: () => (
    <div className="px-6 py-32 text-center">
      <h1 className="text-3xl">This piece has found a home.</h1>
      <Link to="/shop" search={{ category: undefined }} className="btn-gold mt-8">See the Collection</Link>
    </div>
  ),
  component: ProductPage,
});

function ProductPage() {
  const { product } = Route.useLoaderData();
  // Keyed by id so the chosen picture and size reset when moving to another product.
  return <ProductDetail key={product.id} />;
}

function ProductDetail() {
  const { data: { products, categories } } = useSuspenseQuery(catalogQuery);
  const { product: initial } = Route.useLoaderData();
  const p = products.find((p) => p.id === initial.id) ?? initial;
  const [picture, setPicture] = useState(0);
  const cat = categories.find((c) => c.slug === p.category);
  // The size picker follows the category, so categories added in /admin can use it too.
  const sized = Boolean(cat?.usesSizes);
  const [selection, setSelection] = useState<FootwearSize>({ system: "EU", size: "" });
  const href = whatsappLink(footwearMessage(p.name, sized ? selection : undefined));
  const related = products.filter((x) => x.category === p.category && x.id !== p.id).concat(products.filter((x) => x.category !== p.category)).slice(0, 4);
  return (
    <>
      <section className="mx-auto grid max-w-6xl gap-10 px-5 py-10 md:grid-cols-2 md:gap-16 md:py-20">
        <div>
          <ProductPicture src={p.photos[picture]?.url ?? p.image} alt={p.name} priority className="aspect-[4/5] w-full object-cover" />
          {p.photos.length > 1 && <div className="mt-3 flex gap-3 overflow-x-auto">{p.photos.map((photo, i) => <Button key={photo.path ?? photo.url} variant="outline" aria-label={`View picture ${i + 1}`} aria-pressed={picture === i} onClick={() => setPicture(i)} className={`h-20 w-16 shrink-0 overflow-hidden p-0 ${picture === i ? "border-gold" : "border-border"}`}><ProductPicture src={photo.url} alt="" className="h-full w-full object-cover" /></Button>)}</div>}
        </div>
        <div className="md:pt-10">
          <p className="text-[11px] uppercase tracking-[0.25em] text-muted-foreground">{cat?.name}</p>
          <h1 className="mt-3 text-3xl leading-tight md:text-5xl">{p.name}</h1>
          <p className="mt-4 font-script text-2xl text-gold">Ask us for today's price</p>
          <div className="hairline my-8 w-full" />
          <p className="leading-relaxed text-muted-foreground">{p.description}</p>
          {sized && <FootwearSizes name={p.name} availableSizes={p.availableSizes ?? []} selection={selection} onChange={setSelection} />}
          <ul className="mt-6 space-y-2 text-sm text-muted-foreground">
            <li>— Quality you can trust</li><li>— Delivery available</li><li>— Fast reply on WhatsApp</li>
          </ul>
          <a href={href} target="_blank" rel="noreferrer" className="btn-gold mt-10 hidden w-full md:inline-flex">Order on WhatsApp</a>
        </div>
      </section>
      <section className="mx-auto max-w-6xl px-5 pb-20">
        <SectionTitle title="You May Also Love" accent="curated for you" />
        <div className="grid grid-cols-2 gap-x-5 gap-y-12 md:grid-cols-4 md:gap-x-8">{related.map((r) => <ProductCard key={r.id} p={r} />)}</div>
      </section>
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-gold/30 bg-background/95 p-3 backdrop-blur md:hidden">
        <a href={href} target="_blank" rel="noreferrer" className="btn-gold w-full">Order on WhatsApp</a>
      </div>
    </>
  );
}
