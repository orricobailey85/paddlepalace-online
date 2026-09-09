import { useEffect, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { CalendarDays, Check, Clock3, MapPin, X } from "lucide-react";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { Button } from "@/components/ui/button";
import { PlayPageShell } from "@/components/PlayUI";
import { supabase } from "@/integrations/supabase/client";
import { useSession } from "@/hooks/useSession";

export const Route = createFileRoute("/rapid-earn/bookings")({
  head: () => ({ meta: [
    { title: "My Game Offers — Rapid Padel" },
    { name: "description", content: "Review, accept and decline Rapid Padel game offers." },
    { property: "og:title", content: "My Game Offers — Rapid Padel" },
    { property: "og:description", content: "Manage your Rapid Padel game offers and completed matches." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ]}), component: BookingsPage,
});

type Booking = { id: string; play_date: string; hour: number; proposed_rate: number; status: "pending" | "confirmed" | "completed" | "cancelled" | "declined"; message: string | null; courts: { name: string } | null };

function BookingsPage() {
  const { user, loading } = useSession();
  const navigate = useNavigate();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [busy, setBusy] = useState("");
  async function load() {
    if (!user) return;
    const { data: player } = await supabase.from("players").select("id").eq("user_id", user.id).maybeSingle();
    if (!player) return;
    const { data, error } = await supabase.from("bookings").select("id, play_date, hour, proposed_rate, status, message, courts(name)").eq("player_id", player.id).order("play_date");
    if (error) toast.error(error.message); else setBookings((data ?? []) as Booking[]);
  }
  useEffect(() => { if (!loading && !user) navigate({ to: "/auth", search: { redirect: "/rapid-earn/bookings" } }); else load(); }, [loading, user]);
  async function update(id: string, status: Booking["status"]) {
    setBusy(id + status);
    const { error } = await supabase.from("bookings").update({ status }).eq("id", id);
    if (error) toast.error(error.message); else { toast.success(status === "confirmed" ? "Game offer accepted." : status === "declined" ? "Game offer declined." : "Game marked complete."); await load(); }
    setBusy("");
  }
  return <div className="min-h-screen bg-background"><SiteHeader /><PlayPageShell eyebrow="Rapid Earn" title="My game offers" description="You stay in control. Review every proposed price before accepting or declining.">
    <div className="grid gap-4">{bookings.length ? bookings.map((booking) => <article key={booking.id} className="border border-border bg-card p-5 md:flex md:items-center md:justify-between">
      <div><div className="flex flex-wrap items-center gap-3"><span className="text-eyebrow text-accent">{booking.status}</span><strong className="font-display text-2xl">R{booking.proposed_rate}</strong></div><div className="mt-3 flex flex-wrap gap-4 text-sm text-muted-foreground"><span className="flex gap-2"><CalendarDays className="h-4 w-4" />{booking.play_date}</span><span className="flex gap-2"><Clock3 className="h-4 w-4" />{String(booking.hour).padStart(2, "0")}:00</span>{booking.courts ? <span className="flex gap-2"><MapPin className="h-4 w-4" />{booking.courts.name}</span> : null}</div>{booking.message ? <p className="mt-3 text-sm">{booking.message}</p> : null}</div>
      <div className="mt-5 flex gap-2 md:mt-0">{booking.status === "pending" ? <><Button disabled={busy !== ""} onClick={() => update(booking.id, "confirmed")}><Check className="h-4 w-4" /> Accept</Button><Button disabled={busy !== ""} variant="outline" onClick={() => update(booking.id, "declined")}><X className="h-4 w-4" /> Decline</Button></> : null}{booking.status === "confirmed" ? <Button disabled={busy !== ""} onClick={() => update(booking.id, "completed")}>Mark completed</Button> : null}</div>
    </article>) : <div className="border border-dashed border-border p-10 text-center"><p className="text-muted-foreground">No game offers yet.</p><Button asChild variant="outline" className="mt-5"><Link to="/rapid-earn/players">Browse players</Link></Button></div>}</div>
  </PlayPageShell><SiteFooter /></div>;
}
