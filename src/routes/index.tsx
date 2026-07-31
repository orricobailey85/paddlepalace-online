import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ShieldCheck, Truck, Repeat } from "lucide-react";
import heroImage from "@/assets/hero-paddles.jpg";
import { Button } from "@/components/ui/button";
import { SiteHeader, SiteFooter } from "@/components/SiteChrome";
import { ProductCard } from "@/components/ProductCard";
import { fetchProducts, type ShopifyProduct } from "@/lib/shopify";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "The Paddle Place — Padel & Pickleball Paddles and Gear" },
      {
        name: "description",
        content:
          "Shop carbon padel and pickleball paddles plus grips, bags, balls and court accessories. Fast shipping and secure checkout.",
      },
      { property: "og:title", content: "The Paddle Place — Paddles & Accessories" },
      {
        property: "og:description",
        content: "Carbon paddles, grips, bags and court accessories for every level of play.",
      },
    ],
  }),
  component: Index,
});

function isAccessory(p: ShopifyProduct) {
  const type = (p.node.productType ?? "").toLowerCase();
  const title = p.node.title.toLowerCase();
  const paddleish = type.includes("paddle") || type.includes("racket") || title.includes("paddle");
  return !paddleish;
}

function Index() {
  const { data: products = [], isLoading } = useQuery({
    queryKey: ["shopify-products"],
    queryFn: () => fetchProducts(50),
  });

  const paddles = products.filter((p) => !isAccessory(p));
  const accessories = products.filter(isAccessory);

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />

      <section className="surface-court relative overflow-hidden">
        <img
          src={heroImage}
          alt="Carbon padel paddles lit in green studio light"
          width={1600}
          height={1008}
          className="absolute inset-0 h-full w-full object-cover opacity-70"
        />
        <div className="relative mx-auto grid max-w-6xl gap-6 px-5 py-28 md:py-36">
          <span className="text-eyebrow text-accent">Padel · Pickleball · Platform tennis</span>
          <h1 className="max-w-2xl text-5xl leading-[0.95] md:text-7xl">
            Every paddle.
            <br />
            Every accessory.
          </h1>
          <p className="max-w-md text-base opacity-80">
            A focused catalogue of carbon paddles, grips, bags and balls — picked for players who
            care how the ball comes off the face.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Button variant="hero" size="lg" asChild>
              <a href="#paddles">Shop paddles</a>
            </Button>
            <Button variant="outlineLight" size="lg" asChild>
              <a href="#accessories">Accessories</a>
            </Button>
          </div>
        </div>
      </section>

      <section className="border-b bg-card">
        <div className="mx-auto grid max-w-6xl gap-6 px-5 py-8 sm:grid-cols-3">
          {[
            { icon: Truck, title: "Fast dispatch", copy: "Orders packed within one business day." },
            {
              icon: ShieldCheck,
              title: "Secure checkout",
              copy: "Payments handled safely by Shopify.",
            },
            { icon: Repeat, title: "Easy returns", copy: "14 days to swap unused gear." },
          ].map(({ icon: Icon, title, copy }) => (
            <div key={title} className="flex items-start gap-3">
              <Icon className="mt-0.5 h-5 w-5 text-accent-foreground" />
              <div>
                <p className="font-semibold">{title}</p>
                <p className="text-sm text-muted-foreground">{copy}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <main id="all" className="mx-auto max-w-6xl px-5 py-16">
        {isLoading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-96 animate-pulse rounded-xl bg-muted" />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="rounded-xl border border-dashed p-16 text-center">
            <h2 className="text-2xl">No products found</h2>
            <p className="mx-auto mt-2 max-w-md text-muted-foreground">
              Your store doesn't have any products yet. Tell me in chat what paddle or accessory you
              want to sell and its price, and I'll add it.
            </p>
          </div>
        ) : (
          <div className="space-y-20">
            <ProductSection id="paddles" title="Paddles" items={paddles} />
            <ProductSection id="accessories" title="Accessories" items={accessories} />
          </div>
        )}
      </main>

      <SiteFooter />
    </div>
  );
}

function ProductSection({
  id,
  title,
  items,
}: {
  id: string;
  title: string;
  items: ShopifyProduct[];
}) {
  if (items.length === 0) return null;
  return (
    <section id={id} className="scroll-mt-24">
      <div className="mb-8 flex items-end justify-between border-b pb-4">
        <h2 className="text-3xl md:text-4xl">{title}</h2>
        <span className="text-eyebrow text-muted-foreground">{items.length} items</span>
      </div>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((product) => (
          <ProductCard key={product.node.id} product={product} />
        ))}
      </div>
    </section>
  );
}

export { Link };
