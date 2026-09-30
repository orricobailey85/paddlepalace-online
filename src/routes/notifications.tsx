import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { PlayPageShell } from "@/components/PlayUI";
import { SignInGate } from "@/components/SignInGate";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/notifications")({
  head: () => ({
    meta: [
      { title: "Notifications — Rapid Padel" },
      { name: "description", content: "Your Rapid Padel booking and profile updates." },
      { property: "og:title", content: "Notifications — Rapid Padel" },
      { property: "og:description", content: "Booking and profile updates." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: () => (
    <PlayPageShell eyebrow="Updates" title="Notifications" intro="Booking requests, responses and profile decisions.">
      <SignInGate redirect="/notifications">{(user) => <Feed userId={user.id} />}</SignInGate>
    </PlayPageShell>
  ),
});

function Feed({ userId }: { userId: string }) {
  const qc = useQueryClient();
  const q = useQuery({
    queryKey: ["notifications", userId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("notifications")
        .select("id, title, body, link, read_at, created_at")
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .limit(50);
      if (error) throw error;
      return data ?? [];
    },
  });

  async function markAll() {
    await supabase.from("notifications").update({ read_at: new Date().toISOString() }).eq("user_id", userId).is("read_at", null);
    await qc.invalidateQueries({ queryKey: ["notifications"] });
  }

  if (q.isLoading) return <p className="text-sm text-muted-foreground">Loading…</p>;
  if (q.error) return <p className="text-sm text-destructive">Couldn't load notifications.</p>;
  if (!q.data?.length) return <p className="text-sm text-muted-foreground">You're all caught up.</p>;
  return (
    <div>
      <button onClick={markAll} className="mb-4 text-xs uppercase tracking-widest text-accent">Mark all as read</button>
      <ul className="grid gap-3">
        {q.data.map((n) => (
          <li key={n.id} className={`border p-4 ${n.read_at ? "border-border" : "border-accent"}`}>
            <a href={n.link ?? "#"} className="block">
              <p className="font-display font-extrabold uppercase">{n.title}</p>
              {n.body ? <p className="mt-1 text-sm text-muted-foreground">{n.body}</p> : null}
              <p className="mt-2 text-xs text-muted-foreground">{new Date(n.created_at).toLocaleString("en-ZA")}</p>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
