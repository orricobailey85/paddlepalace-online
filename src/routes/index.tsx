import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ShieldCheck, Award, Globe, Headphones, Truck, Lock, Star } from "lucide-react";
import heroRackets from "@/assets/hero-rackets-green.jpg";
import aboutCourt from "@/assets/about-court-green.jpg";

import { Button } from "@/components/ui/button";
import { SiteHeader, SiteFooter } from "@/components/SiteChrome";
import { ProductCard } from "@/components/ProductCard";
import { BrandSplit } from "@/components/BrandSplit";
import { fetchProducts, type ShopifyProduct } from "@/lib/shopify";
import { splitCatalog } from "@/lib/catalog";
import { Link } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Rapid Padel — Rackets, Court Gear & Accessories" },
      {
        name: "description",
        content:
          "Rackets, court gear and clever essentials for padel players who want more from their game. Fast shipping, secure checkout.",
      },
      { property: "og:title", content: "Rapid Padel — Rackets, Court Gear & Accessories" },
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
        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-5 py-16 md:py-20 lg:grid-cols-[1fr_1.15fr]">
          <div className="grid gap-6">
            <h1 className="text-5xl leading-[0.88] uppercase md:text-7xl">
              Our game.
              <br />
              <span className="text-accent">Our gear.</span>
              <br />
              Your game.
            </h1>
            <p className="max-w-md text-sm opacity-80 md:text-base">
              Premium padel rackets and gear built by Rapid Padel.
              <br />
              Plus the best dropship products.
              <br />
              Everything you need. All in one place.
            </p>

            <div className="flex flex-wrap gap-8 pt-1">
              {[
                { icon: Award, title: "Rapid quality", copy: "Built for performance." },
                { icon: Globe, title: "Global dropshipping", copy: "Fast, reliable, worldwide." },
              ].map(({ icon: Icon, title, copy }) => (
                <div key={title} className="flex items-center gap-3">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-accent/60 text-accent">
                    <Icon className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-eyebrow">{title}</p>
                    <p className="mt-0.5 text-xs opacity-70">{copy}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <Button variant="hero" size="lg" className="rounded-none" asChild>
                <Link to="/rapidpadel-products">Shop RapidPadel Products</Link>
              </Button>
              <Button
                variant="outlineLight"
                size="lg"
                className="rounded-none font-display font-extrabold tracking-widest uppercase"
                asChild
              >
                <Link to="/rapid-play">Enter Rapid Play</Link>
              </Button>
            </div>

            <div className="pt-2">
              <p className="text-eyebrow opacity-70">Trusted by players everywhere</p>
              <div className="mt-2 flex items-center gap-2 text-accent">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="h-5 w-5 fill-current" />
                ))}
                <span className="ml-1 font-display text-sm font-extrabold text-foreground">4.9/5</span>
              </div>
            </div>
          </div>

          <div className="relative">
            <img
              src={heroRackets}
              alt="Rapid Padel carbon fibre rackets floating above a glowing green world map"
              width={1400}
              height={1100}
              className="relative mx-auto w-full object-contain"
            />
          </div>
        </div>
      </section>

      <BrandSplit />

      <section className="relative overflow-hidden border-y border-border">
        <img
          src={aboutCourt}
          alt="Padel player silhouetted on a floodlit night court"
          loading="lazy"
          width={1600}
          height={700}
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black via-black/80 to-transparent" />
        <div className="pointer-events-none absolute -left-40 top-1/2 h-[30rem] w-[30rem] -translate-y-1/2 rounded-full bg-accent/15 blur-[120px]" />
        <div className="relative mx-auto max-w-7xl px-5 py-24 md:py-28">
          <span className="text-eyebrow text-accent">About us</span>
          <h2 className="mt-3 max-w-2xl text-4xl uppercase leading-[0.95] md:text-5xl">
            Built for players.
            <br />
            Driven by <span className="text-accent">passion.</span>
          </h2>
          <p className="mt-5 max-w-md text-sm text-muted-foreground md:text-base">
            Rapid Padel was created for players who live the game. We design high-performance padel
            gear that combines innovation, style and durability. Through Rapid Dropped, we also bring
            you the best dropship products from around the world. One mission: elevate your game.
          </p>
          <Button variant="outline" size="lg" className="mt-8 rounded-none" asChild>
            <Link to="/about">Learn more</Link>
          </Button>
        </div>
      </section>

      <section className="border-y border-border bg-card">
        <div className="mx-auto grid max-w-7xl gap-8 px-5 py-10 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: ShieldCheck, title: "Quality guaranteed", copy: "Performance you can trust." },
            { icon: Truck, title: "Fast shipping", copy: "Worldwide delivery." },
            { icon: Lock, title: "Secure payments", copy: "Safe & encrypted checkout." },
            { icon: Headphones, title: "Player support", copy: "We're here for you." },
          ].map(({ icon: Icon, title, copy }) => (
            <div key={title} className="flex items-start gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center border border-accent/40 bg-accent/10 text-accent">
                <Icon className="h-5 w-5" />
              </span>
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
