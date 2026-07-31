import { Link } from "@tanstack/react-router";
import { CartDrawer } from "@/components/CartDrawer";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 border-b bg-background/85 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5">
        <Link to="/" className="flex items-center gap-2">
          <span className="grid h-8 w-8 place-items-center rounded-full bg-accent font-display text-sm font-extrabold text-accent-foreground">
            P
          </span>
          <span className="font-display text-lg font-extrabold tracking-tight">
            The Padel Place
          </span>
        </Link>
        <nav className="hidden items-center gap-7 text-sm font-medium md:flex">
          <a href="/#padels" className="hover:text-muted-foreground">
            Padel Rackets
          </a>
          <a href="/#accessories" className="hover:text-muted-foreground">
            Accessories
          </a>
          <a href="/#all" className="hover:text-muted-foreground">
            Shop all
          </a>
        </nav>
        <CartDrawer />
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="surface-court mt-24">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-5 py-12 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-display text-xl font-extrabold">The Padel Place</p>
          <p className="text-sm opacity-70">Padel rackets, grips and gear for every court.</p>
        </div>
        <p className="text-sm opacity-60">
          © {new Date().getFullYear()} The Padel Place. Secure checkout by Shopify.
        </p>
      </div>
    </footer>
  );
}
