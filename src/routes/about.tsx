import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { catalogQuery } from "@/lib/catalog-query";
import { ProductPicture } from "@/components/product-picture";
import { SectionTitle, WhatsAppBand } from "@/components/ui-bits";
import { SocialLinks } from "@/components/site-shell";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/about")({
  loader: ({ context }) => context.queryClient.ensureQueryData(catalogQuery),
  head: () => seo({
    title: "About Maries — Everything by Maries",
    description: "The story behind Everything by Maries: hand-picked quality, warm service and easy WhatsApp ordering.",
    path: "/about",
  }),
  component: About,
});

function About() {
  const { data } = useSuspenseQuery(catalogQuery);
  const image = data.products.find((p) => p.id === "linen-two-piece")?.image ?? "";
  return (
    <>
      <section className="mx-auto grid max-w-5xl items-center gap-12 px-5 py-20 md:grid-cols-2">
        <ProductPicture src={image} alt="Maries fashion edit" className="aspect-[4/5] w-full object-cover" />
        <div>
          <SectionTitle title="About Maries" accent="our story" />
          <div className="space-y-5 leading-relaxed text-muted-foreground">
            <p>Everything by Maries began with a love for beautiful things and a belief that quality should feel effortless to find.</p>
            <p>Every handbag, outfit and home essential is hand-picked with care. If we wouldn't gift it, we don't sell it.</p>
            <p>Ordering is simple: send us a message on WhatsApp, and we'll confirm, pack and deliver. Warm service, every time.</p>
          </div>
          <div className="mt-10 text-center">
            <p className="font-script text-2xl text-gold">Follow along</p>
            <p className="mt-2 text-xs uppercase tracking-[0.2em] text-muted-foreground">Our collection on TikTok & Facebook</p>
            <SocialLinks className="mt-4" />
          </div>
        </div>
      </section>
      <WhatsAppBand />
    </>
  );
}
