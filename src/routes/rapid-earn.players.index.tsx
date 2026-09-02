import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Search, ArrowRight } from "lucide-react";
import { PlayPageShell, Field, inputClass, ComingSoonNote } from "@/components/PlayUI";
import { PlayerCard } from "@/components/PlayerUI";
import { PLAYERS } from "@/lib/players";

export const Route = createFileRoute("/rapid-earn/players/")({
  head: () => ({
    meta: [
      { title: "Find a Player — RapidPadel Player Network" },
      {
        name: "description",
        content:
          "Search available RapidPadel players by location, distance, skill level, date, time, price, rating and playing style, then book your game.",
      },
      { property: "og:title", content: "Find a Player — RapidPadel Player Network" },
      {
        property: "og:description",
        content: "Browse verified padel players near you and book your next game.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PlayersPage,
});

function PlayersPage() {
  const [location, setLocation] = useState("All locations");
  const [level, setLevel] = useState("Any level");
  const [maxPrice, setMaxPrice] = useState(400);
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [style, setStyle] = useState("Any style");
  const [minRating, setMinRating] = useState("Any rating");

  const results = useMemo(
    () =>
      PLAYERS.filter((p) => {
        if (location !== "All locations" && p.location !== location) return false;
        if (level !== "Any level" && p.level !== level) return false;
        if (p.price > maxPrice) return false;
        if (verifiedOnly && !p.verified) return false;
        if (style !== "Any style" && !p.style.toLowerCase().includes(style.toLowerCase())) return false;
        if (minRating !== "Any rating" && (p.rating ?? 0) < Number(minRating)) return false;
        return true;
      }),
    [location, level, maxPrice, verifiedOnly, style, minRating],
  );

  return (
    <PlayPageShell
      eyebrow="Find a player"
      title={<>MEET THE RAPID PLAYERS. MATCH UP. GET PLAYING.</>}
      intro="Search the RapidPadel Player Network for available players near you — filter by location, level, availability, price and rating."
    >
      <div className="grid gap-10">
        <section className="rounded-3xl border border-border bg-card p-6 md:p-8">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Field label="Location">
              <select className={inputClass} value={location} onChange={(e) => setLocation(e.target.value)}>
                {["All locations", "Johannesburg", "Cape Town", "Durban", "Pretoria"].map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            </Field>
            <Field label="Distance">
              <select className={inputClass} defaultValue="Any distance">
                {["Any distance", "Within 5 km", "Within 10 km", "Within 25 km", "Within 50 km"].map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            </Field>
            <Field label="Skill level">
              <select className={inputClass} value={level} onChange={(e) => setLevel(e.target.value)}>
                {["Any level", "Beginner", "Developing", "Intermediate", "Advanced", "Elite"].map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            </Field>
            <Field label="Date">
              <input className={inputClass} type="date" />
            </Field>
            <Field label="Time">
              <select className={inputClass} defaultValue="Any time">
                {["Any time", "Morning", "Afternoon", "Evening"].map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            </Field>
            <Field label={`Max price — R${maxPrice}`}>
              <input
                className="w-full accent-[var(--accent)]"
                type="range"
                min={50}
                max={400}
                step={10}
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
              />
            </Field>
            <Field label="Rating">
              <select className={inputClass} value={minRating} onChange={(e) => setMinRating(e.target.value)}>
                {["Any rating", "4", "4.5", "4.8"].map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            </Field>
            <Field label="Playing style">
              <select className={inputClass} value={style} onChange={(e) => setStyle(e.target.value)}>
                {["Any style", "Aggressive", "Tactical", "Social", "Power", "Defensive"].map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            </Field>
          </div>

          <label className="mt-5 flex w-fit items-center gap-3 text-sm">
            <input
              type="checkbox"
              checked={verifiedOnly}
              onChange={(e) => setVerifiedOnly(e.target.checked)}
              className="h-4 w-4 accent-[var(--accent)]"
            />
            Verified players only
          </label>

          <button className="mt-6 inline-flex items-center gap-2 rounded-full bg-accent px-7 py-4 font-display text-xs font-extrabold uppercase tracking-widest text-accent-foreground">
            <Search className="h-4 w-4" />
            Find your player
          </button>
          <ComingSoonNote>
            Results are sample profiles. Live player search and bookings connect when the Rapid Earn
            backend is switched on.
          </ComingSoonNote>
        </section>

        <section>
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-lg font-extrabold uppercase tracking-wide">
              {results.length} player{results.length === 1 ? "" : "s"} available
            </h2>
            <Link to="/rapid-earn/create-profile" className="text-eyebrow inline-flex items-center gap-2 text-accent">
              List yourself <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          {results.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
              No players match those filters yet — try widening your search.
            </p>
          ) : (
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {results.map((p) => (
                <PlayerCard key={p.id} player={p} />
              ))}
            </div>
          )}
        </section>
      </div>
    </PlayPageShell>
  );
}
