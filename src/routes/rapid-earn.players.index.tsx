import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight } from "lucide-react";
import { PlayPageShell, Field, inputClass } from "@/components/PlayUI";
import { PlayerCard } from "@/components/PlayerUI";
import {
  HOURS,
  MAX_RATE,
  PLAYING_STYLES,
  SKILL_LEVELS,
  fetchApprovedPlayers,
  fetchAreas,
  fetchProvinces,
  slotLabel,
} from "@/lib/marketplace";

export const Route = createFileRoute("/rapid-earn/players/")({
  head: () => ({
    meta: [
      { title: "Find a Player — RapidPadel Player Network" },
      {
        name: "description",
        content:
          "Search approved RapidPadel players by province, area or court, date, time, skill level, playing style and price, then book your game.",
      },
      { property: "og:title", content: "Find a Player — RapidPadel Player Network" },
      {
        property: "og:description",
        content: "Browse approved padel players near you and book your next game.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PlayersPage,
});

function PlayersPage() {
  const { data: players = [], isLoading } = useQuery({
    queryKey: ["approved-players"],
    queryFn: fetchApprovedPlayers,
  });
  const { data: provinces = [] } = useQuery({ queryKey: ["provinces"], queryFn: fetchProvinces });
  const { data: areas = [] } = useQuery({ queryKey: ["areas"], queryFn: fetchAreas });

  const [provinceId, setProvinceId] = useState("");
  const [areaId, setAreaId] = useState("");
  const [level, setLevel] = useState("");
  const [style, setStyle] = useState("");
  const [date, setDate] = useState("");
  const [hour, setHour] = useState("");
  const [maxPrice, setMaxPrice] = useState(MAX_RATE);
  const [minRating, setMinRating] = useState("");

  const provinceAreas = useMemo(
    () => (provinceId ? areas.filter((a) => a.province_id === provinceId) : areas),
    [areas, provinceId],
  );

  const results = useMemo(
    () =>
      players.filter((p) => {
        if (provinceId && p.province_id !== provinceId) return false;
        if (areaId && !p.player_areas.some((a) => a.area_id === areaId)) return false;
        if (level && p.skill_level !== level) return false;
        if (style && p.playing_style !== style) return false;
        if (p.rate > maxPrice) return false;
        if (minRating) {
          const avg = p.reviews.length
            ? p.reviews.reduce((s, r) => s + r.rating, 0) / p.reviews.length
            : 0;
          if (avg < Number(minRating)) return false;
        }
        if (date) {
          const weekday = new Date(`${date}T00:00:00`).getDay();
          const slots = p.player_availability.filter((s) => s.weekday === weekday);
          if (slots.length === 0) return false;
          if (hour && !slots.some((s) => s.hour === Number(hour))) return false;
        } else if (hour && !p.player_availability.some((s) => s.hour === Number(hour))) {
          return false;
        }
        return true;
      }),
    [players, provinceId, areaId, level, style, maxPrice, minRating, date, hour],
  );

  return (
    <PlayPageShell
      eyebrow="Find a player"
      title={<>MEET THE RAPID PLAYERS. MATCH UP. GET PLAYING.</>}
      intro="Search the RapidPadel Player Network for approved players near you — filter by province, area or court, date, time, level, style and price."
    >
      <div className="grid gap-10">
        <section className="rounded-3xl border border-border bg-card p-6 md:p-8">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Field label="Province">
              <select
                className={inputClass}
                value={provinceId}
                onChange={(e) => {
                  setProvinceId(e.target.value);
                  setAreaId("");
                }}
              >
                <option value="">All provinces</option>
                {provinces.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Area / court">
              <select className={inputClass} value={areaId} onChange={(e) => setAreaId(e.target.value)}>
                <option value="">All areas</option>
                {provinceAreas.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Date">
              <input
                className={inputClass}
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </Field>
            <Field label="Time">
              <select className={inputClass} value={hour} onChange={(e) => setHour(e.target.value)}>
                <option value="">Any time</option>
                {HOURS.map((h) => (
                  <option key={h} value={h}>
                    {slotLabel(h)}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Skill level">
              <select className={inputClass} value={level} onChange={(e) => setLevel(e.target.value)}>
                <option value="">Any level</option>
                {SKILL_LEVELS.map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            </Field>
            <Field label="Playing style">
              <select className={inputClass} value={style} onChange={(e) => setStyle(e.target.value)}>
                <option value="">Any style</option>
                {PLAYING_STYLES.map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            </Field>
            <Field label={`Max price — R${maxPrice}`}>
              <input
                className="w-full accent-[var(--accent)]"
                type="range"
                min={150}
                max={MAX_RATE}
                step={50}
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
              />
            </Field>
            <Field label="Rating">
              <select
                className={inputClass}
                value={minRating}
                onChange={(e) => setMinRating(e.target.value)}
              >
                <option value="">Any rating</option>
                {["3", "4", "4.5"].map((o) => (
                  <option key={o} value={o}>
                    {o}+ stars
                  </option>
                ))}
              </select>
            </Field>
          </div>
        </section>

        <section>
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-lg font-extrabold uppercase tracking-wide">
              {isLoading ? "Loading players…" : `${results.length} player${results.length === 1 ? "" : "s"} available`}
            </h2>
            <Link
              to="/rapid-earn/create-profile"
              className="text-eyebrow inline-flex items-center gap-2 text-accent"
            >
              List yourself <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          {isLoading ? (
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="h-64 animate-pulse rounded-2xl border border-border bg-card" />
              ))}
            </div>
          ) : results.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
              No approved players match those filters yet — try widening your search, or{" "}
              <Link to="/rapid-earn/create-profile" className="text-accent underline-offset-4 hover:underline">
                list yourself as a player
              </Link>
              .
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
