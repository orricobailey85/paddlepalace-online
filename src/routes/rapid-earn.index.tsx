import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, BadgeCheck, Banknote, CircleCheck, Search, Trophy, UserRound } from "lucide-react";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { Button } from "@/components/ui/button";
import { PlayPageShell } from "@/components/PlayUI";

export const Route = createFileRoute("/rapid-earn/")({
  head: () => ({ meta: [
    { title: "Rapid Earn — Get Booked. Get Paid." },
    { name: "description", content: "Create a verified Rapid Padel profile, accept games, build your reputation and earn through padel." },
    { property: "og:title", content: "Rapid Earn — Get Booked. Get Paid." },
    { property: "og:description", content: "Turn your game into an opportunity with Rapid Padel." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ]}),
  component: RapidEarnPage,
});

const STEPS = [
  { icon: UserRound, title: "Create your profile", copy: "Build a verified Rapid Padel profile with your game, location and availability." },
  { icon: Search, title: "Get discovered", copy: "Players find you by city, court, playing level, style, availability and rating." },
  { icon: CircleCheck, title: "Accept games", copy: "Review each game request and proposed price. You decide whether to accept or decline." },
  { icon: BadgeCheck, title: "Play", copy: "Meet at the selected court and complete the agreed game." },
  { icon: Banknote, title: "Earn", copy: "Complete the game and receive the agreed payment." },
  { icon: Trophy, title: "Build your rating", copy: "Completed games and genuine reviews strengthen your player level and reputation." },
];

function RapidEarnPage() {
  return <div className="min-h-screen bg-background">
    <SiteHeader />
    <PlayPageShell eyebrow="Rapid Earn" title="Get booked. Get paid." description="Create your Rapid Padel Player Profile, set your availability and let other players book you to play. Turn your game into an opportunity to earn.">
      <div className="grid gap-3 sm:grid-cols-3">
        <Button asChild size="lg"><Link to="/rapid-earn/create-profile">Become a Rapid Player <ArrowRight className="h-4 w-4" /></Link></Button>
        <Button asChild size="lg" variant="outline"><Link to="/rapid-earn/players">Browse players</Link></Button>
        <Button asChild size="lg" variant="outline"><Link to="/rapid-earn/bookings">My game offers</Link></Button>
      </div>

      <section className="mt-20">
        <p className="text-eyebrow text-accent">How earning works</p>
        <h2 className="mt-3 max-w-3xl text-4xl uppercase md:text-6xl">From profile to paid game.</h2>
        <div className="mt-10 grid gap-px bg-border sm:grid-cols-2 lg:grid-cols-3">
          {STEPS.map(({ icon: Icon, title, copy }, index) => <article key={title} className="min-h-64 bg-card p-6 md:p-8">
            <div className="flex items-center justify-between"><span className="font-display text-4xl font-extrabold text-accent">0{index + 1}</span><Icon className="h-6 w-6 text-accent" /></div>
            <h3 className="mt-10 font-display text-xl font-extrabold uppercase">{title}</h3>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{copy}</p>
          </article>)}
        </div>
      </section>

      <section className="mt-20 border-y border-border py-12 md:flex md:items-center md:justify-between">
        <div><p className="text-eyebrow text-accent">One connected player network</p><h2 className="mt-3 max-w-2xl text-3xl uppercase md:text-5xl">Discover. Offer. Play. Build your reputation.</h2></div>
        <Button asChild className="mt-6 md:mt-0"><Link to="/rapid-earn/players">Meet the Rapid Players</Link></Button>
      </section>
    </PlayPageShell>
    <SiteFooter />
  </div>;
}
