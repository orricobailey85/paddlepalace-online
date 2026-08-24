import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { SiteHeader, SiteFooter } from "@/components/SiteChrome";
import { CategorySections, EmptyState, ProductGridSkeleton } from "@/components/ProductGrid";
import { fetchProducts } from "@/lib/shopify";
import { splitCatalog } from "@/lib/catalog";

export const Route = createFileRoute("/rapid-dropped")({
  head: () => ({
    meta: [
      { title: "Rapid Dropped — Curated Padel Gear" },
      {
        name: "description",
        content:
          "More gear. More choice. A curated collection of quality padel balls, rackets, grips, bags, shoes and training kit from selected brands.",
      },
      { property: "og:title", content: "Rapid Dropped — Curated Padel Gear" },
      {
        property: "og:description",
        content: "A curated collection of quality padel products from selected brands and suppliers.",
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

      <section className="border-b border-border bg-card">
        <div className="mx-auto grid max-w-7xl gap-4 px-5 py-20 md:py-24">
          <span className="text-eyebrow text-muted-foreground">Curated selection</span>
          <h1 className="max-w-3xl text-5xl leading-[0.92] uppercase md:text-7xl">Rapid Dropped</h1>
          <p className="font-display text-sm font-extrabold uppercase tracking-widest text-muted-foreground">
            More gear. More choice.
          </p>
          <p className="max-w-xl text-base text-muted-foreground">
            Quality padel products from selected brands and suppliers — balls, rackets, overgrips,
            training equipment, bags, shoes and apparel. These are curated third-party products, not
            official Rapid Padel gear.
          </p>
        </div>
      </section>

      <main className="mx-auto max-w-7xl px-5 py-20 md:py-28">
        {isLoading ? (
          <ProductGridSkeleton />
        ) : curated.length === 0 ? (
          <EmptyState
            title="Nothing dropped yet"
            copy="Curated third-party padel gear lands here. Tell me in chat what to stock and I'll list it."
          />
        ) : (
          <CategorySections products={curated} showVendor />
        )}
      </main>

      <SiteFooter />
    </div>
  );
}
