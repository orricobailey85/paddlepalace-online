import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Bell, LayoutDashboard, UserRound } from "lucide-react";
import { SiteHeader, SiteFooter } from "@/components/SiteChrome";
import { ComingSoonNote } from "@/components/PlayUI";

export const Route = createFileRoute("/rapid-play/")({
  head: () => ({
    meta: [
      { title: "Rapid Play — Play. Find. Earn. Connect." },
      {
        name: "description",
        content:
          "Rapid Play connects padel players, games, courts and hosts. Find a game, create a game, find a court or join the RapidPadel network.",
      },
      { property: "og:title", content: "Rapid Play — Play. Find. Earn. Connect." },
      {
        property: "og:description",
        content: "The RapidPadel platform connecting players, games, courts and opportunities.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: RapidPlayLanding,
});

const OPTIONS = [
  {
    emoji: "🏓",
    title: "I want to play",
    copy: "Create a player profile, find players and games near you, and join social or competitive matches.",
    cta: "Find a game",
    to: "/rapid-play/play",
  },
  {
    emoji: "👥",
    title: "I need players",
    copy: "Already have a court booked? Post your game, set the level and fill your empty spaces.",
    cta: "Create a game",
    to: "/rapid-play/create-game",
  },
  {
    emoji: "💰",
    title: "I want to earn",
    copy: "Become a RapidPadel game host, ambassador, representative or team member.",
    cta: "Join RapidPadel",
    to: "/rapid-play/earn",
  },
  {
    emoji: "🏟️",
    title: "I need a court",
    copy: "Search courts by location, view facilities, pricing and availability — or list your own club.",
    cta: "Find a court",
    to: "/rapid-play/courts",
  },
] as const;

function RapidPlayLanding() {
  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />

      <section className="surface-court relative overflow-hidden border-b border-white/10">
        <div className="pointer-events-none absolute -right-32 top-1/2 h-[28rem] w-[28rem] -translate-y-1/2 rounded-full bg-accent/15 blur-[120px]" />
        <div className="relative mx-auto grid max-w-7xl gap-5 px-5 py-20 md:py-28">
          <span className="text-eyebrow text-accent">The RapidPadel platform</span>
          <h1 className="max-w-4xl text-5xl leading-[0.9] uppercase md:text-7xl">
            Play. Find. <span className="text-accent">Earn.</span> Connect.
          </h1>
          <p className="max-w-xl text-sm opacity-80 md:text-base">
            Rapid Play connects the entire padel community — players, games, courts, hosts and
            RapidPadel — in one place.
          </p>
          <div className="text-eyebrow mt-2 flex flex-wrap items-center gap-3 opacity-70">
            {["Players", "Games", "Courts", "Hosts", "RapidPadel"].map((s, i) => (
              <span key={s} className="flex items-center gap-3">
                {s}
                {i < 4 ? <ArrowRight className="h-3.5 w-3.5 text-accent" /> : null}
              </span>
            ))}
          </div>
        </div>
      </section>

      <main className="mx-auto max-w-7xl px-5 py-20 md:py-24">
        <div className="grid gap-6 md:grid-cols-2">
          {OPTIONS.map((o) => (
            <Link
              key={o.title}
              to={o.to}
              className="group flex min-h-[18rem] flex-col justify-between border border-border bg-card p-8 transition-[border-color,box-shadow,transform] duration-500 hover:-translate-y-1 hover:border-accent/70 hover:shadow-glow"
            >
              <div>
                <span className="text-3xl">{o.emoji}</span>
                <h2 className="mt-4 font-display text-2xl font-extrabold uppercase leading-none md:text-3xl">
                  {o.title}
                </h2>
                <p className="mt-3 max-w-sm text-sm text-muted-foreground">{o.copy}</p>
              </div>
              <span className="mt-8 inline-flex w-fit items-center gap-2 bg-accent px-6 py-3 font-display text-xs font-extrabold uppercase tracking-widest text-accent-foreground">
                {o.cta}
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </span>
            </Link>
          ))}
        </div>

        <section className="mt-20">
          <div className="mb-8 border-b border-border pb-4">
            <span className="text-eyebrow text-accent">Your Rapid Play</span>
            <h2 className="mt-2 text-3xl uppercase md:text-4xl">Dashboard preview</h2>
          </div>
          <div className="grid gap-6 lg:grid-cols-3">
            {[
              {
                icon: UserRound,
                title: "Player profile",
                copy: "Skill level, preferred position, home courts and match history.",
              },
              {
                icon: LayoutDashboard,
                title: "My games & courts",
                copy: "Games you created, games you joined and your saved courts.",
              },
              {
                icon: Bell,
                title: "Notifications",
                copy: "Game invites, spaces filled, court confirmations and RapidPadel news.",
              },
            ].map(({ icon: Icon, title, copy }) => (
              <div key={title} className="border border-border bg-card p-6">
                <span className="grid h-10 w-10 place-items-center border border-accent/40 bg-accent/10 text-accent">
                  <Icon className="h-5 w-5" />
                </span>
                <p className="text-eyebrow mt-4">{title}</p>
                <p className="mt-2 text-sm text-muted-foreground">{copy}</p>
              </div>
            ))}
          </div>
          <ComingSoonNote>
            Accounts, bookings and payments are not live yet. These screens show the structure Rapid
            Play will run on once the platform is connected.
          </ComingSoonNote>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
