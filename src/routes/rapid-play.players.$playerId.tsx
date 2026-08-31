import { useState } from "react";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { MapPin, Star, Trophy, CheckCircle2, ArrowRight, ArrowLeft, Flag } from "lucide-react";
import { PlayPageShell, Field, inputClass, ComingSoonNote } from "@/components/PlayUI";
import { Avatar, RatingBadge, VerifiedBadge } from "@/components/PlayerUI";
import { getPlayer } from "@/lib/players";

export const Route = createFileRoute("/rapid-play/players/$playerId")({
  loader: ({ params }) => {
    const player = getPlayer(params.playerId);
    if (!player) throw notFound();
    return { player };
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return {
        meta: [{ title: "Player not found — RapidPadel" }, { name: "robots", content: "noindex" }],
      };
    }
    const p = loaderData.player;
    const title = `${p.name} — ${p.level} padel player in ${p.location} | RapidPadel`;
    const description = `Book ${p.name} (${p.rapidId}) for a padel game in ${p.location}. ${p.level} · ${p.style} · R${p.price} per game.`;
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "profile" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  component: PlayerProfilePage,
  notFoundComponent: PlayerNotFound,
});

function PlayerNotFound() {
  return (
    <PlayPageShell eyebrow="Player" title={<>Player not found</>} intro="This Rapid Player profile is unavailable.">
      <Link to="/rapid-play/players" className="text-eyebrow inline-flex items-center gap-2 text-accent">
        <ArrowLeft className="h-4 w-4" /> Back to all players
      </Link>
    </PlayPageShell>
  );
}

const STEP_LABELS = ["Date", "Time", "Court", "Confirm", "Payment", "Done"];

function PlayerProfilePage() {
  const { player } = Route.useLoaderData();
  const [step, setStep] = useState(0);
  const [date, setDate] = useState("");
  const [time, setTime] = useState(player.availability[0] ?? "");
  const [court, setCourt] = useState("Rapid Padel Club — Bryanston");

  const winRate = player.games ? Math.round((player.wins / player.games) * 100) : 0;

  return (
    <PlayPageShell
      eyebrow={`Rapid ID: ${player.rapidId}`}
      title={<>{player.name}</>}
      intro={`${player.level} · ${player.style} · ${player.location}`}
    >
      <div className="grid gap-8 lg:grid-cols-[1.35fr_1fr]">
        <div className="grid gap-6">
          <section className="rounded-3xl border border-border bg-card p-7">
            <div className="flex flex-wrap items-start gap-5">
              <Avatar initials={player.initials} size="lg" />
              <div className="min-w-0">
                <p className="font-display text-3xl font-extrabold uppercase leading-none">{player.name}</p>
                <p className="mt-2 text-xs text-muted-foreground">Rapid ID: {player.rapidId}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <RatingBadge rating={player.rating} />
                  <VerifiedBadge verified={player.verified} />
                </div>
                <p className="mt-3 flex items-center gap-2 text-sm text-muted-foreground">
                  <MapPin className="h-4 w-4 text-accent" /> {player.location} · {player.distanceKm} km away
                </p>
              </div>
            </div>

            <div className="mt-7 grid gap-3 sm:grid-cols-4">
              {[
                { label: "Skill level", value: player.level },
                { label: "Games played", value: String(player.games) },
                { label: "Win rate", value: `${winRate}%` },
                { label: "Reviews", value: String(player.reviews) },
              ].map((s) => (
                <div key={s.label} className="rounded-2xl border border-border bg-background p-4">
                  <p className="text-eyebrow text-muted-foreground">{s.label}</p>
                  <p className="mt-2 font-display text-2xl font-extrabold leading-none">{s.value}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-3xl border border-border bg-card p-7">
            <h2 className="font-display text-lg font-extrabold uppercase tracking-wide">About me</h2>
            <p className="mt-3 text-sm text-muted-foreground">{player.about}</p>
            <p className="mt-4 flex items-center gap-2 text-sm">
              <Star className="h-4 w-4 text-accent" /> Playing style: {player.style}
            </p>
          </section>

          <section className="rounded-3xl border border-border bg-card p-7">
            <h2 className="font-display text-lg font-extrabold uppercase tracking-wide">Availability</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {player.availability.map((a) => (
                <div key={a} className="rounded-2xl border border-accent/40 bg-accent/5 px-4 py-3 text-sm">
                  {a}
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-3xl border border-border bg-card p-7">
            <h2 className="font-display text-lg font-extrabold uppercase tracking-wide">Recent games</h2>
            <ul className="mt-4 grid gap-3">
              {player.recent.map((g) => (
                <li
                  key={`${g.opponent}-${g.when}`}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border px-4 py-3 text-sm"
                >
                  <span className="flex items-center gap-2">
                    <Trophy className="h-4 w-4 text-accent" /> vs {g.opponent}
                  </span>
                  <span className="text-muted-foreground">{g.when}</span>
                  <span>{g.result}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-3xl border border-border bg-card p-7">
            <h2 className="font-display text-lg font-extrabold uppercase tracking-wide">Player reviews</h2>
            <ul className="mt-4 grid gap-3 text-sm">
              {[
                { by: "Sarah L.", text: "Punctual, friendly and pushed my game. Would book again." },
                { by: "Marius B.", text: "Great communication and a really competitive hit." },
              ].map((r) => (
                <li key={r.by} className="rounded-2xl border border-border p-4">
                  <p className="text-eyebrow text-accent">{r.by}</p>
                  <p className="mt-2 text-muted-foreground">{r.text}</p>
                </li>
              ))}
            </ul>
            <button className="text-eyebrow mt-5 inline-flex items-center gap-2 text-muted-foreground transition-colors hover:text-accent">
              <Flag className="h-3.5 w-3.5" /> Report player
            </button>
          </section>
        </div>

        {/* BOOKING FLOW */}
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <section className="rounded-3xl border border-accent/30 bg-background p-7 shadow-glow">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="font-display text-3xl font-extrabold leading-none">
                R{player.price} <span className="text-sm font-normal text-muted-foreground">/ game</span>
              </p>
              <span className="text-eyebrow text-accent">
                Step {Math.min(step + 1, STEP_LABELS.length)} / {STEP_LABELS.length}
              </span>
            </div>

            <div className="mt-4 flex gap-1">
              {STEP_LABELS.map((l, i) => (
                <span
                  key={l}
                  className={`h-1 flex-1 rounded-full ${i <= step ? "bg-accent" : "bg-border"}`}
                  aria-label={l}
                />
              ))}
            </div>

            <div className="mt-6 grid gap-4">
              {step === 0 && (
                <Field label="Select date">
                  <input className={inputClass} type="date" value={date} onChange={(e) => setDate(e.target.value)} />
                </Field>
              )}
              {step === 1 && (
                <Field label="Select available time">
                  <select className={inputClass} value={time} onChange={(e) => setTime(e.target.value)}>
                    {player.availability.map((a) => (
                      <option key={a}>{a}</option>
                    ))}
                  </select>
                </Field>
              )}
              {step === 2 && (
                <Field label="Select court / location">
                  <select className={inputClass} value={court} onChange={(e) => setCourt(e.target.value)}>
                    {[
                      "Rapid Padel Club — Bryanston",
                      "Padel Park — Sandton",
                      "The Court — Sea Point",
                      "Umhlanga Padel Centre",
                    ].map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>
                </Field>
              )}
              {step === 3 && (
                <div className="grid gap-2 rounded-2xl border border-border p-4 text-sm">
                  <SummaryRow label="Player" value={player.name} />
                  <SummaryRow label="Date" value={date || "Not selected"} />
                  <SummaryRow label="Time" value={time} />
                  <SummaryRow label="Court" value={court} />
                  <SummaryRow label="Total" value={`R${player.price}`} />
                </div>
              )}
              {step === 4 && (
                <div className="grid gap-4">
                  <Field label="Card number">
                    <input className={inputClass} inputMode="numeric" placeholder="•••• •••• •••• ••••" />
                  </Field>
                  <div className="grid grid-cols-2 gap-4">
                    <Field label="Expiry">
                      <input className={inputClass} placeholder="MM/YY" />
                    </Field>
                    <Field label="CVC">
                      <input className={inputClass} placeholder="123" />
                    </Field>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Payments are held securely and released to the player after the game is confirmed.
                  </p>
                </div>
              )}
              {step === 5 && (
                <div className="grid gap-3 rounded-2xl border border-accent/50 bg-accent/5 p-5">
                  <CheckCircle2 className="h-7 w-7 text-accent" />
                  <p className="font-display text-2xl font-extrabold uppercase leading-none">Booking confirmed</p>
                  <p className="text-sm text-muted-foreground">
                    {player.name} · {date || "Date TBC"} · {time} · {court}
                  </p>
                </div>
              )}
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              {step > 0 && step < 5 && (
                <button
                  onClick={() => setStep((s) => s - 1)}
                  className="rounded-full border border-foreground/40 px-5 py-3 font-display text-xs font-extrabold uppercase tracking-widest"
                >
                  Back
                </button>
              )}
              {step < 5 ? (
                <button
                  onClick={() => setStep((s) => s + 1)}
                  className="inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 font-display text-xs font-extrabold uppercase tracking-widest text-accent-foreground"
                >
                  {step === 0
                    ? "Book this player"
                    : step === 3
                      ? "Confirm booking"
                      : step === 4
                        ? "Pay now"
                        : "Continue"}
                  <ArrowRight className="h-4 w-4" />
                </button>
              ) : (
                <Link
                  to="/rapid-play/players"
                  className="inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 font-display text-xs font-extrabold uppercase tracking-widest text-accent-foreground"
                >
                  Browse more players
                  <ArrowRight className="h-4 w-4" />
                </Link>
              )}
            </div>

            <ComingSoonNote>
              Bookings and payments are a preview — they go live with the Rapid Play backend.
            </ComingSoonNote>
          </section>
        </aside>
      </div>
    </PlayPageShell>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <span className="text-muted-foreground">{label}</span>
      <span className="text-right">{value}</span>
    </div>
  );
}
