import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import type { User } from "@supabase/supabase-js";
import { useSession } from "@/hooks/useSession";

/** Renders children only for signed-in users. Data access is still enforced by database rules. */
export function SignInGate({ redirect, children }: { redirect: string; children: (user: User) => ReactNode }) {
  const { user, loading } = useSession();
  if (loading) return <p className="text-sm text-muted-foreground">Checking your account…</p>;
  if (!user)
    return (
      <div className="border border-dashed border-border p-10 text-center">
        <p className="text-muted-foreground">Sign in to see this page.</p>
        <Link
          to="/auth"
          search={{ redirect }}
          className="mt-4 inline-block bg-accent px-6 py-3 font-display text-xs font-extrabold uppercase tracking-widest text-accent-foreground"
        >
          Sign in
        </Link>
      </div>
    );
  return <>{children(user)}</>;
}
