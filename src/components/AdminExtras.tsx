import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Panel, inputClass } from "@/components/PlayUI";
import { supabase } from "@/integrations/supabase/client";

type ReportStatus = "open" | "reviewing" | "resolved" | "dismissed";

export function ReportsAdmin() {
  const qc = useQueryClient();
  const q = useQuery({
    queryKey: ["admin-reports"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("player_reports")
        .select("id, reason, details, status, created_at, player_id, players(full_name)")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });
  async function setStatus(id: string, status: ReportStatus) {
    const { error } = await supabase.from("player_reports").update({ status }).eq("id", id);
    if (error) {
      toast.error(error.message);
      return;
    }
    await qc.invalidateQueries({ queryKey: ["admin-reports"] });
  }
  if (q.isLoading) return <p className="text-sm text-muted-foreground">Loading…</p>;
  if (q.error) return <p className="text-sm text-destructive">Couldn't load reports.</p>;
  if (!q.data?.length) return <p className="text-sm text-muted-foreground">No reports.</p>;
  return (
    <Panel title="Player reports">
      <ul className="grid gap-3">
        {q.data.map((r) => (
          <li key={r.id} className="flex flex-wrap items-start justify-between gap-3 border border-border p-4 text-sm">
            <div>
              <strong>{(r as { players?: { full_name?: string } | null }).players?.full_name}</strong> · {r.reason}
              {r.details ? <p className="mt-1 text-muted-foreground">{r.details}</p> : null}
              <p className="mt-1 text-xs text-muted-foreground">{new Date(r.created_at).toLocaleString("en-ZA")}</p>
            </div>
            <select className={`${inputClass} w-40`} value={r.status} onChange={(e) => setStatus(r.id, e.target.value as ReportStatus)}>
              {["open", "reviewing", "resolved", "dismissed"].map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

export function MessagesAdmin() {
  const qc = useQueryClient();
  const q = useQuery({
    queryKey: ["admin-messages"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("contact_messages")
        .select("id, name, email, topic, message, handled, created_at")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });
  async function toggle(id: string, handled: boolean) {
    const { error } = await supabase.from("contact_messages").update({ handled }).eq("id", id);
    if (error) {
      toast.error(error.message);
      return;
    }
    await qc.invalidateQueries({ queryKey: ["admin-messages"] });
  }
  if (q.isLoading) return <p className="text-sm text-muted-foreground">Loading…</p>;
  if (q.error) return <p className="text-sm text-destructive">Couldn't load messages.</p>;
  if (!q.data?.length) return <p className="text-sm text-muted-foreground">No messages.</p>;
  return (
    <Panel title="Contact messages">
      <ul className="grid gap-3">
        {q.data.map((m) => (
          <li key={m.id} className="border border-border p-4 text-sm">
            <div className="flex flex-wrap justify-between gap-2">
              <span>
                <strong>{m.name}</strong> · <a className="text-accent" href={`mailto:${m.email}`}>{m.email}</a> · {m.topic}
              </span>
              <label className="flex items-center gap-2 text-xs">
                <input type="checkbox" checked={m.handled} onChange={(e) => toggle(m.id, e.target.checked)} /> Handled
              </label>
            </div>
            <p className="mt-2 whitespace-pre-wrap text-muted-foreground">{m.message}</p>
          </li>
        ))}
      </ul>
    </Panel>
  );
}
