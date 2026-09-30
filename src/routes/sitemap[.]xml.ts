import { createFileRoute } from "@tanstack/react-router";
import { createClient } from "@supabase/supabase-js";

const BASE = "https://rapidpadel.co.za";
const STATIC = [
  "/", "/rapidpadel-products", "/rapid-dropped", "/rapid-earn", "/rapid-earn/players",
  "/about", "/contact", "/privacy", "/terms", "/shipping", "/returns", "/marketplace-safety",
];

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        const urls = [...STATIC];
        try {
          const key = process.env["SUPABASE_PUBLISHABLE_KEY"]!;
          const sb = createClient(process.env["SUPABASE_URL"]!, key, {
            auth: { persistSession: false },
            global: {
              fetch: (input, init) => {
                const h = new Headers(init?.headers);
                if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`) h.delete("Authorization");
                h.set("apikey", key);
                return fetch(input, { ...init, headers: h });
              },
            },
          });
          const { data } = await sb.from("players").select("id").eq("status", "approved").limit(1000);
          for (const p of data ?? []) urls.push(`/rapid-earn/players/${p.id}`);
        } catch {
          /* static list only */
        }
        const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls
          .map((u) => `<url><loc>${BASE}${u}</loc></url>`)
          .join("")}</urlset>`;
        return new Response(xml, { headers: { "content-type": "application/xml" } });
      },
    },
  },
});
