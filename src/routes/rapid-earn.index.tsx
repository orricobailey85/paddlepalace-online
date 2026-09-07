import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BadgeCheck,
  CalendarCheck,
  ShieldCheck,
  Star,
  Wallet,
  Flag,
  Receipt,
  Lock,
  MessageSquare,
} from "lucide-react";
import { SiteHeader, SiteFooter } from "@/components/SiteChrome";
import { ComingSoonNote } from "@/components/PlayUI";
import { useQuery } from "@tanstack/react-query";
import { PlayerPhoto, RatingBadge, ApprovedBadge, availabilitySummary } from "@/components/PlayerUI";
import { RATING_LEVELS } from "@/lib/players";
import { averageRating, fetchApprovedPlayers, formatRand } from "@/lib/marketplace";
import courtImage from "@/assets/play-scene-earn.jpg";

export const Route = createFileRoute("/rapid-earn/")({
  head: () => ({
    meta: [
      { title: "Play Padel. Get Booked. Earn. — RapidPadel Player Network" },
      {
        name: "description",
        content:
          "Create your RapidPadel Player Profile, set your availability and booking rate, get discovered by players near you and earn from every confirmed game.",
      },
      { property: "og:title", content: "Play Padel. Get Booked. Earn. — RapidPadel Player Network" },
      {
        property: "og:description",
        content:
          "A premium padel player marketplace: build your profile, get booked by players near you and earn.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: EarnPage,
});

const STEPS = [
  { n: "01", title: "Join RapidPadel", copy: "Create your free RapidPadel account." },
  {
    n: "02",
    title: "Build your profile",
    copy: "Add your playing level, location, availability, playing style, photo and booking rate.",
  },
  {
    n: "03",
    title: "Get discovered",
    copy: "Players searching for someone to play with find your profile by location, skill level and availability.",
  },
  {
    n: "04",
    title: "Get booked & earn",
    copy: "Accept bookings, play the game and earn money through your RapidPadel profile.",
  },
];

const TRUST = [
  { icon: BadgeCheck, label: "Verified player", copy: "ID and contact details confirmed before a profile goes live." },
  { icon: CalendarCheck, label: "Verified games", copy: "Both players confirm the game before it counts." },
  { icon: MessageSquare, label: "Player reviews", copy: "Honest reviews only from completed, verified bookings." },
  { icon: Flag, label: "Report player", copy: "One tap to report conduct issues to the RapidPadel team." },
  { icon: Receipt, label: "Booking history", copy: "Every booking, payment and cancellation is logged." },
  { icon: Lock, label: "Secure payments", copy: "Payments are held securely and released after the game." },
];

function Section({
  eyebrow,
  title,
  children,
  className = "",
}: {
  eyebrow: string;
  title: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={`mx-auto max-w-7xl px-5 py-16 md:py-20 ${className}`}>
      <span className="text-eyebrow text-accent">{eyebrow}</span>
      <h2 className="mt-3 max-w-3xl text-3xl uppercase leading-[0.95] md:text-5xl">{title}</h2>
      <div className="mt-10">{children}</div>
    </section>
  );
}

function EarnPage() {
  const { data: approved = [] } = useQuery({
    queryKey: ["approved-players"],
    queryFn: fetchApprovedPlayers,
  });
  const featured = approved[0] ?? null;

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />

      {/* HERO */}
      <section className="surface-court relative isolate overflow-hidden border-b border-white/10">
        <img
          src={courtImage}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover opacity-25"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-background via-background/90 to-background/40" />
        <div className="pointer-events-none absolute -right-32 top-1/2 h-[28rem] w-[28rem] -translate-y-1/2 rounded-full bg-accent/15 blur-[130px]" />
        <div className="relative mx-auto max-w-7xl px-5 py-20 md:py-28">
          <p className="text-eyebrow mt-6 text-accent">The RapidPadel Player Network</p>
          <h1 className="mt-3 max-w-4xl text-4xl uppercase leading-[0.9] md:text-7xl">
            Play padel.
            <br />
            Get booked. <span className="text-accent">Earn.</span>
          </h1>
          <p className="mt-6 max-w-xl text-sm opacity-80 md:text-base">
            Turn your passion for padel into an opportunity to earn. Create your RapidPadel Player
            Profile, make yourself available and let other players book you for games.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              to="/rapid-earn/create-profile"
              className="inline-flex items-center gap-2 rounded-full bg-accent px-7 py-4 font-display text-xs font-extrabold uppercase tracking-widest text-accent-foreground transition-transform hover:translate-x-0.5"
            >
              Create your player profile
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/rapid-earn/players"
              className="inline-flex items-center gap-2 rounded-full border border-foreground/40 px-7 py-4 font-display text-xs font-extrabold uppercase tracking-widest transition-colors hover:border-accent hover:text-accent"
            >
              Browse players
            </Link>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <Section eyebrow="How it works" title="From first game to first payout">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s) => (
            <div
              key={s.n}
              className="group rounded-2xl border border-border bg-card p-6 transition-[transform,border-color] duration-300 hover:-translate-y-1 hover:border-accent/60"
            >
              <p className="font-display text-4xl font-extrabold leading-none text-accent/40 transition-colors group-hover:text-accent">
                {s.n}
              </p>
              <p className="mt-4 font-display text-lg font-extrabold uppercase leading-none">{s.title}</p>
              <p className="mt-3 text-sm text-muted-foreground">{s.copy}</p>
            </div>
          ))}
        </div>
      </Section>

      {/* PROFILE PREVIEW */}
      <section className="border-y border-border bg-card/40">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 py-16 md:py-20 lg:grid-cols-[1fr_1fr]">
          <div>
            <span className="text-eyebrow text-accent">Create your player profile</span>
            <h2 className="mt-3 text-3xl uppercase leading-[0.95] md:text-5xl">
              Your profile is your <span className="text-accent">shopfront</span>
            </h2>
            <p className="mt-5 max-w-md text-sm text-muted-foreground md:text-base">
              Photo, Rapid ID, location, level, Rapid Rating, playing style, availability, booking
              price, games played, wins, reviews and verification status — everything a player needs
              to choose you with confidence.
            </p>
            <Link
              to="/rapid-earn/create-profile"
              className="mt-8 inline-flex items-center gap-2 rounded-full bg-accent px-7 py-4 font-display text-xs font-extrabold uppercase tracking-widest text-accent-foreground"
            >
              Create your player profile
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {featured ? (
            <article className="rounded-3xl border border-accent/30 bg-background p-7 shadow-glow">
              <p className="text-eyebrow text-accent">Rapid Earner Profile</p>
              <div className="mt-5 flex items-start gap-5">
                <PlayerPhoto path={featured.photo_url} name={featured.full_name} size="lg" />
                <div className="min-w-0">
                  <p className="font-display text-3xl font-extrabold uppercase leading-none">
                    {featured.full_name}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <RatingBadge rating={averageRating(featured)} count={featured.reviews?.length} />
                    <ApprovedBadge />
                  </div>
                </div>
              </div>

              <div className="mt-6 grid gap-3 text-sm sm:grid-cols-2">
                <Row label="Skill level" value={featured.skill_level} />
                <Row label="Location" value={featured.provinces?.name ?? "South Africa"} />
                <Row label="Playing style" value={featured.playing_style} />
                <Row label="Games played" value={`${featured.games_completed} completed`} />
                <Row label="Reviews" value={`${featured.reviews?.length ?? 0} player reviews`} />
                <Row label="Verification" value="Approved player" />
              </div>

              <div className="mt-5 rounded-2xl border border-border p-4">
                <p className="text-eyebrow text-muted-foreground">🗓 Available</p>
                <ul className="mt-2 grid gap-1 text-sm">
                  {availabilitySummary(featured).map((a) => (
                    <li key={a}>{a}</li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                <p className="font-display text-3xl font-extrabold leading-none">
                  {formatRand(featured.rate)}{" "}
                  <span className="text-sm font-normal text-muted-foreground">/ game</span>
                </p>
                <Link
                  to="/rapid-earn/players/$playerId"
                  params={{ playerId: featured.id }}
                  className="inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 font-display text-xs font-extrabold uppercase tracking-widest text-accent-foreground"
                >
                  Book player
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </article>
          ) : (
            <article className="rounded-3xl border border-dashed border-accent/30 bg-background p-7">
              <p className="text-eyebrow text-accent">Rapid Earner Profile</p>
              <p className="mt-5 font-display text-2xl font-extrabold uppercase leading-tight">
                Be the first approved Rapid Player.
              </p>
              <p className="mt-3 text-sm text-muted-foreground">
                Create your profile, submit it for review and your card could be featured here.
              </p>
              <Link
                to="/rapid-earn/create-profile"
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 font-display text-xs font-extrabold uppercase tracking-widest text-accent-foreground"
              >
                Start your profile
                <ArrowRight className="h-4 w-4" />
              </Link>
            </article>
          )}
        </div>
      </section>

      {/* EARNINGS */}
      <Section eyebrow="PLAYER POTENTIAL EARNINGS" title="Your game. Your time. Your earnings.">
        <p className="max-w-2xl text-sm text-muted-foreground md:text-base">
          You choose when you're available and what you charge per game. RapidPadel deducts a
          platform service fee from each successful booking and the rest goes to you. Earnings depend
          entirely on how often you play and get booked.
        </p>
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          {[10, 20, 30].map((g) => (
            <div key={g} className="rounded-2xl border border-border bg-card p-6">
              <p className="text-eyebrow text-accent">{g} games</p>
              <p className="mt-3 font-display text-3xl font-extrabold leading-none">
                R{(g * 150).toLocaleString("en-ZA")}
              </p>
              <p className="mt-2 text-sm text-muted-foreground">{g} games × R150 per game</p>
            </div>
          ))}
        </div>
        <p className="mt-4 text-xs text-muted-foreground">
          Examples only, shown before the RapidPadel service fee. Not an income guarantee.
        </p>

        {/* WALLET */}
        <div className="mt-10 rounded-3xl border border-accent/30 bg-card p-7">
          <div className="flex flex-wrap items-center gap-3">
            <Wallet className="h-5 w-5 text-accent" />
            <p className="font-display text-xl font-extrabold uppercase leading-none">Rapid Wallet</p>
          </div>
          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            {[
              { label: "Current balance", value: "R450" },
              { label: "Pending", value: "R150" },
              { label: "Total earned", value: "R2,850" },
            ].map((w) => (
              <div key={w.label} className="rounded-2xl border border-border bg-background p-5">
                <p className="text-eyebrow text-muted-foreground">{w.label}</p>
                <p className="mt-2 font-display text-3xl font-extrabold leading-none">{w.value}</p>
              </div>
            ))}
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <button className="rounded-full bg-accent px-6 py-3 font-display text-xs font-extrabold uppercase tracking-widest text-accent-foreground">
              Withdraw funds
            </button>
            <button className="rounded-full border border-foreground/40 px-6 py-3 font-display text-xs font-extrabold uppercase tracking-widest transition-colors hover:border-accent hover:text-accent">
              View earnings
            </button>
          </div>
          <ComingSoonNote>
            Rapid Wallet balances and withdrawals activate when the Rapid Earn backend and payments go
            live.
          </ComingSoonNote>
        </div>
      </Section>

      {/* RAPID RATING */}
      <section className="border-y border-border bg-card/40">
        <div className="mx-auto max-w-7xl px-5 py-16 md:py-20">
          <span className="text-eyebrow text-accent">Rapid Rating</span>
          <h2 className="mt-3 max-w-3xl text-3xl uppercase leading-[0.95] md:text-5xl">
            Earn your level on court
          </h2>
          <p className="mt-5 max-w-2xl text-sm text-muted-foreground md:text-base">
            Every new player starts <span className="text-accent">Unrated</span>. Your Rapid Rating
            builds from verified games, game performance, player reviews, reliability and
            sportsmanship.
          </p>
          <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {RATING_LEVELS.map((l, i) => (
              <div
                key={l.label}
                className="flex items-start gap-4 rounded-2xl border border-border bg-background p-5"
              >
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-accent/50 bg-accent/10 font-display text-xs font-extrabold text-accent">
                  {i}
                </span>
                <div>
                  <p className="font-display text-base font-extrabold uppercase leading-none">
                    {l.label}
                  </p>
                  <p className="mt-2 text-sm text-muted-foreground">{l.copy}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TRUST */}
      <Section eyebrow="Trust & safety" title="Booked with confidence">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {TRUST.map(({ icon: Icon, label, copy }) => (
            <div key={label} className="rounded-2xl border border-border bg-card p-6">
              <span className="grid h-10 w-10 place-items-center rounded-full bg-accent/10 text-accent">
                <Icon className="h-5 w-5" />
              </span>
              <p className="mt-4 font-display text-base font-extrabold uppercase leading-none">
                ✓ {label}
              </p>
              <p className="mt-2 text-sm text-muted-foreground">{copy}</p>
            </div>
          ))}
        </div>
        <p className="mt-6 flex items-start gap-2 text-xs text-muted-foreground">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
          RapidPadel facilitates the marketplace between players. Players are responsible for their
          own conduct and must follow the RapidPadel safety and conduct rules. Keep bookings, chat and
          payments on the platform.
        </p>
      </Section>

      {/* FINAL CTA */}
      <section className="surface-court relative isolate overflow-hidden border-t border-white/10">
        <div className="pointer-events-none absolute -left-32 top-1/2 h-[26rem] w-[26rem] -translate-y-1/2 rounded-full bg-accent/15 blur-[130px]" />
        <div className="relative mx-auto max-w-7xl px-5 py-20 text-center md:py-24">
          <Star className="mx-auto h-6 w-6 text-accent" />
          <h2 className="mx-auto mt-5 max-w-3xl text-3xl uppercase leading-[0.95] md:text-5xl">
            Ready to turn your game into an <span className="text-accent">opportunity?</span>
          </h2>
          <Link
            to="/rapid-earn/create-profile"
            className="mt-8 inline-flex items-center gap-2 rounded-full bg-accent px-8 py-4 font-display text-xs font-extrabold uppercase tracking-widest text-accent-foreground transition-transform hover:translate-x-0.5"
          >
            Create your Rapid Earner Profile
            <ArrowRight className="h-4 w-4" />
          </Link>
          <p className="text-eyebrow mt-6 opacity-60">Shop → Play → Connect → Get booked → Earn</p>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-border px-4 py-3">
      <p className="text-eyebrow text-muted-foreground">{label}</p>
      <p className="mt-1">{value}</p>
    </div>
  );
}
