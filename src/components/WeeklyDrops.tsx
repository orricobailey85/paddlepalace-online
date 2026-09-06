import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Bell, Timer } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { countdownParts, fetchActiveDrop, formatRand, pad } from "@/lib/marketplace";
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
  const { data: drop, isLoading } = useQuery({ queryKey: ["active-drop"], queryFn: fetchActiveDrop });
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
          <span className="text-eyebrow text-accent">{drop?.code ?? "Drop 001"} · Limited weekly release</span>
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

      {isLoading ? (
        <div className="grid gap-5 md:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-72 animate-pulse rounded-2xl border border-border bg-card" />
          ))}
        </div>
      ) : !drop || drop.drop_products.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
          This week's drop lands soon. Sign up below and we'll tell you the moment it goes live.
        </p>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {drop.drop_products.map((p, index) => (
            <article
              key={p.id}
              className="flex flex-col overflow-hidden rounded-2xl border border-border bg-card transition-[transform,border-color,box-shadow] duration-300 hover:-translate-y-1 hover:border-accent/60 hover:shadow-glow"
            >
              <div className="relative aspect-[4/3] bg-secondary">
                {p.image_url ? (
                  <img src={p.image_url} alt={p.name} loading="lazy" className="h-full w-full object-cover" />
                ) : (
                  <div className="grid h-full w-full place-items-center font-display text-4xl font-extrabold uppercase text-accent/30">
                    Rapid
                  </div>
                )}
                <span className="absolute left-4 top-4 bg-accent px-3 py-1 font-display text-[0.65rem] font-extrabold uppercase tracking-widest text-accent-foreground">
                  {drop.code.replace(/\s?\d+$/, "")} {pad(index + 1)}
                </span>
              </div>
              <div className="flex flex-1 flex-col gap-2 p-5">
                <h3 className="font-display text-lg font-extrabold uppercase leading-tight">{p.name}</h3>
                {p.description ? (
                  <p className="text-sm text-muted-foreground">{p.description}</p>
                ) : null}
                <div className="mt-auto flex items-center justify-between pt-4">
                  <p className="font-display text-xl font-extrabold">{formatRand(Number(p.price))}</p>
                  <span className="text-eyebrow rounded-full border border-accent/50 px-3 py-1 text-accent">
                    {p.status}
                  </span>
                </div>
              </div>
            </article>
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
