import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, Construction } from "lucide-react";
import { SiteHeader, SiteFooter } from "@/components/SiteChrome";

export function PlayPageShell({
  eyebrow,
  title,
  intro,
  children,
}: {
  eyebrow: string;
  title: ReactNode;
  intro: string;
  children: ReactNode;
}) {
  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <section className="surface-court border-b border-white/10">
        <div className="mx-auto grid max-w-7xl gap-4 px-5 py-16 md:py-20">
          <Link to="/rapid-play" className="text-eyebrow w-fit text-accent">
            ← Rapid Play
          </Link>
          <h1 className="max-w-3xl text-4xl leading-[0.92] uppercase md:text-6xl">{title}</h1>
          <p className="text-eyebrow text-accent">{eyebrow}</p>
          <p className="max-w-xl text-sm opacity-80 md:text-base">{intro}</p>
        </div>
      </section>
      <main className="mx-auto max-w-7xl px-5 py-16 md:py-20">{children}</main>
      <SiteFooter />
    </div>
  );
}

/** Marks UI that is structural only — backend connects later. */
export function ComingSoonNote({ children }: { children: ReactNode }) {
  return (
    <p className="mt-3 flex items-start gap-2 border border-dashed border-border p-3 text-xs text-muted-foreground">
      <Construction className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" />
      <span>{children}</span>
    </p>
  );
}

export function Panel({
  title,
  action,
  children,
}: {
  title: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="border border-border bg-card p-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
        <h2 className="font-display text-lg font-extrabold uppercase tracking-wide">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

export function Field({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <label className="grid gap-2">
      <span className="text-eyebrow text-muted-foreground">{label}</span>
      {children}
    </label>
  );
}

export const inputClass =
  "w-full border border-border bg-background px-4 py-3 text-sm outline-none focus:border-accent";

export function FilterBar({ fields }: { fields: { label: string; options: string[] }[] }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {fields.map((f) => (
        <Field key={f.label} label={f.label}>
          <select className={inputClass} aria-label={f.label} defaultValue={f.options[0]}>
            {f.options.map((o) => (
              <option key={o}>{o}</option>
            ))}
          </select>
        </Field>
      ))}
    </div>
  );
}

export function ActionButton({
  children,
  onClick,
}: {
  children: ReactNode;
  onClick?: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="inline-flex w-fit items-center gap-2 bg-accent px-6 py-3 font-display text-xs font-extrabold uppercase tracking-widest text-accent-foreground transition-transform hover:translate-x-0.5"
    >
      {children}
      <ArrowRight className="h-4 w-4" />
    </button>
  );
}
