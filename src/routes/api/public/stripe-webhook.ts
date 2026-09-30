import { createFileRoute } from "@tanstack/react-router";
import { createHmac, timingSafeEqual } from "crypto";

function verify(body: string, header: string, secret: string) {
  const parts = Object.fromEntries(header.split(",").map((p) => p.split("=") as [string, string]));
  const t = parts["t"];
  const sigs = header.split(",").filter((p) => p.startsWith("v1=")).map((p) => p.slice(3));
  if (!t || !sigs.length) return false;
  if (Math.abs(Date.now() / 1000 - Number(t)) > 300) return false;
  const expected = Buffer.from(createHmac("sha256", secret).update(`${t}.${body}`).digest("hex"));
  return sigs.some((s) => {
    const b = Buffer.from(s);
    return b.length === expected.length && timingSafeEqual(b, expected);
  });
}

export const Route = createFileRoute("/api/public/stripe-webhook")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const secret = process.env["STRIPE_WEBHOOK_SECRET"];
        // Not configured yet: acknowledge without processing anything.
        if (!secret) return new Response("Webhook not configured", { status: 200 });
        const body = await request.text(); // raw body for signature check
        const sig = request.headers.get("stripe-signature") ?? "";
        if (!verify(body, sig, secret)) return new Response("Invalid signature", { status: 400 });

        const event = JSON.parse(body) as { id: string; type: string; account?: string; data: { object: any } };
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

        // Idempotency: first insert wins; replays are acknowledged and skipped.
        const { error: dup } = await supabaseAdmin
          .from("stripe_events")
          .insert({ id: event.id, type: event.type, account_id: event.account ?? null });
        if (dup) return new Response("ok");

        if (event.type === "account.updated") {
          const a = event.data.object as {
            id: string;
            details_submitted: boolean;
            payouts_enabled: boolean;
            requirements?: { currently_due?: string[]; disabled_reason?: string | null };
          };
          const due = a.requirements?.currently_due ?? [];
          const status = a.payouts_enabled ? "enabled" : a.requirements?.disabled_reason ? "restricted" : "pending";
          await supabaseAdmin
            .from("player_payout_accounts")
            .update({
              details_submitted: a.details_submitted,
              payouts_enabled: a.payouts_enabled,
              requirements_due: due,
              onboarding_status: status,
            })
            .eq("stripe_account_id", a.id);
        }
        return new Response("ok");
      },
    },
  },
});
