import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { PlayPageShell, Panel } from "@/components/PlayUI";
import { SignInGate } from "@/components/SignInGate";
import { supabase } from "@/integrations/supabase/client";
import { fetchMyPlayer, formatRand } from "@/lib/marketplace";

export const Route = createFileRoute("/rapid-earn/wallet")({
  head: () => ({
    meta: [
      { title: "Wallet — Rapid Earn" },
      { name: "description", content: "Your Rapid Earn earnings: pending, available and paid." },
      { property: "og:title", content: "Wallet — Rapid Earn" },
      { property: "og:description", content: "Track what you've earned from Rapid Earn games." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: () => (
    <PlayPageShell eyebrow="Earnings" title="Your wallet" intro="Every completed game is recorded here.">
      <SignInGate redirect="/rapid-earn/wallet">{(user) => <Wallet userId={user.id} />}</SignInGate>
    </PlayPageShell>
  ),
});

function Wallet({ userId }: { userId: string }) {
  const { data: player, isLoading } = useQuery({ queryKey: ["my-player", userId], queryFn: () => fetchMyPlayer(userId) });
  const ledger = useQuery({
    queryKey: ["ledger", player?.id],
    enabled: Boolean(player?.id),
    queryFn: async () => {
      const { data, error } = await supabase
        .from("wallet_ledger")
        .select("id, amount, status, description, created_at")
        .eq("player_id", player!.id)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });

  if (isLoading) return <p className="text-sm text-muted-foreground">Loading…</p>;
  if (!player)
    return (
      <p className="text-sm text-muted-foreground">
        You don't have a player profile yet.{" "}
        <Link to="/rapid-earn/create-profile" className="text-accent">Create one</Link> to start earning.
      </p>
    );

  const rows = ledger.data ?? [];
  const sum = (s: string) => rows.filter((r) => r.status === s).reduce((a, r) => a + r.amount, 0);

  return (
    <div className="grid gap-8">
      <div className="grid gap-4 sm:grid-cols-3">
        {[
          ["Pending", sum("pending")],
          ["Available", sum("available")],
          ["Paid out", sum("paid")],
        ].map(([label, v]) => (
          <div key={label} className="border border-border bg-card p-6">
            <p className="text-eyebrow text-muted-foreground">{label}</p>
            <p className="mt-2 font-display text-3xl font-extrabold">{formatRand(v as number)}</p>
          </div>
        ))}
      </div>
      <div className="border border-dashed border-accent/50 p-5 text-sm">
        <p className="font-display font-extrabold uppercase text-accent">Payouts not set up yet</p>
        <p className="mt-1 text-muted-foreground">
          Online payouts to your bank account aren't live yet. Earnings from completed games are recorded here as pending.
          Until payouts launch, customers pay you directly for games.
        </p>
      </div>
      <Panel title="History">
        {ledger.isLoading ? (
          <p className="text-sm text-muted-foreground">Loading…</p>
        ) : ledger.error ? (
          <p className="text-sm text-destructive">Couldn't load your history.</p>
        ) : rows.length === 0 ? (
          <p className="text-sm text-muted-foreground">No completed games yet.</p>
        ) : (
          <ul className="grid gap-2 text-sm">
            {rows.map((r) => (
              <li key={r.id} className="flex justify-between border-b border-border py-2">
                <span>
                  {r.description} · <span className="text-muted-foreground">{new Date(r.created_at).toLocaleDateString("en-ZA")}</span>
                </span>
                <span>
                  {formatRand(r.amount)} <span className="ml-2 text-xs uppercase tracking-widest text-accent">{r.status}</span>
                </span>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </div>
  );
}
