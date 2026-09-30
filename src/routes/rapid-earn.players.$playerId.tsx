import { useMemo, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { CalendarDays, MapPin, Star, Trophy } from "lucide-react";
import { toast } from "sonner";
import { PlayPageShell, Panel, Field, inputClass } from "@/components/PlayUI";
import { PlayerPhoto, RatingBadge, ApprovedBadge, StarRow } from "@/components/PlayerUI";
import { supabase } from "@/integrations/supabase/client";
import { useSession } from "@/hooks/useSession";
import {
  DAYS,
  averageRating,
  fetchPlayerById,
  fetchPlayerReviews,
  slotLabel,
} from "@/lib/marketplace";

export const Route = createFileRoute("/rapid-earn/players/$playerId")({
  head: () => ({
    meta: [
      { title: "Player Profile — RapidPadel Player Network" },
      {
        name: "description",
        content:
          "See a RapidPadel player's skill level, playing style, courts, availability, rate, completed games and reviews — then book your game.",
      },
      { property: "og:title", content: "Player Profile — RapidPadel Player Network" },
      {
        property: "og:description",
        content: "Skill level, style, availability, rate and reviews — book this player.",
      },
      { property: "og:type", content: "profile" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PlayerProfilePage,
});

function PlayerProfilePage() {
  const { playerId } = Route.useParams();
  const { user } = useSession();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data: player, isLoading } = useQuery({
    queryKey: ["player", playerId],
    queryFn: () => fetchPlayerById(playerId),
  });
  const { data: reviews = [] } = useQuery({
    queryKey: ["player-reviews", playerId],
    queryFn: () => fetchPlayerReviews(playerId),
  });
  const { data: myBookings = [] } = useQuery({
    queryKey: ["my-bookings", playerId, user?.id],
    enabled: Boolean(user?.id),
    queryFn: async () => {
      const { data, error } = await supabase
        .from("bookings")
        .select("id, play_date, hour, status")
        .eq("player_id", playerId)
        .eq("customer_id", user!.id)
        .order("play_date", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });

  const [date, setDate] = useState("");
  const [hour, setHour] = useState("");
  const [areaId, setAreaId] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const [reviewBookingId, setReviewBookingId] = useState<string | null>(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");

  const slotsForDate = useMemo(() => {
    if (!player || !date) return [];
    const weekday = new Date(`${date}T00:00:00`).getDay();
    return player.player_availability
      .filter((s) => s.weekday === weekday)
      .map((s) => s.hour)
      .sort((a, b) => a - b);
  }, [player, date]);

  const completedBookings = myBookings.filter((b) => b.status === "completed");
  const unreviewedBookings = completedBookings.filter(
    (b) => !reviews.some((r) => r.booking_id === b.id),
  );

  if (isLoading) {
    return (
      <PlayPageShell eyebrow="Player profile" title={<>Loading player…</>} intro="One moment.">
        <div className="h-64 animate-pulse rounded-2xl border border-border bg-card" />
      </PlayPageShell>
    );
  }

  if (!player || player.status !== "approved") {
    return (
      <PlayPageShell
        eyebrow="Player profile"
        title={<>Player not available</>}
        intro="This player isn't approved or no longer listed."
      >
        <Link to="/rapid-earn/players" className="text-eyebrow text-accent">
          ← Back to Browse Players
        </Link>
      </PlayPageShell>
    );
  }

  const rating = averageRating(player);
  const areas = player.player_areas.map((a) => a.areas).filter(Boolean) as {
    id: string;
    name: string;
  }[];

  async function book() {
    if (!player) return;
    if (!user) {
      navigate({ to: "/auth", search: { redirect: `/rapid-earn/players/${player.id}` } });
      return;
    }
    if (!date || !hour) {
      toast.error("Choose a date and an available time slot.");
      return;
    }
    setBusy(true);
    try {
      const { error } = await supabase.from("bookings").insert({
        player_id: player.id,
        customer_id: user.id,
        area_id: areaId || null,
        play_date: date,
        hour: Number(hour),
        rate: player.rate,
        proposed_rate: player.rate,
        message: message.trim() || null,
      });
      if (error) throw error;
      toast.success("Booking request sent. The player will confirm your game shortly.");
      setMessage("");
      await queryClient.invalidateQueries({ queryKey: ["my-bookings"] });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not send that booking.");
    } finally {
      setBusy(false);
    }
  }

  async function submitReview() {
    if (!user || !reviewBookingId || !player) return;
    setBusy(true);
    try {
      const { error } = await supabase.from("reviews").insert({
        booking_id: reviewBookingId,
        player_id: player.id,
        author_id: user.id,
        author_name: (user.user_metadata?.["full_name"] as string) ?? "Rapid player",
        rating: reviewRating,
        comment: reviewComment.trim() || null,
      });
      if (error) throw error;
      setReviewComment("");
      setReviewBookingId(null);
      toast.success("Thanks — your review is live on this player's profile.");
      await queryClient.invalidateQueries({ queryKey: ["player-reviews", player.id] });
      await queryClient.invalidateQueries({ queryKey: ["player", player.id] });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save that review.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <PlayPageShell
      eyebrow="Player profile"
      title={<>{player.full_name}</>}
      intro={player.bio ?? "Rapid Padel Player Network member."}
    >
      <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr]">
        <div className="grid gap-8">
          <Panel title="About this player">
            <div className="flex flex-wrap items-start gap-5">
              <PlayerPhoto path={player.photo_url} name={player.full_name} size="lg" />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap gap-2">
                  <RatingBadge rating={rating} count={reviews.length} />
                  <ApprovedBadge />
                </div>
                <dl className="mt-4 grid gap-2 text-sm text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <Star className="h-4 w-4 text-accent" /> {player.skill_level} ·{" "}
                    {player.playing_style}
                  </div>
                  <div className="flex items-start gap-2">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                    <span>
                      {player.provinces?.name}
                      {areas.length ? ` · ${areas.map((a) => a.name).join(", ")}` : ""}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Trophy className="h-4 w-4 text-accent" /> {player.games_completed} game
                    {player.games_completed === 1 ? "" : "s"} completed
                  </div>
                </dl>
                {player.bio ? <p className="mt-4 text-sm">{player.bio}</p> : null}
              </div>
            </div>
          </Panel>

          <Panel title="Availability">
            <div className="grid gap-3">
              {DAYS.map((d) => {
                const hours = player.player_availability
                  .filter((s) => s.weekday === d.weekday)
                  .map((s) => s.hour)
                  .sort((a, b) => a - b);
                if (!hours.length) return null;
                return (
                  <div key={d.weekday} className="flex flex-wrap items-center gap-2">
                    <span className="w-24 shrink-0 font-display text-xs font-extrabold uppercase tracking-widest text-accent">
                      {d.label}
                    </span>
                    {hours.map((h) => (
                      <span key={h} className="border border-border px-3 py-1 text-xs text-muted-foreground">
                        {slotLabel(h)}
                      </span>
                    ))}
                  </div>
                );
              })}
              {player.player_availability.length === 0 && (
                <p className="text-sm text-muted-foreground">No availability listed yet.</p>
              )}
            </div>
          </Panel>

          <Panel title={`Player reviews (${reviews.length})`}>
            {reviews.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No reviews yet — reviews appear here once a booked game has been completed.
              </p>
            ) : (
              <ul className="grid gap-4">
                {reviews.map((r) => (
                  <li key={r.id} className="border border-border p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <StarRow rating={r.rating} />
                      <span className="text-xs text-muted-foreground">
                        {r.author_name ?? "Rapid player"} ·{" "}
                        {new Date(r.created_at).toLocaleDateString("en-ZA")}
                      </span>
                    </div>
                    {r.comment ? <p className="mt-2 text-sm">{r.comment}</p> : null}
                  </li>
                ))}
              </ul>
            )}

            {unreviewedBookings.length > 0 ? (
              <div className="mt-6 border-t border-border pt-5">
                <p className="font-display text-sm font-extrabold uppercase">Rate your game</p>
                <Field label="Which game?">
                  <select
                    className={inputClass}
                    value={reviewBookingId ?? ""}
                    onChange={(e) => {
                      setReviewBookingId(e.target.value || null);
                      setReviewRating(5);
                      setReviewComment("");
                    }}
                  >
                    <option value="">Choose a completed game</option>
                    {unreviewedBookings.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.play_date} · {slotLabel(b.hour)}
                      </option>
                    ))}
                  </select>
                </Field>

                {reviewBookingId ? (
                  <>
                    <div className="mt-3 flex items-center gap-2">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <button
                          key={n}
                          type="button"
                          aria-label={`${n} star${n === 1 ? "" : "s"}`}
                          onClick={() => setReviewRating(n)}
                          className="text-accent"
                        >
                          <Star className={`h-6 w-6 ${n <= reviewRating ? "fill-current" : "opacity-30"}`} />
                        </button>
                      ))}
                    </div>
                    <textarea
                      className={`${inputClass} mt-3`}
                      rows={3}
                      maxLength={600}
                      value={reviewComment}
                      onChange={(e) => setReviewComment(e.target.value)}
                      placeholder="How was the game?"
                    />
                    <button
                      onClick={submitReview}
                      disabled={busy}
                      className="mt-3 bg-accent px-6 py-3 font-display text-xs font-extrabold uppercase tracking-widest text-accent-foreground disabled:opacity-60"
                    >
                      Post review
                    </button>
                  </>
                ) : null}
              </div>
            ) : null}
          </Panel>
        </div>

        <div className="lg:sticky lg:top-32 lg:self-start">
          <Panel title="Book this player">
            <p className="font-display text-3xl font-extrabold leading-none">R{player.rate}</p>
            <p className="mt-1 text-xs text-muted-foreground">per game</p>

            <div className="mt-5 grid gap-4">
              <Field label="Date">
                <input
                  className={inputClass}
                  type="date"
                  value={date}
                  min={new Date().toISOString().slice(0, 10)}
                  onChange={(e) => {
                    setDate(e.target.value);
                    setHour("");
                  }}
                />
              </Field>
              <Field label="Time slot">
                <select
                  className={inputClass}
                  value={hour}
                  onChange={(e) => setHour(e.target.value)}
                  disabled={!date}
                >
                  <option value="">{date ? "Choose a slot" : "Pick a date first"}</option>
                  {slotsForDate.map((h) => (
                    <option key={h} value={h}>
                      {slotLabel(h)}
                    </option>
                  ))}
                </select>
              </Field>
              {date && slotsForDate.length === 0 ? (
                <p className="text-xs text-muted-foreground">
                  This player isn't available on that day — try another date.
                </p>
              ) : null}
              {areas.length ? (
                <Field label="Court / area">
                  <select className={inputClass} value={areaId} onChange={(e) => setAreaId(e.target.value)}>
                    <option value="">Any of their courts</option>
                    {areas.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.name}
                      </option>
                    ))}
                  </select>
                </Field>
              ) : null}
              <Field label="Message (optional)">
                <textarea
                  className={inputClass}
                  rows={3}
                  maxLength={400}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Anything the player should know?"
                />
              </Field>
              <button
                onClick={book}
                disabled={busy}
                className="w-full bg-accent px-6 py-4 font-display text-sm font-extrabold uppercase tracking-widest text-accent-foreground disabled:opacity-60"
              >
                Book this player
              </button>
              {!user ? (
                <p className="text-xs text-muted-foreground">
                  You'll be asked to sign in first — it takes a few seconds.
                </p>
              ) : null}
            </div>

            {myBookings.length ? (
              <div className="mt-6 border-t border-border pt-4">
                <p className="text-eyebrow text-muted-foreground">Your bookings with this player</p>
                <ul className="mt-2 grid gap-1 text-sm">
                  {myBookings.map((b) => (
                    <li key={b.id} className="flex items-center justify-between gap-2">
                      <span className="flex items-center gap-2 text-muted-foreground">
                        <CalendarDays className="h-4 w-4 text-accent" />
                        {b.play_date} · {slotLabel(b.hour)}
                      </span>
                      <span className="text-xs uppercase tracking-widest text-accent">{b.status}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </Panel>
          <ReportPlayer playerId={playerId} userId={user?.id} />
        </div>
      </div>
    </PlayPageShell>
  );
}

function ReportPlayer({ playerId, userId }: { playerId: string; userId?: string | undefined }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("No-show");
  const [details, setDetails] = useState("");
  const [busy, setBusy] = useState(false);
  if (!userId) return null;
  async function send() {
    setBusy(true);
    const { error } = await supabase.from("player_reports").insert({
      player_id: playerId,
      reporter_id: userId!,
      reason,
      details: details.trim().slice(0, 2000) || null,
    });
    setBusy(false);
    if (error) { toast.error(error.message); return; }
    toast.success("Report sent. Our team will review it.");
    setOpen(false);
    setDetails("");
  }
  return (
    <div className="mt-4 text-sm">
      {!open ? (
        <button onClick={() => setOpen(true)} className="text-xs uppercase tracking-widest text-muted-foreground hover:text-destructive">
          Report player
        </button>
      ) : (
        <div className="grid gap-2 border border-border p-4">
          <select className={inputClass} value={reason} onChange={(e) => setReason(e.target.value)}>
            {["No-show", "Unsafe behaviour", "Harassment", "Fake profile", "Other"].map((r) => <option key={r}>{r}</option>)}
          </select>
          <textarea className={inputClass} rows={3} maxLength={2000} value={details} onChange={(e) => setDetails(e.target.value)} placeholder="What happened?" />
          <div className="flex gap-2">
            <button disabled={busy} onClick={send} className="bg-destructive px-4 py-2 text-xs font-bold uppercase text-destructive-foreground">Send report</button>
            <button onClick={() => setOpen(false)} className="px-4 py-2 text-xs uppercase text-muted-foreground">Cancel</button>
          </div>
        </div>
      )}
    </div>
  );
}
