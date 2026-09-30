import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

/**
 * Returns a short-lived signed URL for an approved player's photo.
 * The player-photos bucket is private and storage reads are owner-bound,
 * so directory photos are issued server-side only after confirming the
 * photo belongs to an approved player. Owners read their own photo
 * directly via the storage policy.
 */
export const getPlayerPhotoUrl = createServerFn({ method: "GET" })
  .inputValidator((d) => z.object({ path: z.string().min(1).max(500) }).parse(d))
  .handler(async ({ data }) => {
    const path = data.path;
    if (path.includes("..")) return { url: null };

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const { data: player } = await supabaseAdmin
      .from("players")
      .select("id")
      .eq("photo_url", path)
      .eq("status", "approved")
      .maybeSingle();

    if (!player) return { url: null };

    const { data: signed } = await supabaseAdmin.storage
      .from("player-photos")
      .createSignedUrl(path, 60 * 60);
    return { url: signed?.signedUrl ?? null };
  });
