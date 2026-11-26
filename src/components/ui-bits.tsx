import { useEffect, useRef, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { whatsappLink, type Product, type Category } from "@/lib/catalog";
import { ProductPicture } from "@/components/product-picture";

export function Reveal({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e?.isIntersecting) { el.classList.add("in"); io.disconnect(); } }, { threshold: 0.12 });
    io.observe(el); return () => io.disconnect();
  }, []);
  return <div ref={ref} className={`reveal ${className}`}>{children}</div>;
}

export function SectionTitle({ title, accent }: { title: string; accent: string }) {
  return (
    <div className="mb-12 text-center">
      <h2 className="text-3xl md:text-4xl">{title}</h2>
      <div className="hairline mx-auto mt-5 w-24" />
      <p className="mt-3 font-script text-2xl text-gold">{accent}</p>
    </div>
  );
}

export function ProductCard({ p }: { p: Product }) {
  return (
    <div className="group">
      <Link to="/product/$id" params={{ id: p.id }} className="block overflow-hidden bg-secondary">
        <ProductPicture src={p.image} alt={p.name} className="zoom-img aspect-[4/5] w-full object-cover" />
      </Link>
      <div className="mt-4 space-y-1">
        <Link to="/product/$id" params={{ id: p.id }} className="font-display text-lg leading-snug">{p.name}</Link>
        <a href={whatsappLink(`Hello Maries, I'd like to order: ${p.name}`)} target="_blank" rel="noreferrer"
          className="inline-block border-b border-gold/50 pb-0.5 text-xs uppercase tracking-[0.18em] text-muted-foreground hover:text-foreground">
          Order on WhatsApp
        </a>
      </div>
    </div>
  );
}

export function CategoryCard({ c }: { c: Category }) {
  return (
    <Link to="/shop" search={{ category: c.slug }} className="group relative block overflow-hidden">
      <ProductPicture src={c.image} alt={c.name} className="zoom-img aspect-[3/4] w-full object-cover" />
      <div className="bg-shade absolute inset-0" />
      <div className="absolute inset-x-0 bottom-0 p-5 text-ink-foreground">
        <p className="text-[10px] uppercase tracking-[0.25em] text-gold-light">{c.tagline}</p>
        <h3 className="mt-1 text-2xl md:text-3xl">{c.name}</h3>
      </div>
    </Link>
  );
}

export function WhatsAppBand() {
  return (
    <section className="bg-ink px-6 py-20 text-center text-ink-foreground">
      <p className="font-script text-3xl text-gold">With love, Maries</p>
      <h2 className="mt-3 text-3xl md:text-4xl">Ready to order? Chat with us on WhatsApp.</h2>
      <p className="mx-auto mt-4 max-w-md text-sm text-ink-foreground/70">Order in seconds. A real person replies, fast.</p>
      <a href={whatsappLink("Hello Maries, I'd like to place an order.")} target="_blank" rel="noreferrer" className="btn-gold mt-8">Chat on WhatsApp</a>
    </section>
  );
}
