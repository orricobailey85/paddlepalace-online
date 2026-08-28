import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Menu, X } from "lucide-react";
import { CartDrawer } from "@/components/CartDrawer";
import { SearchDialog } from "@/components/SearchDialog";
import brandLogoAsset from "@/assets/rapid-padel-brand.png.asset.json";

export const NAV_LINKS = [
  { label: "Home", to: "/" },
  { label: "RapidPadel Products", to: "/rapidpadel-products" },
  { label: "Rapid Dropped", to: "/rapid-dropped" },
  { label: "Rapid Play", to: "/rapid-play" },
  { label: "About Us", to: "/about" },
] as const;

export const FOOTER_LINKS = [...NAV_LINKS, { label: "Contact", to: "/contact" }] as const;


export function SiteHeader() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/90 backdrop-blur">
      <div className="mx-auto grid h-16 max-w-7xl grid-cols-[auto_1fr_auto] items-center gap-4 px-5">
        <Link to="/" className="flex min-w-0 items-center gap-2">
          <img
            src={brandLogoAsset.url}
            alt="Rapid Padel"
            className="h-8 w-auto shrink-0 object-contain md:h-10"
          />
          <span className="truncate font-display text-lg font-extrabold tracking-tight uppercase">
            Rapid Padel
          </span>
        </Link>

        <nav className="hidden items-center justify-center gap-5 lg:flex">
          {NAV_LINKS.map((item) => (
            <Link
              key={item.label}
              to={item.to}
              className="text-eyebrow relative py-1 transition-colors after:absolute after:bottom-0 after:left-0 after:h-px after:w-0 after:bg-accent after:transition-all hover:after:w-full"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-1 justify-self-end">
          <SearchDialog />
          <CartDrawer />
          <button
            aria-label="Menu"
            onClick={() => setMobileOpen((v) => !v)}
            className="grid h-9 w-9 place-items-center rounded-none border border-transparent transition-colors hover:border-border hover:bg-secondary lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav className="border-t border-border bg-background lg:hidden">
          <div className="mx-auto flex max-w-7xl flex-col px-5 py-2">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.label}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className="text-eyebrow border-b border-border py-4 last:border-b-0"
              >
                {item.label}
              </Link>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="surface-court mt-24">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-16 md:grid-cols-[2fr_1fr]">
        <div className="max-w-md">
          <p className="font-display text-2xl font-extrabold uppercase tracking-tight">Rapid Padel</p>
          <p className="mt-3 text-sm opacity-70">
            A modern padel brand built around discovering better gear and solving the problems players
            face on and off the court.
          </p>
        </div>
        <div>
          <p className="text-eyebrow opacity-60">Explore</p>
          <ul className="mt-4 space-y-2 text-sm">
            {FOOTER_LINKS.map((item) => (
              <li key={item.label}>
                <Link to={item.to} className="opacity-80 transition-opacity hover:opacity-100">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto max-w-7xl px-5 py-6 text-sm opacity-60">
          © {new Date().getFullYear()} Rapid Padel. Secure checkout.
        </div>
      </div>
    </footer>
  );
}
