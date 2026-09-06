import { createFileRoute } from "@tanstack/react-router";
import { ShieldCheck, Award, Globe, Headphones, Truck, Lock, Star, Users, Swords, Wallet, ShoppingBag, Timer, ArrowRight } from "lucide-react";
import heroRackets from "@/assets/hero-rackets-green.jpg";
import aboutCourt from "@/assets/about-court-green.jpg";

import { Button } from "@/components/ui/button";
import { SiteHeader, SiteFooter } from "@/components/SiteChrome";
import { BrandSplit } from "@/components/BrandSplit";
import { HeroDropScene } from "@/components/HeroDropScene";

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
  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />

      <section className="surface-court relative isolate min-h-[86vh] overflow-hidden">
        {/* Full-bleed racket / world-map imagery on the right half */}
        <div className="pointer-events-none absolute inset-0 -z-10">
          <img
            src={heroRackets}
            alt="Rapid Padel carbon fibre rackets floating above a glowing green world map"
            className="rp-hero-drift absolute inset-y-0 right-0 h-full w-full object-contain object-right lg:w-[62%]"
          />
          <div className="absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-background via-background to-transparent lg:w-[46%]" />
          <div className="absolute inset-0 bg-background/45 lg:hidden" />
        </div>

        <HeroDropScene />

        <div className="rp-par-text relative z-10 mx-auto grid min-h-[86vh] max-w-7xl items-center gap-10 px-5 py-16 md:py-20 lg:grid-cols-[1fr_1.15fr]">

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
                <Link to="/rapid-earn">Enter Rapid Earn</Link>
              </Button>
            </div>

            <div className="pt-2">
              <p className="text-eyebrow opacity-70">Trusted by players everywhere</p>
              <div className="mt-2 flex items-center gap-2 text-accent">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="h-5 w-5 fill-current" />
                ))}
                <span className="ml-1 font-display text-sm font-extrabold text-foreground">{"\n"}</span>
              </div>
            </div>
          </div>

          <div className="hidden lg:block" aria-hidden="true" />


        </div>
      </section>

      <section className="border-y border-border bg-background">
        <div className="mx-auto max-w-7xl px-5 py-20 md:py-24">
          <span className="text-eyebrow text-accent">The Rapid Padel ecosystem</span>
          <h2 className="mt-3 text-4xl uppercase leading-[0.95] md:text-5xl">
            Find. Play. Earn. Shop.
          </h2>
          <p className="mt-4 max-w-xl text-sm text-muted-foreground md:text-base">
            Everything happens in one place — find a player near you, get on court, earn from your
            game, and shop official gear and limited weekly drops.
          </p>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
            {[
              {
                icon: Users,
                title: "Find",
                copy: "Browse approved players by province, court, date and level.",
                to: "/rapid-earn/players" as const,
                cta: "Browse players",
              },
              {
                icon: Swords,
                title: "Play",
                copy: "Book an open slot at a court near you and get on court.",
                to: "/rapid-earn/players" as const,
                cta: "Book a game",
              },
              {
                icon: Wallet,
                title: "Earn",
                copy: "Create a player profile, set your rate and get paid to play.",
                to: "/rapid-earn/create-profile" as const,
                cta: "Become a player",
              },
              {
                icon: ShoppingBag,
                title: "Shop",
                copy: "Official Rapid Padel rackets, court gear and accessories.",
                to: "/rapidpadel-products" as const,
                cta: "Shop products",
              },
              {
                icon: Timer,
                title: "Rapid Drops",
                copy: "A new limited release every week — here today, gone tomorrow.",
                to: "/rapid-dropped" as const,
                cta: "See this week's drops",
              },
            ].map(({ icon: Icon, title, copy, to, cta }) => (
              <Link
                key={title}
                to={to}
                className="group flex flex-col gap-3 border border-border bg-card p-6 transition-[transform,border-color,box-shadow] duration-300 hover:-translate-y-1 hover:border-accent/60 hover:shadow-glow"
              >
                <span className="grid h-11 w-11 place-items-center border border-accent/40 bg-accent/10 text-accent">
                  <Icon className="h-5 w-5" />
                </span>
                <h3 className="font-display text-xl font-extrabold uppercase leading-none">{title}</h3>
                <p className="text-sm text-muted-foreground">{copy}</p>
                <span className="text-eyebrow mt-auto inline-flex items-center gap-2 pt-3 text-accent">
                  {cta} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden border-b border-border bg-card">
        <div className="pointer-events-none absolute -right-32 top-1/2 h-[28rem] w-[28rem] -translate-y-1/2 rounded-full border border-accent/20 bg-accent/5 blur-[2px]" />
        <div className="pointer-events-none absolute -right-24 top-1/2 h-[20rem] w-[20rem] -translate-y-1/2 rounded-full border border-accent/30" />
        <div className="relative mx-auto grid max-w-7xl gap-8 px-5 py-20 md:grid-cols-2 md:py-24">
          <div className="flex gap-4">
            <span className="grid h-12 w-12 shrink-0 place-items-center border border-accent/40 bg-accent/10 text-accent">
              <Award className="h-6 w-6" />
            </span>
            <div>
              <h3 className="font-display text-2xl font-extrabold uppercase">Rapid quality</h3>
              <p className="mt-2 max-w-md text-sm text-muted-foreground md:text-base">
                Every Rapid Padel racket and piece of court gear is built and tested by players, for
                players — carbon faces, honest specs and performance you can feel from the first serve.
              </p>
            </div>
          </div>
          <div className="flex gap-4">
            <span className="grid h-12 w-12 shrink-0 place-items-center border border-accent/40 bg-accent/10 text-accent">
              <Globe className="h-6 w-6" />
            </span>
            <div>
              <h3 className="font-display text-2xl font-extrabold uppercase">Global dropshipping</h3>
              <p className="mt-2 max-w-md text-sm text-muted-foreground md:text-base">
                Our worldwide supply network ships the best padel products straight to your door —
                fast, tracked and reliable, wherever your home court is.
              </p>
            </div>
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

      <SiteFooter />
    </div>
  );
}
