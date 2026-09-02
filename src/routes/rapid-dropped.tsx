import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { SiteHeader, SiteFooter } from "@/components/SiteChrome";
import { ShopBrowser, ProductRail } from "@/components/ShopBrowser";
import { fetchProducts } from "@/lib/shopify";
import { splitCatalog, DROPPED_CATEGORIES, categorizeDropped, isNewDrop } from "@/lib/catalog";
import droppedCard from "@/assets/card-rapid-dropped.jpg";

export const Route = createFileRoute("/rapid-dropped")({
  head: () => ({
    meta: [
      { title: "Rapid Dropped — You Saw It. We Dropped It." },
      {
        name: "description",
        content:
          "Carefully selected padel gear, performance kit, court essentials, tech and gifts from brands and suppliers across the market.",
      },
      { property: "og:title", content: "Rapid Dropped — You Saw It. We Dropped It." },
      {
        property: "og:description",
        content: "Curated products from other brands and suppliers, dropped by RapidPadel.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: DroppedPage,
});

function DroppedPage() {
  const { data: products = [], isLoading } = useQuery({
    queryKey: ["shopify-products"],
    queryFn: () => fetchProducts(50),
  });
  const curated = splitCatalog(products).curated;

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />

      <section className="relative overflow-hidden border-b border-border">
        <img
          src={droppedCard}
          alt="Curated padel gear selected by Rapid Padel"
          width={1600}
          height={800}
          className="absolute inset-0 h-full w-full object-cover opacity-45"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/70 to-black/30" />
        <div className="relative mx-auto grid max-w-7xl gap-4 px-5 py-24 md:py-32">
          <span className="text-eyebrow text-accent">Curated discovery</span>
          <h1 className="max-w-3xl text-5xl leading-[0.9] uppercase text-white md:text-7xl">
            You saw it.
            <br />
            <span className="text-accent">We dropped it.</span>
          </h1>
          <p className="max-w-xl text-base text-white/85">
            RAPID DROPPED brings you carefully selected products from trusted brands and suppliers — products you never knew you needed until now.

            NEW DROPS EVERY WEEK.


            Fresh finds. Smart solutions. Always something new..
          </p>
        </div>
      </section>

      <main className="mx-auto max-w-7xl px-5 py-20 md:py-28">
        <ProductRail
          title="Featured drops"
          eyebrow="This week"
          items={curated.slice(0, 3)}
          showVendor
        />

        <section id="collection" className="scroll-mt-24">
          <div className="mb-8 border-b border-border pb-4">
            <span className="text-eyebrow text-accent">All drops</span>
            <h2 className="mt-2 text-3xl uppercase md:text-4xl">Browse the drops</h2>
          </div>
          <ShopBrowser
            products={curated}
            isLoading={isLoading}
            categories={DROPPED_CATEGORIES}
            categorize={categorizeDropped}
            showVendor
            badgeFor={(p) => (isNewDrop(p, curated) ? "New drop" : null)}
            emptyTitle="Nothing dropped yet"
            emptyCopy="Curated products land here. Tell us what to stock and it will be listed."
          />
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
