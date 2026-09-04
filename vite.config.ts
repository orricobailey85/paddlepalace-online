// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

// This project has two production targets with incompatible requirements:
//
//   * Lovable's sandbox builds the SSR worker it hosts at paddlepalace-online.lovable.app.
//   * cPanel shared hosting (Apache + PHP 8.4, no Node runtime) can only serve
//     static files, so it needs a prerendered SPA shell and no server bundle.
//
// Detected with the same env vars @lovable.dev/vite-tanstack-config uses for its
// own sandbox check, so Lovable's build keeps its existing behaviour byte for
// byte and only local/CI builds switch to the static target.
const isLovableSandbox =
  process.env["LOVABLE_SANDBOX"] === "1" || !!process.env["DEV_SERVER__PROJECT_PATH"];

export default defineConfig({
  // Nitro only exists to emit a server bundle. cPanel has nothing to run it, so
  // skip it and let Vite write the plain dist/client + dist/server layout that
  // the prerender step expects. Spread rather than `nitro: undefined`, which
  // `exactOptionalPropertyTypes` rejects — the key has to be absent, not unset.
  ...(isLovableSandbox ? {} : { nitro: false as const }),

  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },

    ...(isLovableSandbox
      ? {}
      : {
          // Prerender the app shell at build time so Apache has real HTML to
          // serve; the router then resolves the route on the client. Nothing in
          // this app needs SSR — every route fetches from Shopify's Storefront
          // API in the browser, and there are no server functions.
          spa: {
            enabled: true,
            prerender: {
              // Defaults to `/_shell` -> `_shell.html`. Apache's DirectoryIndex
              // needs `index.html`, which is also what the .htaccess SPA
              // fallback rewrites unmatched paths to.
              outputPath: "/index",
            },
          },
        }),
  },
});
