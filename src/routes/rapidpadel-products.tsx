import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { SiteHeader, SiteFooter } from "@/components/SiteChrome";
import { CategorySections, EmptyState, ProductGridSkeleton } from "@/components/ProductGrid";
import { fetchProducts } from "@/lib/shopify";
import { splitCatalog } from "@/lib/catalog";
import brandImage from "@/assets/rapid-padel-brand.png.asset.json";

export const Route = createFileRoute("/rapidpadel-products")({
  head: () => ({
    meta: [
      { title: "RapidPadel Products — Official Rapid Padel Gear" },
      {
        name: "description",
        content:
          "Official Rapid Padel rackets, bags, grips, clothing and accessories. RapidPadel to you, for you.",
      },
      { property: "og:title", content: "RapidPadel Products — Official Rapid Padel Gear" },
      {
        property: "og:description",
        content: "Official Rapid Padel rackets, bags, grips, clothing and accessories.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: OwnBrandPage,
});

function OwnBrandPage() {
  const { data: products = [], isLoading } = useQuery({
    queryKey: ["shopify-products"],
    queryFn: () => fetchProducts(50),
  });
  const own = splitCatalog(products).own;

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />

      <section className="surface-court relative overflow-hidden">
        <img
          src={brandImage.url}
          alt="Rapid Padel branded rackets on court"
          width={1280}
          height={1225}
          className="absolute inset-0 h-full w-full object-cover opacity-40"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/60 to-black/25" />
        <div className="relative mx-auto grid max-w-7xl gap-4 px-5 py-24 md:py-32">
          <span className="text-eyebrow text-accent">Official brand</span>
          <h1 className="max-w-3xl text-5xl leading-[0.92] uppercase text-white md:text-7xl">
            RapidPadel Products
          </h1>
          <p className="font-display text-sm font-extrabold uppercase tracking-widest text-accent">
            RapidPadel to you, for you
          </p>
          <p className="max-w-lg text-base text-white/85">
            Our own line — rackets, bags, grips, clothing and accessories built for players who want
            to elevate their game.
          </p>
        </div>
      </section>

      <main className="mx-auto max-w-7xl px-5 py-20 md:py-28">
        {isLoading ? (
          <ProductGridSkeleton />
        ) : own.length === 0 ? (
          <EmptyState
            title="Coming soon"
            copy="Official Rapid Padel products are on the way. Tell me in chat what to add and I'll list it here."
          />
        ) : (
          <CategorySections products={own} />
        )}
      </main>

      <SiteFooter />
    </div>
  );
}
