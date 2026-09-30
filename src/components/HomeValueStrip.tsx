import { Link } from "@tanstack/react-router";
import { ArrowRight, ShoppingBag, Package, Banknote } from "lucide-react";

const LINKS = [
  {
    to: "/rapidpadel-products",
    icon: ShoppingBag,
    title: "RapidPadel Products",
    copy: "Our official gear.",
  },
  {
    to: "/rapid-dropped",
    icon: Package,
    title: "Rapid Dropped",
    copy: "This week's limited drops.",
  },
  {
    to: "/rapid-earn",
    icon: Banknote,
    title: "Rapid Earn",
    copy: "Get booked. Get paid.",
  },
] as const;

export function HomeValueStrip() {
  return (
    <section aria-label="Explore Rapid Padel" className="border-b border-border bg-card/50">
      <div className="mx-auto grid max-w-7xl divide-y divide-border sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        {LINKS.map(({ icon: Icon, title, copy, to }) => (
          <Link
            key={to}
            to={to}
            className="group flex items-center gap-4 px-6 py-6 transition-colors duration-300 hover:bg-accent/5 focus-visible:bg-accent/5 focus-visible:outline-none"
          >
            <span className="grid h-11 w-11 shrink-0 place-items-center border border-accent/40 bg-accent/10 text-accent transition-colors duration-300 group-hover:border-accent">
              <Icon className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="min-w-0">
              <span className="block font-display text-sm font-extrabold uppercase tracking-widest">
                {title}
              </span>
              <span className="mt-0.5 block text-xs text-muted-foreground">{copy}</span>
            </span>
            <ArrowRight
              aria-hidden="true"
              className="ml-auto h-4 w-4 shrink-0 -translate-x-1 text-accent opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100"
            />
          </Link>
        ))}
      </div>
    </section>
  );
}
