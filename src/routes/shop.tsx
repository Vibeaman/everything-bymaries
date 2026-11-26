import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { catalogQuery } from "@/lib/catalog-query";
import { ProductCard, SectionTitle } from "@/components/ui-bits";
import { Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { filterCatalog } from "@/lib/catalog-search";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/shop")({
  loader: ({ context }) => context.queryClient.ensureQueryData(catalogQuery),
  validateSearch: (s: Record<string, unknown>): { category: string | undefined; q?: string } => ({
    category: typeof s["category"] === "string" ? s["category"] : undefined,
    ...(typeof s["q"] === "string" ? { q: s["q"] } : {}),
  }),
  head: ({ match }) => seo({
    title: "Shop the Collection — Everything by Maries",
    description: "Handbags, fashion, handmade footwear, kitchen, appliances and fresh chilled drinks, curated for you. Order on WhatsApp.",
    path: "/shop",
    // Search results pages shouldn't be indexed; the main /shop page is the canonical one.
    noindex: Boolean(match.search.q?.trim()),
  }),
  component: Shop,
});

function Shop() {
  const { data: { products, categories } } = useSuspenseQuery(catalogQuery);
  const { category, q = "" } = Route.useSearch();
  const navigate = Route.useNavigate();
  const list = filterCatalog(products, categories, q, category);
  const chip = (active: boolean) => `whitespace-nowrap border px-4 py-2 text-[11px] uppercase tracking-[0.16em] transition-colors ${active ? "border-gold bg-ink text-ink-foreground" : "border-border text-muted-foreground hover:border-gold"}`;
  return (
    <section className="mx-auto max-w-6xl px-5 py-16">
      <SectionTitle title="The Collection" accent="curated for you" />
      <div role="search" className="mx-auto mb-7 flex max-w-xl items-center gap-3 border border-input bg-background pl-4 pr-1 focus-within:ring-2 focus-within:ring-ring">
        <Search className="size-5 shrink-0 text-gold" aria-hidden="true" />
        <input type="search" aria-label="Search catalogue" placeholder="Search the catalogue" value={q} onChange={(e) => void navigate({ search: (previous) => ({ ...previous, q: e.target.value }), replace: true, resetScroll: false })} className="h-12 min-w-0 flex-1 bg-transparent text-sm outline-none [&::-webkit-search-cancel-button]:appearance-none" />
        {q && <Button variant="ghost" size="icon" title="Clear search" aria-label="Clear search" onClick={() => void navigate({ search: (previous) => ({ ...previous, q: "" }), replace: true, resetScroll: false })}><X aria-hidden="true" /></Button>}
      </div>
      <div className="-mx-5 mb-8 flex gap-2 overflow-x-auto px-5 md:justify-center">
        <Link to="/shop" search={{ category: undefined, q }} className={chip(!category)}>All</Link>
        {categories.map((c) => <Link key={c.slug} to="/shop" search={{ category: c.slug, q }} className={chip(category === c.slug)}>{c.name}</Link>)}
      </div>
      <p role="status" aria-live="polite" className="mb-6 text-sm text-muted-foreground">{list.length} {list.length === 1 ? "piece" : "pieces"}{q.trim() ? ` matching “${q.trim()}”` : " in the collection"}</p>
      <div className="grid grid-cols-2 gap-x-5 gap-y-12 md:grid-cols-4 md:gap-x-8">
        {list.map((p) => <ProductCard key={p.id} p={p} />)}
      </div>
      {!list.length && <div className="py-16 text-center"><h2 className="text-2xl">No matching pieces</h2><p className="mt-3 text-sm text-muted-foreground">Try another name or category.</p><Button variant="outline" className="mt-6" onClick={() => void navigate({ search: { category: undefined, q: "" }, replace: true, resetScroll: false })}>View all pieces</Button></div>}
    </section>
  );
}
