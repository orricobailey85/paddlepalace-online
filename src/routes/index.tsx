import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ShieldCheck, Truck, Repeat } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SiteHeader, SiteFooter } from "@/components/SiteChrome";
import { CategoryGrid } from "@/components/CategoryGrid";
import { ProductCard } from "@/components/ProductCard";
import { BrandSplit } from "@/components/BrandSplit";
import { fetchProducts, type ShopifyProduct } from "@/lib/shopify";
import { splitCatalog } from "@/lib/catalog";
import { Link } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Rapid Padel — Everything Padel. Nothing Ordinary." },
      {
        name: "description",
        content:
          "Rackets, court gear and clever essentials for padel players who want more from their game. Fast shipping, secure checkout.",
      },
      { property: "og:title", content: "Rapid Padel — Everything Padel. Nothing Ordinary." },
      {
        property: "og:description",
        content:
          "Rackets, court gear and clever essentials for padel players who want more from their game.",
      },
    ],
  }),
  component: Index,
});

function Index() {
  const { data: products = [], isLoading } = useQuery({
    queryKey: ["shopify-products"],
    queryFn: () => fetchProducts(50),
  });

  const { own, curated } = splitCatalog(products);

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />

      <section className="surface-court relative overflow-hidden">
        <img
          src="/img/hero-paddles.jpg"
          alt="Carbon padel rackets lit in green studio light"
          width={1600}
          height={1008}
          className="absolute inset-0 h-full w-full object-cover opacity-45"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/55 to-black/20" />
        <div className="relative mx-auto grid max-w-7xl gap-6 px-5 py-28 md:py-40">
          <span className="text-eyebrow text-accent">Rackets · Court gear · Accessories</span>
          <h1 className="max-w-3xl text-5xl leading-[0.92] uppercase text-white md:text-8xl">
            Everything padel.
            <br />
            <span className="text-accent">Nothing ordinary.</span>
          </h1>
          <p className="max-w-lg text-base text-white/85 md:text-lg">
            Rackets, gear, accessories and clever essentials for players who want more from their game.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Button variant="hero" size="lg" className="rounded-none" asChild>
              <a href="#all">Shop everything</a>
            </Button>
            <Button variant="outlineLight" size="lg" className="rounded-none font-display font-extrabold tracking-widest uppercase" asChild>
              <a href="#rapid-dropped">Explore new gear</a>
            </Button>
          </div>
        </div>
      </section>

      <BrandSplit />

      <CategoryGrid />

      <section className="border-y border-border bg-card">
        <div className="mx-auto grid max-w-7xl gap-6 px-5 py-10 sm:grid-cols-3">
          {[
            { icon: Truck, title: "Fast dispatch", copy: "Orders packed within one business day." },
            {
              icon: ShieldCheck,
              title: "Secure checkout",
              copy: "Payments handled safely and encrypted.",
            },
            { icon: Repeat, title: "Easy returns", copy: "14 days to swap unused gear." },
          ].map(({ icon: Icon, title, copy }) => (
            <div key={title} className="flex items-start gap-3">
              <Icon className="mt-0.5 h-5 w-5 shrink-0 text-foreground" />
              <div className="min-w-0">
                <p className="text-eyebrow">{title}</p>
                <p className="mt-1 text-sm text-muted-foreground">{copy}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <main id="all" className="mx-auto max-w-7xl px-5 py-20 md:py-28">
        {isLoading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-96 animate-pulse bg-muted" />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="border border-dashed p-16 text-center">
            <h2 className="text-2xl uppercase">No products yet</h2>
            <p className="mx-auto mt-2 max-w-md text-muted-foreground">
              Your store doesn't have any products yet. Tell me in chat what padel racket or accessory
              you want to sell and its price, and I'll add it.
            </p>
          </div>
        ) : (
          <div className="space-y-24 md:space-y-32">
            <ProductSection
              id="rapidpadel-products"
              eyebrow="Official brand"
              title="RapidPadel Products"
              subtitle="RapidPadel to you, for you"
              to="/rapidpadel-products"
              cta="Shop RapidPadel Products"
              items={own}
            />
            <ProductSection
              id="rapid-dropped"
              eyebrow="Curated selection"
              title="Rapid Dropped"
              subtitle="More gear. More choice."
              to="/rapid-dropped"
              cta="Shop Rapid Dropped"
              items={curated}
              showVendor
            />
          </div>
        )}
      </main>

      <SiteFooter />
    </div>
  );
}

function ProductSection({
  id,
  eyebrow,
  title,
  subtitle,
  to,
  cta,
  items,
  showVendor = false,
}: {
  id: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  to: "/rapidpadel-products" | "/rapid-dropped";
  cta: string;
  items: ShopifyProduct[];
  showVendor?: boolean;
}) {
  if (items.length === 0) return null;
  return (
    <section id={id} className="scroll-mt-24">
      <div className="mb-10 flex flex-wrap items-end justify-between gap-4 border-b border-border pb-4">
        <div>
          <span className="text-eyebrow text-muted-foreground">{eyebrow}</span>
          <h2 className="mt-2 text-3xl uppercase md:text-4xl">{title}</h2>
          <p className="mt-1 font-display text-sm font-extrabold uppercase tracking-widest text-muted-foreground">
            {subtitle}
          </p>
        </div>
        <Link
          to={to}
          className="text-eyebrow shrink-0 border-b border-foreground pb-1 transition-colors hover:text-accent"
        >
          {cta}
        </Link>
      </div>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {items.slice(0, 6).map((product) => (
          <ProductCard key={product.node.id} product={product} showVendor={showVendor} />
        ))}
      </div>
    </section>
  );
}
