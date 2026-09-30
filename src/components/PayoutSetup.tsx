import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { getPayoutStatus, startPayoutOnboarding } from "@/lib/payouts.functions";

const LABEL = {
  not_started: "Not started",
  pending: "Setup in progress",
  restricted: "More information needed",
  enabled: "Payouts enabled",
} as const;

export function PayoutSetup() {
  const status = useServerFn(getPayoutStatus);
  const start = useServerFn(startPayoutOnboarding);
  const q = useQuery({ queryKey: ["payout-status"], queryFn: () => status() });
  const [busy, setBusy] = useState(false);

  async function go() {
    setBusy(true);
    const res = await start({ data: { origin: window.location.origin } });
    setBusy(false);
    if (res.url) window.location.href = res.url;
    else toast.error(res.error ?? "Couldn't start payout setup.");
  }

  if (q.isLoading) return <p className="text-sm text-muted-foreground">Checking payout setup…</p>;
  const s = q.data;
  if (!s?.configured)
    return (
      <div className="border border-dashed border-accent/50 p-5 text-sm">
        <p className="font-display font-extrabold uppercase text-accent">Payouts not set up yet</p>
        <p className="mt-1 text-muted-foreground">
          Rapid Padel hasn't switched on bank payouts yet. Earnings from completed games are recorded here as pending.
          Until payouts launch, customers pay you directly for games.
        </p>
      </div>
    );
  return (
    <div className="border border-accent/50 p-5 text-sm">
      <p className="font-display font-extrabold uppercase text-accent">Payout account: {LABEL[s.status]}</p>
      <p className="mt-1 text-muted-foreground">
        Bank details are entered securely with our payments partner, never on Rapid Padel.
      </p>
      {s.requirementsDue.length ? (
        <p className="mt-2 text-xs text-muted-foreground">Still needed: {s.requirementsDue.length} item(s).</p>
      ) : null}
      {s.status !== "enabled" && (
        <button
          onClick={go}
          disabled={busy || !s.hasPlayer}
          className="mt-4 bg-accent px-5 py-3 font-display text-xs font-extrabold uppercase tracking-widest text-accent-foreground disabled:opacity-60"
        >
          {busy ? "Opening…" : s.status === "not_started" ? "Set up payouts" : "Continue setup"}
        </button>
      )}
    </div>
  );
}
