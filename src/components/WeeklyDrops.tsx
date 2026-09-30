import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Bell, Timer } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { countdownParts, fetchActiveDrop, pad } from "@/lib/marketplace";
import { fetchCollectionProducts } from "@/lib/shopify";
import { ProductCard } from "@/components/ProductCard";
import { inputClass } from "@/components/PlayUI";

function useCountdown(endsAt: string | undefined) {
  const [, tick] = useState(0);
  useEffect(() => {
    const id = setInterval(() => tick((n) => n + 1), 1000);
    return () => clearInterval(id);
  }, []);
  return endsAt ? countdownParts(endsAt) : null;
}

export function WeeklyDrops() {
  const { data: drop } = useQuery({ queryKey: ["active-drop"], queryFn: fetchActiveDrop });
  const { data: products, isLoading: productsLoading } = useQuery({
    queryKey: ["shopify-collection", "rapid-dropped"],
    queryFn: () => fetchCollectionProducts("rapid-dropped", 6).catch(() => []),
    staleTime: 60_000,
  });
  const countdown = useCountdown(drop?.ends_at);
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);

  async function notifyMe(e: React.FormEvent) {
    e.preventDefault();
    const value = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) || value.length > 255) {
      toast.error("Please enter a valid email address.");
      return;
    }
    setBusy(true);
    const { error } = await supabase.from("drop_notifications").insert({ email: value });
    setBusy(false);
    if (error && !error.message.includes("duplicate")) {
      toast.error("Could not sign you up. Please try again.");
      return;
    }
    setEmail("");
    toast.success("You're on the list — we'll tell you the moment the next drop lands.");
  }

  return (
    <section id="this-weeks-drops" className="scroll-mt-24">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-6 border-b border-border pb-5">
        <div>
          <span className="text-eyebrow text-accent">
            {drop?.code ?? "Drop 001"} · Limited weekly release
          </span>
          <h2 className="mt-2 text-3xl uppercase md:text-4xl">This week's drops</h2>
          {drop?.description ? (
            <p className="mt-2 max-w-xl text-sm text-muted-foreground">{drop.description}</p>
          ) : null}
        </div>
        {countdown ? (
          <div className="flex items-center gap-3 border border-accent/40 bg-accent/10 px-5 py-3">
            <Timer className="h-5 w-5 text-accent" />
            <p className="font-display text-lg font-extrabold uppercase tracking-widest text-accent">
              {countdown.ended
                ? "Drop closed"
                : `${countdown.days} days : ${pad(countdown.hours)} hours : ${pad(countdown.minutes)} minutes`}
            </p>
          </div>
        ) : null}
      </div>

      {productsLoading ? (
        <div
          className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
          aria-busy="true"
          aria-label="Loading this week's drops"
        >
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-96 animate-pulse border border-border bg-card" />
          ))}
        </div>
      ) : !products || products.length === 0 ? (
        <div className="border border-dashed border-border bg-card/40 p-10 text-center md:p-16">
          <p className="text-eyebrow text-accent">Next drop incoming</p>
          <h3 className="mt-3 text-2xl uppercase md:text-3xl">The next drop is being prepared</h3>
          <p className="mx-auto mt-3 max-w-md text-sm text-muted-foreground">
            We're hand-picking this week's finds right now. Sign up below and we'll tell you the
            moment they go live.
          </p>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => (
            <ProductCard key={product.node.id} product={product} showVendor />
          ))}
        </div>
      )}

      <form
        onSubmit={notifyMe}
        className="mt-10 flex flex-wrap items-end gap-3 border border-border bg-card p-6"
      >
        <div className="min-w-[16rem] flex-1">
          <p className="font-display text-lg font-extrabold uppercase">
            <Bell className="mr-2 inline h-4 w-4 text-accent" />
            Get notified
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            New drops land every week and sell out fast. We'll email you when the next one opens.
          </p>
          <input
            className={`${inputClass} mt-3`}
            type="email"
            value={email}
            maxLength={255}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@email.com"
          />
        </div>
        <button
          type="submit"
          disabled={busy}
          className="bg-accent px-6 py-3 font-display text-xs font-extrabold uppercase tracking-widest text-accent-foreground disabled:opacity-60"
        >
          Notify me
        </button>
      </form>
    </section>
  );
}
