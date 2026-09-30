import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import ownCard from "@/assets/card-rapid-products.jpg";
import droppedCard from "@/assets/card-rapid-dropped.jpg";
import courtImage from "@/assets/about-court-green.jpg";

const PILLARS = [
  {
    index: "01",
    to: "/rapidpadel-products",
    image: ownCard,
    alt: "Rapid Padel branded racket, bag and accessories",
    title: (
      <>
        RapidPadel
        <br />
        <span className="text-accent">Products</span>
      </>
    ),
    tagline: "Our gear. Your game.",
    copy: "Official rackets, bags and performance gear — designed and tested by players.",
    cta: "Shop RapidPadel Products",
  },
  {
    index: "02",
    to: "/rapid-dropped",
    image: droppedCard,
    alt: "Curated padel gear selected by Rapid Padel",
    title: (
      <>
        Rapid
        <br />
        <span className="text-accent">Dropped</span>
      </>
    ),
    tagline: "You saw it. We dropped it.",
    copy: "Hand-picked gear from across the market, released every week.",
    cta: "Explore Rapid Dropped",
  },
  {
    index: "03",
    to: "/rapid-earn",
    image: courtImage,
    alt: "Padel players on a floodlit court",
    title: (
      <>
        Rapid
        <br />
        <span className="text-accent">Earn</span>
      </>
    ),
    tagline: "Get booked. Get paid.",
    copy: "Turn your game into income — set your availability and get booked to play.",
    cta: "Become a Rapid Player",
  },
] as const;

export function BrandSplit() {
  return (
    <section className="mx-auto max-w-7xl px-5 py-20 md:py-28">
      <div className="text-center">
        <span className="text-eyebrow text-accent">Three pillars</span>
        <h2 className="mt-3 text-4xl uppercase md:text-5xl">What are you here for?</h2>
      </div>

      <div className="mt-12 grid gap-6 lg:grid-cols-3">
        {PILLARS.map((p) => (
          <Link
            key={p.index}
            to={p.to}
            className="group relative flex min-h-[26rem] flex-col justify-between overflow-hidden border border-border bg-court p-8 text-court-foreground transition-[box-shadow,border-color,transform] duration-500 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring hover:-translate-y-1 hover:border-accent hover:shadow-glow"
          >
            <img
              src={p.image}
              alt={p.alt}
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover opacity-55 transition-[transform,opacity] duration-700 ease-out group-hover:scale-[1.06] group-hover:opacity-70"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/75 to-black/30" />
            <div className="relative">
              <span className="text-eyebrow text-accent/80">{p.index}</span>
              <h3 className="mt-3 font-display text-3xl leading-none font-extrabold uppercase md:text-4xl">
                {p.title}
              </h3>
              <p className="text-eyebrow mt-3 text-accent">{p.tagline}</p>
              <p className="mt-3 max-w-xs text-sm leading-relaxed opacity-90">{p.copy}</p>
            </div>
            <span className="relative mt-8 inline-flex w-fit items-center gap-2 bg-accent px-6 py-3 font-display text-xs font-extrabold uppercase tracking-widest text-accent-foreground transition-transform duration-300 group-hover:-translate-y-0.5">
              {p.cta}
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
