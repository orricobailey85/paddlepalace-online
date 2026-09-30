import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { PlayPageShell, Panel } from "@/components/PlayUI";
import { SignInGate } from "@/components/SignInGate";
import { supabase } from "@/integrations/supabase/client";
import { fetchMyPlayer, formatRand, slotLabel } from "@/lib/marketplace";

export const Route = createFileRoute("/rapid-earn/bookings")({
  head: () => ({
    meta: [
      { title: "My Bookings — Rapid Earn" },
      { name: "description", content: "Manage your Rapid Earn booking requests and game history." },
      { property: "og:title", content: "My Bookings — Rapid Earn" },
      { property: "og:description", content: "Accept, decline, cancel and review your Rapid Earn games." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: BookingsPage,
});

type Booking = {
  id: string;
  play_date: string;
  hour: number;
  rate: number;
  status: string;
  message: string | null;
  player_id: string;
  players: { full_name: string } | null;
};

function BookingsPage() {
  return (
    <PlayPageShell eyebrow="Your games" title="My bookings" intro="Games you've booked, and requests players have received.">
      <SignInGate redirect="/rapid-earn/bookings">{(user) => <BookingLists userId={user.id} />}</SignInGate>
    </PlayPageShell>
  );
}

function BookingLists({ userId }: { userId: string }) {
  const qc = useQueryClient();
  const { data: player } = useQuery({ queryKey: ["my-player", userId], queryFn: () => fetchMyPlayer(userId) });

  const customer = useQuery({
    queryKey: ["bookings-customer", userId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("bookings")
        .select("id, play_date, hour, rate, status, message, player_id, players(full_name)")
        .eq("customer_id", userId)
        .order("play_date", { ascending: false });
      if (error) throw error;
      return (data ?? []) as unknown as Booking[];
    },
  });

  const incoming = useQuery({
    queryKey: ["bookings-player", player?.id],
    enabled: Boolean(player?.id),
    queryFn: async () => {
      const { data, error } = await supabase
        .from("bookings")
        .select("id, play_date, hour, rate, status, message, player_id, players(full_name)")
        .eq("player_id", player!.id)
        .order("play_date", { ascending: false });
      if (error) throw error;
      return (data ?? []) as unknown as Booking[];
    },
  });

  async function setStatus(id: string, status: "confirmed" | "declined" | "completed" | "cancelled") {
    const { error } = await supabase.from("bookings").update({ status }).eq("id", id);
    if (error) { toast.error(error.message); return; }
    toast.success(`Booking ${status}.`);
    await qc.invalidateQueries({ queryKey: ["bookings-customer"] });
    await qc.invalidateQueries({ queryKey: ["bookings-player"] });
  }

  return (
    <div className="grid gap-8">
      {player ? (
        <Panel title="Requests for you">
          <List
            q={incoming}
            empty="No requests yet. Approved profiles appear in Browse Players."
            actions={(b) => (
              <>
                {b.status === "pending" && (
                  <>
                    <Btn onClick={() => setStatus(b.id, "confirmed")}>Accept</Btn>
                    <Btn muted onClick={() => setStatus(b.id, "declined")}>Decline</Btn>
                  </>
                )}
                {b.status === "confirmed" && (
                  <>
                    <Btn onClick={() => setStatus(b.id, "completed")}>Mark played</Btn>
                    <Btn muted onClick={() => setStatus(b.id, "cancelled")}>Cancel</Btn>
                  </>
                )}
              </>
            )}
          />
        </Panel>
      ) : null}
      <Panel title="Games you booked">
        <List
          q={customer}
          empty="You haven't booked anyone yet."
          actions={(b) => (
            <>
              {(b.status === "pending" || b.status === "confirmed") && (
                <Btn muted onClick={() => setStatus(b.id, "cancelled")}>Cancel</Btn>
              )}
              {b.status === "completed" && (
                <Link to="/rapid-earn/players/$playerId" params={{ playerId: b.player_id }} className="text-xs uppercase tracking-widest text-accent">
                  Leave review
                </Link>
              )}
            </>
          )}
        />
      </Panel>
    </div>
  );
}

function List({
  q,
  empty,
  actions,
}: {
  q: { data?: Booking[] | undefined; isLoading: boolean; error: unknown };
  empty: string;
  actions: (b: Booking) => React.ReactNode;
}) {
  if (q.isLoading) return <p className="text-sm text-muted-foreground">Loading…</p>;
  if (q.error) return <p className="text-sm text-destructive">Couldn't load bookings. Please refresh.</p>;
  if (!q.data?.length) return <p className="text-sm text-muted-foreground">{empty}</p>;
  return (
    <ul className="grid gap-3">
      {q.data.map((b) => (
        <li key={b.id} className="flex flex-wrap items-center justify-between gap-3 border border-border p-4 text-sm">
          <div>
            <p>
              <strong>{b.players?.full_name ?? "Player"}</strong> · {b.play_date} · {slotLabel(b.hour)} · {formatRand(b.rate)}
            </p>
            {b.message ? <p className="mt-1 text-xs text-muted-foreground">"{b.message}"</p> : null}
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs uppercase tracking-widest text-accent">{b.status}</span>
            {actions(b)}
          </div>
        </li>
      ))}
    </ul>
  );
}

function Btn({ children, onClick, muted }: { children: React.ReactNode; onClick: () => void; muted?: boolean }) {
  return (
    <button
      onClick={onClick}
      className={`border px-3 py-1.5 font-display text-[11px] font-extrabold uppercase tracking-widest ${
        muted ? "border-border text-muted-foreground" : "border-accent bg-accent text-accent-foreground"
      }`}
    >
      {children}
    </button>
  );
}
