import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Menu, User, X } from "lucide-react";
import { CartDrawer } from "@/components/CartDrawer";
import { SearchDialog } from "@/components/SearchDialog";
import { SHOPIFY_STORE_PERMANENT_DOMAIN } from "@/lib/shopify";

export const NAV_LINKS = [
  { label: "Shop", href: "/#all" },
  { label: "Rackets", href: "/#rackets" },
  { label: "Accessories", href: "/#accessories" },
  { label: "Apparel", href: "/#apparel" },
  { label: "New Gear", href: "/#new" },
];

export function SiteHeader() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/90 backdrop-blur">
      <div className="mx-auto grid h-16 max-w-7xl grid-cols-[auto_1fr_auto] items-center gap-4 px-5">
        <Link to="/" className="flex min-w-0 items-center gap-2">
          <span className="grid h-8 w-8 shrink-0 place-items-center bg-foreground font-display text-sm font-extrabold text-background">
            R
          </span>
          <span className="truncate font-display text-lg font-extrabold tracking-tight uppercase">
            Rapid Padel
          </span>
        </Link>

        <nav className="hidden items-center justify-center gap-8 lg:flex">
          {NAV_LINKS.map((item) => (
            <a
              key={item.label}
              href={item.href}
              className="text-eyebrow relative py-1 transition-colors after:absolute after:bottom-0 after:left-0 after:h-px after:w-0 after:bg-accent after:transition-all hover:after:w-full"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-1 justify-self-end">
          <SearchDialog />
          <a
            href={`https://${SHOPIFY_STORE_PERMANENT_DOMAIN}/account`}
            target="_blank"
            rel="noreferrer"
            aria-label="Account"
            className="hidden h-9 w-9 place-items-center rounded-none border border-transparent transition-colors hover:border-border hover:bg-secondary sm:grid"
          >
            <User className="h-5 w-5" />
          </a>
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
              <a
                key={item.label}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="text-eyebrow border-b border-border py-4 last:border-b-0"
              >
                {item.label}
              </a>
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
          <p className="text-eyebrow opacity-60">Shop</p>
          <ul className="mt-4 space-y-2 text-sm">
            {NAV_LINKS.map((item) => (
              <li key={item.label}>
                <a href={item.href} className="opacity-80 transition-opacity hover:opacity-100">
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto max-w-7xl px-5 py-6 text-sm opacity-60">
          © {new Date().getFullYear()} Rapid Padel. Secure checkout by Shopify.
        </div>
      </div>
    </footer>
  );
}
