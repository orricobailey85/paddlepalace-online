import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import brandImage from "@/assets/rapid-padel-brand.png.asset.json";

export function BrandSplit() {
  return (
    <section className="mx-auto max-w-7xl px-5 py-20 md:py-28">
      <div className="grid gap-4 lg:grid-cols-2">
        <Link
          to="/rapidpadel-products"
          className="group relative flex min-h-[26rem] flex-col justify-end overflow-hidden border border-accent/40 bg-court p-8 text-court-foreground transition-[box-shadow,border-color] duration-500 hover:border-accent hover:shadow-glow"
        >
          <img
            src={brandImage.url}
            alt="Rapid Padel branded rackets"
            loading="lazy"
            width={1280}
            height={1225}
            className="absolute inset-0 h-full w-full object-cover opacity-60 transition-transform duration-700 ease-out group-hover:scale-[1.04]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 to-black/10" />
          <div className="relative">
            <span className="text-eyebrow text-accent">Official brand</span>
            <h3 className="mt-3 font-display text-3xl leading-none font-extrabold uppercase md:text-4xl">
              RapidPadel Products
            </h3>
            <p className="mt-2 font-display text-sm font-extrabold uppercase tracking-widest text-accent">
              RapidPadel to you, for you
            </p>
            <p className="mt-3 max-w-sm text-sm opacity-85">
              Official Rapid Padel products designed for players who want to elevate their game.
            </p>
            <span className="mt-6 inline-flex items-center gap-2 border-b border-accent pb-1 font-display text-sm font-extrabold uppercase tracking-widest">
              Shop RapidPadel Products
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </span>
          </div>
        </Link>

        <Link
          to="/rapid-dropped"
          className="group relative flex min-h-[26rem] flex-col justify-end overflow-hidden border border-accent/25 bg-card p-8 transition-[box-shadow,border-color] duration-500 hover:border-accent hover:shadow-glow"
        >
          <img
            src="/img/cat-court-gear.jpg"
            alt="Curated padel gear from selected brands"
            loading="lazy"
            width={1024}
            height={1280}
            className="absolute inset-0 h-full w-full object-cover opacity-30 transition-transform duration-700 ease-out group-hover:scale-[1.04]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-card via-card/85 to-card/30" />
          <div className="relative">
            <span className="text-eyebrow text-muted-foreground">Curated selection</span>
            <h3 className="mt-3 font-display text-3xl leading-none font-extrabold uppercase md:text-4xl">
              Rapid Dropped
            </h3>
            <p className="mt-2 font-display text-sm font-extrabold uppercase tracking-widest text-muted-foreground">
              More gear. More choice.
            </p>
            <p className="mt-3 max-w-sm text-sm text-muted-foreground">
              A curated collection of quality padel products from selected brands and suppliers.
            </p>
            <span className="mt-6 inline-flex items-center gap-2 border-b border-accent pb-1 text-accent font-display text-sm font-extrabold uppercase tracking-widest">
              Shop Rapid Dropped
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </span>
          </div>
        </Link>
      </div>
    </section>
  );
}
