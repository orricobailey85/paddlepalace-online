import { createFileRoute } from "@tanstack/react-router";
import { ShieldCheck, Award, Globe, Headphones, Truck, Lock, Star } from "lucide-react";
import heroRackets from "@/assets/hero-racket-approved.jpg";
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
            alt="Approved Rapid Padel carbon fibre racket with branded wrist strap"
            className="rp-hero-drift absolute inset-y-0 right-0 h-full w-full object-cover object-center"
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


      <section className="border-b border-border bg-card">
        <div className="mx-auto grid max-w-7xl gap-px bg-border px-5 py-16 sm:grid-cols-2 lg:grid-cols-3">
          {[
            { icon: Award, title: "Rapid quality", copy: "Designed and tested by players." },
            { icon: ShieldCheck, title: "Quality guaranteed", copy: "Performance you can trust." },
            { icon: Globe, title: "Global dropshipping", copy: "Tracked gear from trusted suppliers." },
            { icon: Truck, title: "Fast shipping", copy: "Clear delivery updates, worldwide." },
            { icon: Lock, title: "Secure payments", copy: "Protected checkout on every order." },
            { icon: Headphones, title: "Player support", copy: "Helpful support when you need it." },
          ].map(({ icon: Icon, title, copy }) => (
            <div key={title} className="flex min-h-36 gap-4 bg-card p-6">
              <span className="grid h-11 w-11 shrink-0 place-items-center border border-accent/40 bg-accent/10 text-accent"><Icon className="h-5 w-5" /></span>
              <div><h3 className="font-display text-lg font-extrabold uppercase">{title}</h3><p className="mt-2 text-sm text-muted-foreground">{copy}</p></div>
            </div>
          ))}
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

      <SiteFooter />
    </div>
  );
}
