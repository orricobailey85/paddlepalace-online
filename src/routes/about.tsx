import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteHeader, SiteFooter } from "@/components/SiteChrome";
import { Button } from "@/components/ui/button";
import aboutCourt from "@/assets/about-court-green.jpg";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About Us — RapidPadel" },
      {
        name: "description",
        content:
          "The RapidPadel story: our official gear, our curated Rapid Dropped selection and Rapid Play — the platform connecting players, games and courts.",
      },
      { property: "og:title", content: "About Us — RapidPadel" },
      {
        property: "og:description",
        content: "Our story, our mission and the bigger vision for RapidPadel.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AboutPage,
});

const SECTIONS = [
  {
    title: "Our story",
    body: "RapidPadel started with a simple frustration: great padel gear was scattered across a dozen stores, and finding a game was even harder. We set out to build one brand that could do both — make the gear we wanted to play with, and connect the players around us.",
  },
  {
    title: "Why RapidPadel?",
    body: "We're players first. Every product is chosen or designed by people who are on court every week. No filler ranges, no unclear branding, no guesswork — just gear that performs and a shopping experience that respects your time.",
  },
  {
    title: "Our mission",
    body: "To become the home of padel — the place players go for equipment, discovery, courts, games and community, wherever they play.",
  },
  {
    title: "Our brand",
    body: "Performance, style, innovation, accessibility and community. Premium without being exclusive, bold without being loud, and always built around the player.",
  },
  {
    title: "RapidPadel Products",
    body: "Our official ecosystem: rackets, bags, grips and overgrips, protection, performance gear, accessories and apparel. Designed, tested and backed by us. Our gear, always developing.",
  },
  {
    title: "Rapid Dropped",
    body: "Our curated discovery section, where we sell carefully selected products from other brands, suppliers and manufacturers. Clearly separated from our own range so you always know exactly what you're buying. You saw it. We drop it.",
  },
  {
    title: "Rapid Play",
    body: "The platform we're building to connect players, games, courts, hosts and RapidPadel. Find a game, create a game, find a court, list your club or join our team and earn with us.",
  },
  {
    title: "The Rapid Standard",
    body: "Nothing gets listed unless we'd use it ourselves. We check build quality, real-world performance and value, we describe products honestly, and we back it with fast dispatch, secure checkout and support from people who play.",
  },
  {
    title: "The future",
    body: "More gear, more drops and a full Rapid Play network — player profiles, bookable courts, hosted games and opportunities for people who want to build padel in their community with us. Rapid Padel for all players.",
  },
];

function AboutPage() {
  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />

      <section className="relative overflow-hidden border-b border-border">
        <img
          src={aboutCourt}
          alt="Padel player on a floodlit night court"
          width={1600}
          height={700}
          className="absolute inset-0 h-full w-full object-cover opacity-50"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black via-black/75 to-transparent" />
        <div className="relative mx-auto max-w-7xl px-5 py-24 md:py-32">
          <span className="text-eyebrow text-accent">About us</span>
          <h1 className="mt-3 max-w-3xl text-5xl uppercase leading-[0.9] text-white md:text-7xl">
            BUILT FOR ALL PLAYERS.
            <br />
            DRIVEN BY <span className="text-accent">PASSION.</span>
          </h1>
        </div>
      </section>

      <main className="mx-auto max-w-5xl px-5 py-20 md:py-28">
        <div className="grid gap-14">
          {SECTIONS.map((s, i) => (
            <section key={s.title} className="grid gap-3 border-t border-border pt-8 first:border-t-0 first:pt-0 md:grid-cols-[auto_1fr] md:gap-10">
              <span className="text-eyebrow text-accent md:pt-2">{String(i + 1).padStart(2, "0")}</span>
              <div>
                <h2 className="text-3xl uppercase md:text-4xl">{s.title}</h2>
                <p className="mt-4 max-w-2xl text-muted-foreground">{s.body}</p>
              </div>
            </section>
          ))}
        </div>

        <div className="mt-16 flex flex-wrap gap-3">
          <Button variant="hero" size="lg" className="rounded-none" asChild>
            <Link to="/rapidpadel-products">Shop RapidPadel Products</Link>
          </Button>
          <Button variant="outline" size="lg" className="rounded-none" asChild>
            <Link to="/rapid-dropped">Explore Rapid Dropped</Link>
          </Button>
          <Button variant="outline" size="lg" className="rounded-none" asChild>
            <Link to="/rapid-play">Enter Rapid Play</Link>
          </Button>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
