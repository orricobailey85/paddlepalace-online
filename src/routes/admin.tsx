import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { SiteHeader, SiteFooter } from "@/components/SiteChrome";
import { Panel, Field, inputClass } from "@/components/PlayUI";
import { ReportsAdmin, MessagesAdmin } from "@/components/AdminExtras";
import { PlayerPhoto } from "@/components/PlayerUI";
import { supabase } from "@/integrations/supabase/client";
import { useIsAdmin, useSession } from "@/hooks/useSession";
import {
  MAX_RATE,
  PLAYER_STATUSES,
  STATUS_LABEL,
  fetchActiveDrop,
  formatRand,
  slotLabel,
  type PlayerRecord,
  type PlayerStatus,
} from "@/lib/marketplace";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Admin — Rapid Padel Management" },
      { name: "description", content: "Manage player applications, bookings, reviews and weekly drops." },
      { property: "og:title", content: "Admin — Rapid Padel Management" },
      { property: "og:description", content: "Rapid Padel internal management console." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminPage,
});

function AdminPage() {
  const { user, loading } = useSession();
  const { data: isAdmin, isLoading: roleLoading } = useIsAdmin(user?.id);

  if (loading || (user && roleLoading)) {
    return <Shell>Checking your access…</Shell>;
  }
  if (!user) {
    return (
      <Shell>
        <p>
          Please{" "}
          <Link to="/auth" search={{ redirect: "/admin" }} className="text-accent underline-offset-4 hover:underline">
            sign in
          </Link>{" "}
          with your admin account.
        </p>
      </Shell>
    );
  }
  if (!isAdmin) {
    return <Shell>This area is for Rapid Padel administrators only.</Shell>;
  }
  return <AdminConsole />;
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-7xl px-5 py-20">
        <h1 className="text-4xl uppercase">Rapid Padel admin</h1>
        <div className="mt-4 text-sm text-muted-foreground">{children}</div>
      </main>
      <SiteFooter />
    </div>
  );
}

function AdminConsole() {
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<"players" | "bookings" | "reports" | "messages" | "drops" | "notify">("players");

  const { data: players = [] } = useQuery({
    queryKey: ["admin-players"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("players")
        .select(
          "*, provinces(name), player_areas(area_id, areas(id, name, province_id)), player_availability(weekday, hour), reviews(rating)",
        )
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as unknown as PlayerRecord[];
    },
  });

  const { data: bookings = [] } = useQuery({
    queryKey: ["admin-bookings"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("bookings")
        .select("*, players(full_name)")
        .order("play_date", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });

  const { data: drop } = useQuery({ queryKey: ["active-drop"], queryFn: fetchActiveDrop });

  const { data: subscribers = [] } = useQuery({
    queryKey: ["admin-notify"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("drop_notifications")
        .select("id, email, created_at")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });

  async function updatePlayer(id: string, patch: Record<string, unknown>) {
    const { error } = await supabase.from("players").update(patch as never).eq("id", id);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Player updated.");
    await queryClient.invalidateQueries({ queryKey: ["admin-players"] });
    await queryClient.invalidateQueries({ queryKey: ["approved-players"] });
  }

  async function updateBooking(id: string, status: string) {
    const { error } = await supabase.from("bookings").update({ status: status as never }).eq("id", id);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Booking updated.");
    await queryClient.invalidateQueries({ queryKey: ["admin-bookings"] });
    await queryClient.invalidateQueries({ queryKey: ["admin-players"] });
  }

  const tabs = [
    ["players", `Player applications (${players.length})`],
    ["bookings", `Bookings (${bookings.length})`],
    ["reports", "Reports"],
    ["messages", "Messages"],
    ["drops", "Weekly drop"],
    ["notify", `Notify list (${subscribers.length})`],
  ] as const;

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-7xl px-5 py-16">
        <h1 className="text-4xl uppercase md:text-5xl">Rapid Padel admin</h1>

        <div className="mt-6 flex flex-wrap gap-2">
          {tabs.map(([key, label]) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              className={`border px-4 py-2 font-display text-xs font-extrabold uppercase tracking-widest transition-colors ${
                tab === key ? "border-accent text-accent" : "border-border text-muted-foreground"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="mt-8 grid gap-6">
          {tab === "players" &&
            (players.length === 0 ? (
              <p className="text-sm text-muted-foreground">No player applications yet.</p>
            ) : (
              players.map((p) => (
                <Panel key={p.id} title={p.full_name}>
                  <div className="flex flex-wrap items-start gap-5">
                    <PlayerPhoto path={p.photo_url} name={p.full_name} />
                    <div className="min-w-0 flex-1 text-sm text-muted-foreground">
                      <p>
                        {p.skill_level} · {p.playing_style} · {p.provinces?.name ?? "—"}
                      </p>
                      <p className="mt-1">
                        Courts:{" "}
                        {p.player_areas.map((a) => a.areas?.name).filter(Boolean).join(", ") || "—"}
                      </p>
                      <p className="mt-1">
                        Availability: {p.player_availability.length} slot
                        {p.player_availability.length === 1 ? "" : "s"}
                      </p>
                      <p className="mt-1">
                        Rate {formatRand(p.rate)} · {p.games_completed} games completed
                      </p>
                      {p.bio ? <p className="mt-2 text-foreground">{p.bio}</p> : null}
                    </div>
                    <div className="grid w-full max-w-xs gap-3">
                      <Field label="Status">
                        <select
                          className={inputClass}
                          value={p.status}
                          onChange={(e) => updatePlayer(p.id, { status: e.target.value as PlayerStatus })}
                        >
                          {PLAYER_STATUSES.map((s) => (
                            <option key={s} value={s}>
                              {STATUS_LABEL[s]}
                            </option>
                          ))}
                        </select>
                      </Field>
                      <Field label="Games completed">
                        <input
                          className={inputClass}
                          type="number"
                          min={0}
                          defaultValue={p.games_completed}
                          onBlur={(e) =>
                            updatePlayer(p.id, { games_completed: Math.max(0, Number(e.target.value) || 0) })
                          }
                        />
                      </Field>
                      <Field label="Rate (ZAR)">
                        <input
                          className={inputClass}
                          type="number"
                          min={150}
                          max={MAX_RATE}
                          defaultValue={p.rate}
                          onBlur={(e) => updatePlayer(p.id, { rate: Number(e.target.value) || 150 })}
                        />
                      </Field>
                      <Field label="Note to player">
                        <input
                          className={inputClass}
                          defaultValue={p.admin_note ?? ""}
                          onBlur={(e) => updatePlayer(p.id, { admin_note: e.target.value || null })}
                          placeholder="Reason / feedback"
                        />
                      </Field>
                      <div className="flex gap-2">
                        <button
                          onClick={() => updatePlayer(p.id, { status: "approved" })}
                          className="flex-1 bg-accent px-4 py-2 font-display text-xs font-extrabold uppercase tracking-widest text-accent-foreground"
                        >
                          Approve
                        </button>
                        <button
                          onClick={() => updatePlayer(p.id, { status: "rejected" })}
                          className="flex-1 border border-border px-4 py-2 font-display text-xs font-extrabold uppercase tracking-widest"
                        >
                          Reject
                        </button>
                      </div>
                    </div>
                  </div>
                </Panel>
              ))
            ))}

          {tab === "bookings" &&
            (bookings.length === 0 ? (
              <p className="text-sm text-muted-foreground">No bookings yet.</p>
            ) : (
              <Panel title="All bookings">
                <ul className="grid gap-3">
                  {bookings.map((b) => (
                    <li
                      key={b.id}
                      className="flex flex-wrap items-center justify-between gap-3 border border-border p-4 text-sm"
                    >
                      <span>
                        <strong>{(b as { players?: { full_name?: string } }).players?.full_name}</strong> ·{" "}
                        {b.play_date} · {slotLabel(b.hour)} · {formatRand(b.rate)}
                      </span>
                      <select
                        className={`${inputClass} w-44`}
                        value={b.status}
                        onChange={(e) => updateBooking(b.id, e.target.value)}
                      >
                        {["pending", "confirmed", "completed", "cancelled"].map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </li>
                  ))}
                </ul>
              </Panel>
            ))}

          {tab === "drops" && <DropAdmin drop={drop ?? null} />}

          {tab === "reports" && <ReportsAdmin />}

          {tab === "messages" && <MessagesAdmin />}

          {tab === "notify" && (
            <Panel title="Drop notification sign-ups">
              {subscribers.length === 0 ? (
                <p className="text-sm text-muted-foreground">Nobody has signed up yet.</p>
              ) : (
                <ul className="grid gap-1 text-sm">
                  {subscribers.map((s) => (
                    <li key={s.id} className="flex justify-between border-b border-border py-2">
                      <span>{s.email}</span>
                      <span className="text-muted-foreground">
                        {new Date(s.created_at).toLocaleDateString("en-ZA")}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </Panel>
          )}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}

function DropAdmin({ drop }: { drop: Awaited<ReturnType<typeof fetchActiveDrop>> }) {
  const queryClient = useQueryClient();
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [image, setImage] = useState("");
  const [description, setDescription] = useState("");

  if (!drop) return <p className="text-sm text-muted-foreground">No active drop.</p>;

  async function saveDrop(patch: Record<string, unknown>) {
    if (!drop) return;
    const { error } = await supabase.from("drops").update(patch as never).eq("id", drop.id);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Drop updated.");
    await queryClient.invalidateQueries({ queryKey: ["active-drop"] });
  }

  async function addProduct() {
    if (!drop) return;
    if (!name.trim()) {
      toast.error("Add a product name.");
      return;
    }
    const { error } = await supabase.from("drop_products").insert({
      drop_id: drop.id,
      name: name.trim(),
      description: description.trim() || null,
      price: Number(price) || 0,
      image_url: image.trim() || null,
      sort_order: drop.drop_products.length,
    });
    if (error) {
      toast.error(error.message);
      return;
    }
    setName("");
    setPrice("");
    setImage("");
    setDescription("");
    toast.success("Product added to the drop.");
    await queryClient.invalidateQueries({ queryKey: ["active-drop"] });
  }

  async function removeProduct(id: string) {
    const { error } = await supabase.from("drop_products").delete().eq("id", id);
    if (error) {
      toast.error(error.message);
      return;
    }
    await queryClient.invalidateQueries({ queryKey: ["active-drop"] });
  }

  return (
    <div className="grid gap-6">
      <Panel title={`${drop.code} — ${drop.title}`}>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Drop title">
            <input className={inputClass} defaultValue={drop.title} onBlur={(e) => saveDrop({ title: e.target.value })} />
          </Field>
          <Field label="Drop code">
            <input className={inputClass} defaultValue={drop.code} onBlur={(e) => saveDrop({ code: e.target.value })} />
          </Field>
          <Field label="Starts">
            <input
              className={inputClass}
              type="datetime-local"
              defaultValue={drop.starts_at.slice(0, 16)}
              onBlur={(e) => saveDrop({ starts_at: new Date(e.target.value).toISOString() })}
            />
          </Field>
          <Field label="Ends">
            <input
              className={inputClass}
              type="datetime-local"
              defaultValue={drop.ends_at.slice(0, 16)}
              onBlur={(e) => saveDrop({ ends_at: new Date(e.target.value).toISOString() })}
            />
          </Field>
        </div>
      </Panel>

      <Panel title="Drop products">
        <ul className="grid gap-2">
          {drop.drop_products.map((p) => (
            <li key={p.id} className="flex flex-wrap items-center justify-between gap-3 border border-border p-3 text-sm">
              <span>
                {p.name} · {formatRand(Number(p.price))} · {p.status}
              </span>
              <button onClick={() => removeProduct(p.id)} className="text-xs uppercase tracking-widest text-accent">
                Remove
              </button>
            </li>
          ))}
        </ul>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <Field label="Product name">
            <input className={inputClass} value={name} onChange={(e) => setName(e.target.value)} />
          </Field>
          <Field label="Price (ZAR)">
            <input className={inputClass} type="number" value={price} onChange={(e) => setPrice(e.target.value)} />
          </Field>
          <Field label="Image URL">
            <input className={inputClass} value={image} onChange={(e) => setImage(e.target.value)} />
          </Field>
          <Field label="Description">
            <input
              className={inputClass}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </Field>
        </div>
        <button
          onClick={addProduct}
          className="mt-4 bg-accent px-6 py-3 font-display text-xs font-extrabold uppercase tracking-widest text-accent-foreground"
        >
          Add product to drop
        </button>
      </Panel>
    </div>
  );
}
