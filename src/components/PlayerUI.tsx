import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { BadgeCheck, MapPin, Star, CalendarDays, ArrowRight, Trophy } from "lucide-react";
import {
  experienceLevel,
  marketplaceRating,
  initialsOf,
  photoSignedUrl,
  slotLabel,
  DAYS,
  type PlayerRecord,
} from "@/lib/marketplace";

export function PlayerPhoto({
  path,
  name,
  size = "md",
}: {
  path: string | null;
  name: string;
  size?: "md" | "lg";
}) {
  const dim = size === "lg" ? "h-28 w-28 text-3xl" : "h-14 w-14 text-base";
  const { data: url } = useQuery({
    queryKey: ["player-photo", path],
    enabled: Boolean(path),
    staleTime: 30 * 60 * 1000,
    queryFn: () => photoSignedUrl(path),
  });

  if (url) {
    return (
      <img
        src={url}
        alt={name}
        className={`${dim} shrink-0 rounded-full border border-accent/50 object-cover`}
      />
    );
  }
  return (
    <span
      aria-hidden="true"
      className={`grid ${dim} shrink-0 place-items-center rounded-full border border-accent/50 bg-accent/10 font-display font-extrabold uppercase tracking-wide text-accent`}
    >
      {initialsOf(name)}
    </span>
  );
}

export function RatingBadge({ rating, count }: { rating: number | null; count?: number }) {
  if (rating === null) {
    return (
      <span className="text-eyebrow rounded-full border border-border px-3 py-1 text-muted-foreground">
        New player
      </span>
    );
  }
  return (
    <span className="text-eyebrow inline-flex items-center gap-1 rounded-full border border-accent/50 bg-accent/10 px-3 py-1 text-accent">
      <Star className="h-3.5 w-3.5 fill-current" />
      {rating.toFixed(1)}
      {count ? ` (${count})` : ""}
    </span>
  );
}

export function ApprovedBadge() {
  return (
    <span className="text-eyebrow inline-flex items-center gap-1 rounded-full bg-accent px-3 py-1 text-accent-foreground">
      <BadgeCheck className="h-3.5 w-3.5" /> Verified player
    </span>
  );
}

export function StarRow({ rating }: { rating: number }) {
  return (
    <span className="inline-flex items-center gap-0.5 text-accent">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star key={i} className={`h-4 w-4 ${i < Math.round(rating) ? "fill-current" : "opacity-30"}`} />
      ))}
    </span>
  );
}

export function availabilitySummary(player: PlayerRecord) {
  const byDay = new Map<number, number[]>();
  for (const slot of player.player_availability ?? []) {
    byDay.set(slot.weekday, [...(byDay.get(slot.weekday) ?? []), slot.hour]);
  }
  return DAYS.filter((d) => byDay.has(d.weekday)).map((d) => {
    const hours = (byDay.get(d.weekday) ?? []).sort((a, b) => a - b);
    return `${d.short} ${slotLabel(hours[0]!).split("–")[0]}–${slotLabel(hours[hours.length - 1]!).split("–")[1]}`;
  });
}

export function PlayerCard({ player }: { player: PlayerRecord }) {
  const rating = marketplaceRating(player);
  const courts = player.player_courts?.map((item) => item.courts?.name).filter(Boolean) as string[];
  const areas = player.player_areas?.map((a) => a.areas?.name).filter(Boolean) as string[];
  const availability = availabilitySummary(player);

  return (
    <article className="group flex flex-col gap-5 rounded-2xl border border-border bg-card p-6 transition-[transform,border-color,box-shadow] duration-300 hover:-translate-y-1 hover:border-accent/60 hover:shadow-glow">
      <div className="flex items-start gap-4">
        <PlayerPhoto path={player.photo_url} name={player.full_name} />
        <div className="min-w-0">
          <p className="font-display text-xl font-extrabold uppercase leading-none">
            {player.full_name}
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            <RatingBadge rating={rating} count={player.reviews?.length} />
            {player.verification_status === "verified" ? <ApprovedBadge /> : null}
          </div>
        </div>
      </div>

      <dl className="grid gap-2 text-sm">
        <div className="flex items-start gap-2 text-muted-foreground">
          <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
          <span>
            {[player.cities?.name, player.provinces?.name].filter(Boolean).join(", ") || "South Africa"}
            {courts.length ? ` · ${courts.slice(0, 2).join(", ")}` : areas.length ? ` · ${areas.slice(0, 2).join(", ")}` : ""}
          </span>
        </div>
        <div className="flex items-center gap-2 text-muted-foreground">
          <Star className="h-4 w-4 text-accent" /> {player.skill_level} · {player.playing_style}
        </div>
        <div className="flex items-center gap-2 text-muted-foreground">
          <Trophy className="h-4 w-4 text-accent" /> {experienceLevel(player.games_completed)} · {player.games_completed} completed
        </div>
        <div className="flex items-start gap-2 text-muted-foreground">
          <CalendarDays className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
          <span>{availability.length ? availability.slice(0, 3).join(" · ") : "Availability coming soon"}</span>
        </div>
      </dl>

      <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
        <div>
          <p className="font-display text-2xl font-extrabold leading-none">From R{player.starting_offer ?? player.rate}</p>
          <p className="mt-1 text-xs text-muted-foreground">
            per game · {player.reviews?.length ?? 0} review
            {player.reviews?.length === 1 ? "" : "s"}
          </p>
        </div>
        <Link
          to="/rapid-earn/players/$playerId"
          params={{ playerId: player.id }}
          className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 font-display text-xs font-extrabold uppercase tracking-widest text-accent-foreground transition-transform group-hover:translate-x-0.5"
        >
          View & offer
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </article>
  );
}
