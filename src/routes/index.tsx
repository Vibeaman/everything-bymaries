import { createFileRoute, Link } from "@tanstack/react-router";
import logo from "@/assets/logo.webp";
import type { Product } from "@/lib/catalog";
import { seo, SITE_NAME, SITE_TAGLINE, DEFAULT_DESCRIPTION } from "@/lib/seo";
import { CategoryCard, ProductCard, Reveal, SectionTitle, WhatsAppBand } from "@/components/ui-bits";
import { useSuspenseQuery } from "@tanstack/react-query";
import { catalogQuery } from "@/lib/catalog-query";

export const Route = createFileRoute("/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(catalogQuery),
  head: () => seo({ title: `${SITE_NAME} — ${SITE_TAGLINE}`, description: DEFAULT_DESCRIPTION, path: "/" }),
  component: Home,
});

const trust = ["Quality products", "Fast WhatsApp response", "Delivery available", "Easy ordering"];

function Row({ title, accent, items }: { title: string; accent: string; items: Product[] }) {
  return (
    <section className="mx-auto max-w-6xl px-5 py-20">
      <Reveal><SectionTitle title={title} accent={accent} /></Reveal>
      <Reveal className="grid grid-cols-2 gap-x-5 gap-y-12 md:grid-cols-4 md:gap-x-8">
        {items.map((p) => <ProductCard key={p.id} p={p} />)}
      </Reveal>
    </section>
  );
}

function Home() {
  const { data: { products, categories } } = useSuspenseQuery(catalogQuery);
  const gifts = products.filter((p) => ["kitchen", "appliances", "home"].includes(p.category) || p.tags.includes("gift")).slice(0, 4);
  return (
    <>
      <section className="bg-ink px-6 pb-20 pt-14 text-center text-ink-foreground md:pb-28 md:pt-20">
        <img src={logo} alt="Everything by Maries" fetchPriority="high" className="mx-auto w-64 md:w-96" />
        <h1 className="mx-auto mt-10 max-w-xl text-4xl leading-tight md:text-6xl">Everything You Love. <span className="text-gold-gradient">One Beautiful Place.</span></h1>
        <p className="mx-auto mt-5 max-w-sm text-sm text-ink-foreground/70">Curated for you. Quality you can trust. Order in seconds on WhatsApp.</p>
        <Link to="/shop" search={{ category: undefined }} className="btn-gold mt-10">Shop the Collection</Link>
      </section>

      <section className="border-b border-gold/25 bg-background">
        <ul className="mx-auto grid max-w-6xl grid-cols-2 md:grid-cols-4">
          {trust.map((t) => (
            <li key={t} className="flex items-center justify-center gap-2 px-3 py-5 text-center text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
              <span className="h-1 w-1 shrink-0 rotate-45 bg-gold" />{t}
            </li>
          ))}
        </ul>
      </section>

      <Row title="Best Sellers" accent="loved by many" items={products.filter((p) => p.tags.includes("best")).slice(0, 4)} />

      <section className="bg-secondary px-5 py-20">
        <div className="mx-auto max-w-6xl">
          <Reveal><SectionTitle title="Shop by Category" accent="find it in one tap" /></Reveal>
          <Reveal className="grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6">
            {categories.map((c) => <CategoryCard key={c.slug} c={c} />)}
          </Reveal>
        </div>
      </section>

      <Row title="Fresh Drinks" accent="chilled & homemade" items={products.filter((p) => p.category === "drinks")} />
      <div className="hairline mx-auto w-2/3" />

      <Row title="Handmade Footwear" accent="made for your feet" items={products.filter((p) => p.category === "footwear")} />
      <div className="hairline mx-auto w-2/3" />

      <Row title="Gifts and Home Essentials" accent="thoughtful & useful" items={gifts} />

      <section className="mx-auto max-w-2xl px-6 pb-24 text-center">
        <Reveal>
          <SectionTitle title="About Maries" accent="our story" />
          <p className="leading-relaxed text-muted-foreground">
            Everything by Maries began with a simple idea: beautiful, quality things shouldn't be hard to find.
            Every piece is hand-picked — from statement handbags to the kitchen helpers you'll use every day.
            Order on WhatsApp and we'll take care of the rest.
          </p>
          <Link to="/about" className="mt-8 inline-block border-b border-gold pb-1 text-xs uppercase tracking-[0.2em]">Read more</Link>
        </Reveal>
      </section>

      <WhatsAppBand />
    </>
  );
}
