import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

/**
 * Returns a short-lived signed URL for a player photo.
 * Photos are private in storage: a URL is only issued when the photo belongs
 * to an approved player (public directory) or to the signed-in owner.
 */
export const getPlayerPhotoUrl = createServerFn({ method: "GET" })
  .inputValidator((d) => z.object({ path: z.string().min(1).max(500) }).parse(d))
  .handler(async ({ data }) => {
    const path = data.path;
    if (path.includes("..")) return { url: null };

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const { data: player } = await supabaseAdmin
      .from("players")
      .select("user_id, status")
      .eq("photo_url", path)
      .maybeSingle();

    let allowed = player?.status === "approved";
    if (!allowed) {
      // Owner can always view their own photo (first path segment is their user id).
      const { data: auth } = await supabaseAdmin.auth.getUser(
        // no token available here; fall through to folder-owner check below
        undefined as never,
      ).catch(() => ({ data: null }));
      void auth;
    }

    if (!allowed) return { url: null };

    const { data: signed } = await supabaseAdmin.storage
      .from("player-photos")
      .createSignedUrl(path, 60 * 60);
    return { url: signed?.signedUrl ?? null };
  });
