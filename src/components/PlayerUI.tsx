import { Link } from "@tanstack/react-router";
import { BadgeCheck, MapPin, Star, CalendarDays, ArrowRight } from "lucide-react";
import type { RapidPlayer } from "@/lib/players";

export function Avatar({
  initials,
  size = "md",
}: {
  initials: string;
  size?: "md" | "lg";
}) {
  const dim = size === "lg" ? "h-24 w-24 text-2xl" : "h-14 w-14 text-base";
  return (
    <span
      aria-hidden="true"
      className={`grid ${dim} shrink-0 place-items-center rounded-full border border-accent/50 bg-accent/10 font-display font-extrabold uppercase tracking-wide text-accent`}
    >
      {initials}
    </span>
  );
}

export function RatingBadge({ rating }: { rating: number | null }) {
  if (rating === null) {
    return (
      <span className="text-eyebrow rounded-full border border-border px-3 py-1 text-muted-foreground">
        Unrated
      </span>
    );
  }
  return (
    <span className="text-eyebrow inline-flex items-center gap-1 rounded-full border border-accent/50 bg-accent/10 px-3 py-1 text-accent">
      <Star className="h-3.5 w-3.5 fill-current" />
      {rating.toFixed(1)} Rapid Rating
    </span>
  );
}

export function VerifiedBadge({ verified }: { verified: boolean }) {
  return verified ? (
    <span className="text-eyebrow inline-flex items-center gap-1 rounded-full bg-accent px-3 py-1 text-accent-foreground">
      <BadgeCheck className="h-3.5 w-3.5" /> Verified
    </span>
  ) : (
    <span className="text-eyebrow inline-flex items-center gap-1 rounded-full border border-dashed border-border px-3 py-1 text-muted-foreground">
      Pending verification
    </span>
  );
}

export function PlayerCard({ player }: { player: RapidPlayer }) {
  return (
    <article className="group flex flex-col gap-5 rounded-2xl border border-border bg-card p-6 transition-[transform,border-color,box-shadow] duration-300 hover:-translate-y-1 hover:border-accent/60 hover:shadow-glow">
      <div className="flex items-start gap-4">
        <Avatar initials={player.initials} />
        <div className="min-w-0">
          <p className="font-display text-xl font-extrabold uppercase leading-none">{player.name}</p>
          <p className="mt-1 text-xs text-muted-foreground">Rapid ID: {player.rapidId}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <RatingBadge rating={player.rating} />
            <VerifiedBadge verified={player.verified} />
          </div>
        </div>
      </div>

      <dl className="grid gap-2 text-sm">
        <div className="flex items-center gap-2 text-muted-foreground">
          <MapPin className="h-4 w-4 text-accent" /> {player.location} · {player.distanceKm} km
        </div>
        <div className="flex items-center gap-2 text-muted-foreground">
          <Star className="h-4 w-4 text-accent" /> {player.level} · {player.style}
        </div>
        <div className="flex items-start gap-2 text-muted-foreground">
          <CalendarDays className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
          <span>{player.availability.join(" · ")}</span>
        </div>
      </dl>

      <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
        <div>
          <p className="font-display text-2xl font-extrabold leading-none">R{player.price}</p>
          <p className="mt-1 text-xs text-muted-foreground">
            per game · {player.reviews} review{player.reviews === 1 ? "" : "s"}
          </p>
        </div>
        <Link
          to="/rapid-earn/players/$playerId"
          params={{ playerId: player.id }}
          className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 font-display text-xs font-extrabold uppercase tracking-widest text-accent-foreground transition-transform group-hover:translate-x-0.5"
        >
          View profile
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </article>
  );
}
