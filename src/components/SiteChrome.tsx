import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Menu, X, Wallet } from "lucide-react";
import { CartDrawer } from "@/components/CartDrawer";
import { SearchDialog } from "@/components/SearchDialog";
import brandMark from "@/assets/rapid-padel-mark.png";

export const NAV_LINKS = [
  { label: "Home", to: "/" },
  { label: "RapidPadel Products", to: "/rapidpadel-products" },
  { label: "Rapid Dropped", to: "/rapid-dropped" },
  { label: "Rapid Earn", to: "/rapid-earn" },
  { label: "About Us", to: "/about" },
] as const;

export const FOOTER_LINKS = [...NAV_LINKS, { label: "Contact", to: "/contact" }] as const;

const ACCOUNT_LINKS = [
  { label: "Find a player", to: "/rapid-earn/players" },
  { label: "Become a player", to: "/rapid-earn/create-profile" },
  { label: "My bookings", to: "/rapid-earn/bookings" },
  { label: "Wallet", to: "/rapid-earn/wallet" },
  { label: "Notifications", to: "/notifications" },
  { label: "My orders", to: "/account/orders" },
] as const;

const LEGAL_LINKS = [
  { label: "Shipping", to: "/shipping" },
  { label: "Returns & Refunds", to: "/returns" },
  { label: "Privacy", to: "/privacy" },
  { label: "Terms", to: "/terms" },
  { label: "Safety & Conduct", to: "/marketplace-safety" },
] as const;


export function SiteHeader() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/90 backdrop-blur">
      <div className="relative mx-auto flex min-h-20 max-w-7xl items-center justify-between gap-4 px-5 py-2 md:min-h-28">
        <div className="flex items-center">
          <button
            aria-label="Menu"
            onClick={() => setMobileOpen((v) => !v)}
            className="grid h-9 w-9 place-items-center rounded-none border border-transparent transition-colors hover:border-border hover:bg-secondary lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
          <nav className="hidden items-center gap-5 lg:flex">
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
        </div>

        <Link
          to="/"
          aria-label="Rapid Padel home"
          className="pointer-events-auto absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-1"
        >
          <img
            src={brandMark}
            alt="Rapid Padel"
            className="h-9 w-auto object-contain drop-shadow-[0_0_14px_oklch(0.85_0.24_130/0.55)] md:h-14"
          />
          <span className="font-display text-[0.62rem] font-extrabold uppercase leading-none tracking-[0.32em] text-accent drop-shadow-[0_0_10px_oklch(0.85_0.24_130/0.45)] md:text-sm">
            Rapid Padel
          </span>
        </Link>

        <div className="flex items-center gap-1">
          <SearchDialog />
          <Link
            to="/rapid-earn"
            className="inline-flex items-center gap-2 rounded-full bg-accent px-3 py-2 font-display text-[0.65rem] font-extrabold uppercase tracking-widest text-accent-foreground transition-transform hover:translate-x-0.5 md:px-4"
          >
            <Wallet className="h-4 w-4" />
            <span className="hidden sm:inline">Rapid WALLET</span>
          </Link>
          <CartDrawer />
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
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
          {[
            ["Explore", FOOTER_LINKS],
            ["Rapid Earn", ACCOUNT_LINKS],
            ["Help", LEGAL_LINKS],
          ].map(([title, links]) => (
            <div key={title as string}>
              <p className="text-eyebrow opacity-60">{title as string}</p>
              <ul className="mt-4 space-y-2 text-sm">
                {(links as readonly { label: string; to: string }[]).map((item) => (
                  <li key={item.label}>
                    <Link to={item.to as "/"} className="opacity-80 transition-opacity hover:opacity-100">
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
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
