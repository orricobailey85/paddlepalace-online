import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ShieldCheck, Award, Globe, Headphones } from "lucide-react";
import heroRacket from "@/assets/hero-racket-blue.jpg";
import aboutCourt from "@/assets/about-court-dark.jpg";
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
        <div className="pointer-events-none absolute -right-32 top-1/2 h-[42rem] w-[42rem] -translate-y-1/2 rounded-full bg-accent/20 blur-[140px]" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 py-20 md:py-28 lg:grid-cols-[1.05fr_1fr] lg:gap-8">
          <div className="grid gap-6">
            <span className="text-eyebrow text-accent">Rackets · Court gear · Accessories</span>
            <h1 className="text-5xl leading-[0.9] uppercase md:text-7xl xl:text-8xl">
              Our gear.
              <br />
              <span className="text-accent">Your game.</span>
              <br />
              Anywhere.
            </h1>
            <p className="max-w-lg text-base opacity-80 md:text-lg">
              Rackets, gear, accessories and clever essentials for players who want more from their
              game.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Button variant="hero" size="lg" className="rounded-none" asChild>
                <a href="#all">Shop everything</a>
              </Button>
              <Button
                variant="outlineLight"
                size="lg"
                className="rounded-none font-display font-extrabold tracking-widest uppercase"
                asChild
              >
                <a href="#rapid-dropped">Explore new gear</a>
              </Button>
            </div>
          </div>
          <div className="relative">
            <img
              src={heroRacket}
              alt="Rapid Padel carbon fibre rackets lit with electric blue rim light"
              width={1200}
              height={1200}
              className="relative mx-auto w-full max-w-xl object-contain drop-shadow-[0_30px_80px_rgba(40,110,255,0.35)]"
            />
          </div>
        </div>
      </section>

      <section className="border-y border-border bg-card">
        <div className="mx-auto grid max-w-7xl gap-8 px-5 py-10 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: Award, title: "Premium quality", copy: "Gear tested by players, built to last." },
            { icon: Globe, title: "Global dropshipping", copy: "Shipped worldwide from our network." },
            { icon: ShieldCheck, title: "Secure payments", copy: "Encrypted, protected checkout." },
            { icon: Headphones, title: "Player support", copy: "Real advice from padel players." },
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

      <BrandSplit />

      <section className="relative overflow-hidden border-y border-border">
        <img
          src={aboutCourt}
          alt="Padel players competing on a floodlit indoor court"
          loading="lazy"
          width={1600}
          height={912}
          className="absolute inset-0 h-full w-full object-cover opacity-45"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-background via-background/85 to-background/30" />
        <div className="relative mx-auto max-w-7xl px-5 py-24 md:py-32">
          <span className="text-eyebrow text-accent">About us</span>
          <h2 className="mt-3 max-w-2xl text-4xl uppercase leading-[0.95] md:text-6xl">
            Built for players.
            <br />
            <span className="text-accent">Driven by passion.</span>
          </h2>
          <p className="mt-5 max-w-xl text-muted-foreground">
            Rapid Padel is a modern padel brand for players who care how the ball comes off the face.
            We design our own gear and curate the rest — so you never have to shop across five sites
            to kit yourself out.
          </p>
          <Button variant="outline" size="lg" className="mt-8 rounded-none" asChild>
            <Link to="/about">Our story</Link>
          </Button>
        </div>
      </section>

      <CategoryGrid />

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
