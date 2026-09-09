import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const verificationSchema = z.object({
  idNumber: z.string().regex(/^\d{13}$/, "Enter a valid 13-digit South African ID number."),
});

function isValidSouthAfricanId(value: string) {
  const digits = value.split("").map(Number);
  const date = value.slice(0, 6);
  const year = Number(date.slice(0, 2));
  const month = Number(date.slice(2, 4));
  const day = Number(date.slice(4, 6));
  const nowYear = new Date().getFullYear() % 100;
  const fullYear = year <= nowYear ? 2000 + year : 1900 + year;
  const parsed = new Date(fullYear, month - 1, day);
  if (parsed.getFullYear() !== fullYear || parsed.getMonth() !== month - 1 || parsed.getDate() !== day) return false;

  let sum = 0;
  for (let index = 0; index < 12; index += 1) {
    let digit = digits[index] ?? 0;
    if (index % 2 === 1) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
  }
  return (10 - (sum % 10)) % 10 === digits[12];
}

export const submitPlayerVerification = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => verificationSchema.parse(data))
  .handler(async ({ data, context }) => {
    if (!isValidSouthAfricanId(data.idNumber)) {
      throw new Error("That South African ID number is not valid.");
    }

    const { data: player, error: playerError } = await context.supabase
      .from("players")
      .select("id, photo_url")
      .eq("user_id", context.userId)
      .single();
    if (playerError || !player) throw new Error("Save your player profile before submitting verification.");

    const bytes = new TextEncoder().encode(`${context.userId}:${data.idNumber}`);
    const digest = await crypto.subtle.digest("SHA-256", bytes);
    const idNumberHash = Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");

    const { error } = await context.supabase.from("player_verifications").upsert(
      {
        player_id: player.id,
        user_id: context.userId,
        id_number_last4: data.idNumber.slice(-4),
        id_number_hash: idNumberHash,
        id_status: "pending",
        mobile_status: "pending",
        email_status: context.claims.email ? "verified" : "pending",
        photo_status: player.photo_url ? "pending" : "unverified",
        consent_at: new Date().toISOString(),
      },
      { onConflict: "user_id" },
    );
    if (error) throw new Error(error.message);
    return { lastFour: data.idNumber.slice(-4) };
  });