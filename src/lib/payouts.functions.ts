import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export type PayoutState = {
  configured: boolean;
  hasPlayer: boolean;
  status: "not_started" | "pending" | "restricted" | "enabled";
  payoutsEnabled: boolean;
  requirementsDue: string[];
};

export const getPayoutStatus = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<PayoutState> => {
    const configured = Boolean(process.env["STRIPE_SECRET_KEY"]);
    const { data: player } = await context.supabase.from("players").select("id").eq("user_id", context.userId).maybeSingle();
    if (!player) return { configured, hasPlayer: false, status: "not_started", payoutsEnabled: false, requirementsDue: [] };
    const { data: acct } = await context.supabase
      .from("player_payout_accounts")
      .select("onboarding_status, payouts_enabled, requirements_due")
      .eq("player_id", player.id)
      .maybeSingle();
    return {
      configured,
      hasPlayer: true,
      status: acct?.onboarding_status ?? "not_started",
      payoutsEnabled: acct?.payouts_enabled ?? false,
      requirementsDue: acct?.requirements_due ?? [],
    };
  });

/** Creates (or reuses) a Stripe Express account and returns a Stripe-hosted onboarding link. Bank details are entered on Stripe only. */
export const startPayoutOnboarding = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { origin: string }) => {
    const u = new URL(d.origin);
    return { origin: u.origin };
  })
  .handler(async ({ context, data }) => {
    const key = process.env["STRIPE_SECRET_KEY"];
    if (!key) return { url: null, error: "Payouts aren't set up by Rapid Padel yet." };

    const { data: player } = await context.supabase
      .from("players")
      .select("id, status, contact_email")
      .eq("user_id", context.userId)
      .maybeSingle();
    if (!player) return { url: null, error: "Create a player profile first." };
    if (player.status !== "approved") return { url: null, error: "Your profile must be approved before payout setup." };

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: existing } = await supabaseAdmin
      .from("player_payout_accounts")
      .select("stripe_account_id")
      .eq("player_id", player.id)
      .maybeSingle();

    const stripe = async (path: string, body: Record<string, string>) => {
      const res = await fetch(`https://api.stripe.com/v1/${path}`, {
        method: "POST",
        headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams(body),
      });
      const json = (await res.json()) as { id?: string; url?: string; error?: { message?: string } };
      if (!res.ok) throw new Error(json.error?.message ?? "Stripe request failed");
      return json;
    };

    try {
      let accountId = existing?.stripe_account_id ?? null;
      if (!accountId) {
        const acct = await stripe("accounts", {
          type: "express",
          country: "ZA",
          "capabilities[transfers][requested]": "true",
          "business_type": "individual",
          "metadata[player_id]": player.id,
          ...(player.contact_email ? { email: player.contact_email } : {}),
        });
        accountId = acct.id!;
        await supabaseAdmin.from("player_payout_accounts").upsert({
          player_id: player.id,
          user_id: context.userId,
          stripe_account_id: accountId,
          onboarding_status: "pending",
        });
      }
      const link = await stripe("account_links", {
        account: accountId,
        type: "account_onboarding",
        refresh_url: `${data.origin}/rapid-earn/wallet?payout=refresh`,
        return_url: `${data.origin}/rapid-earn/wallet?payout=return`,
      });
      return { url: link.url ?? null, error: null as string | null };
    } catch (e) {
      console.error("Stripe onboarding failed", e);
      return { url: null, error: "Payout setup couldn't start. Please try again later." };
    }
  });
