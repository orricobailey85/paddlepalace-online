import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Bell, LayoutDashboard, UserRound } from "lucide-react";
import { SiteHeader, SiteFooter } from "@/components/SiteChrome";
import { ComingSoonNote } from "@/components/PlayUI";
import { RapidPlayHero } from "@/components/RapidPlayHero";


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
    emoji: "💰",
    title: "I want to earn",
    copy: "Create your Rapid Player Profile, set your availability and rate, and get booked by players near you.",
    cta: "Play & earn",
    to: "/rapid-play/earn",
  },
] as const;

function RapidPlayLanding() {
  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />

      <RapidPlayHero />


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
      </main>

      <SiteFooter />
    </div>
  );
}
