import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import ownCard from "@/assets/card-rapid-products.jpg";
import droppedCard from "@/assets/card-rapid-dropped.jpg";

export function BrandSplit() {
  return (
    <section className="mx-auto max-w-7xl px-5 py-20 md:py-28">
      <div className="text-center">
        <span className="text-eyebrow text-accent">Choose your path</span>
        <h2 className="mt-3 text-4xl uppercase md:text-5xl">What are you here for?</h2>
      </div>

      <div className="mt-12 grid gap-6 lg:grid-cols-2">
        <Link
          to="/rapidpadel-products"
          className="group relative flex min-h-[26rem] flex-col justify-between overflow-hidden border border-accent/50 bg-court p-8 text-court-foreground transition-[box-shadow,border-color] duration-500 hover:border-accent hover:shadow-glow"
        >
          <img
            src={ownCard}
            alt="Rapid Padel branded racket, bag and accessories"
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover opacity-70 transition-transform duration-700 ease-out group-hover:scale-[1.04]"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/60 to-transparent" />
          <div className="relative">
            <h3 className="font-display text-3xl leading-none font-extrabold uppercase md:text-4xl">
              Rapid Padel
              <br />
              <span className="text-accent">Products</span>
            </h3>
            <p className="mt-4 max-w-xs text-sm opacity-85">
              Our own branded products. Premium rackets, accessories and gear designed by Rapid
              Padel.
            </p>
          </div>
          <span className="relative mt-8 inline-flex w-fit items-center gap-2 bg-accent px-6 py-3 font-display text-xs font-extrabold uppercase tracking-widest text-accent-foreground">
            Shop Rapid Padel Products
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </span>
        </Link>

        <Link
          to="/rapid-dropped"
          className="group relative flex min-h-[26rem] flex-col justify-between overflow-hidden border border-border bg-card p-8 transition-[box-shadow,border-color] duration-500 hover:border-foreground/60"
        >
          <img
            src={droppedCard}
            alt="Curated dropship padel gear and accessories"
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover opacity-70 transition-transform duration-700 ease-out group-hover:scale-[1.04]"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/60 to-transparent" />
          <div className="relative">
            <h3 className="font-display text-3xl leading-none font-extrabold uppercase md:text-4xl">
              Rapid
              <br />
              Dropped
            </h3>
            <p className="mt-4 max-w-xs text-sm opacity-85">
              Dropship products. Carefully selected gear and accessories shipped straight to you.
            </p>
          </div>
          <span className="relative mt-8 inline-flex w-fit items-center gap-2 border border-foreground px-6 py-3 font-display text-xs font-extrabold uppercase tracking-widest">
            Explore Rapid Dropped
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </span>
        </Link>
      </div>
    </section>
  );
}
