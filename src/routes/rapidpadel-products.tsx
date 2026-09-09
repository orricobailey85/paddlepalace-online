import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { SiteHeader, SiteFooter } from "@/components/SiteChrome";
import { ShopBrowser, ProductRail } from "@/components/ShopBrowser";
import { fetchProducts } from "@/lib/shopify";
import { splitCatalog, OWN_CATEGORIES, categorizeOwn } from "@/lib/catalog";
import brandImage from "@/assets/rapid-padel-brand.png";

export const Route = createFileRoute("/rapidpadel-products")({
  head: () => ({
    meta: [
      { title: "RapidPadel Products — Our Gear. Your Game." },
      {
        name: "description",
        content:
          "The official RapidPadel collection: rackets, bags, grips, protection, performance gear, accessories and apparel.",
      },
      { property: "og:title", content: "RapidPadel Products — Our Gear. Your Game." },
      {
        property: "og:description",
        content: "The official RapidPadel collection of rackets, bags, grips, protection and apparel.",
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
  const featured = own.slice(0, 3);
  const newest = own.slice(-3).reverse();
  const bestSellers = [...own]
    .sort(
      (a, b) =>
        Number(b.node.priceRange.minVariantPrice.amount) -
        Number(a.node.priceRange.minVariantPrice.amount),
    )
    .slice(0, 3);

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />

      <section className="surface-court relative overflow-hidden">
        <img
          src={brandImage}
          alt="Rapid Padel branded rackets on court"
          width={1254}
          height={1254}
          className="absolute inset-0 h-full w-full object-cover opacity-40"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/65 to-black/25" />
        <div className="relative mx-auto grid max-w-7xl justify-items-center gap-5 px-5 py-24 text-center md:py-32">
          <span className="text-eyebrow text-accent">Official RapidPadel collection</span>
          <h1 className="max-w-4xl text-5xl leading-[1.02] uppercase text-white md:text-7xl">
            Rapid <span className="text-accent">Padel</span>
          </h1>
          <p className="mx-auto max-w-2xl text-pretty text-base leading-relaxed text-white/85">
            Everything here belongs to the RapidPadel brand — designed, tested and built by us for
            players who want more from every session.
          </p>
        </div>
      </section>

      <main className="mx-auto max-w-7xl px-5 py-20 md:py-28">
        <ProductRail title="Featured products" eyebrow="Hand-picked" items={featured} />
        <ProductRail title="New products" eyebrow="Just landed" items={newest} />
        <ProductRail title="Best sellers" eyebrow="Player favourites" items={bestSellers} />

        <section id="collection" className="scroll-mt-24">
          <div className="mb-8 border-b border-border pb-4">
            <span className="text-eyebrow text-accent">Full collection</span>
            <h2 className="mt-2 text-3xl uppercase md:text-4xl">Shop everything</h2>
          </div>
          <ShopBrowser
            products={own}
            isLoading={isLoading}
            categories={OWN_CATEGORIES}
            categorize={categorizeOwn}
            emptyTitle="Coming soon"
            emptyCopy="Official Rapid Padel products are on the way. Tell us what to add and it will be listed here."
            premiumCategories
          />
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
