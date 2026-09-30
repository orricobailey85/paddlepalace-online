import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Mail, MessageSquare, Truck } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import { SiteHeader, SiteFooter } from "@/components/SiteChrome";
import { supabase } from "@/integrations/supabase/client";

const schema = z.object({
  name: z.string().trim().min(1, "Please add your name").max(100),
  email: z.string().trim().email("Please enter a valid email").max(255),
  topic: z.string().max(50),
  message: z.string().trim().min(1, "Please write a message").max(2000),
});

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact — Rapid Padel" },
      {
        name: "description",
        content:
          "Get in touch with Rapid Padel about orders, shipping, returns or product questions.",
      },
      { property: "og:title", content: "Contact — Rapid Padel" },
      {
        property: "og:description",
        content: "Questions about orders, shipping or gear? Talk to the Rapid Padel team.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ContactPage,
});

const ITEMS = [
  {
    icon: Mail,
    title: "Email",
    copy: "hello@rapidpadel.co.za — we reply within one business day.",
  },
  {
    icon: Truck,
    title: "Orders & shipping",
    copy: "Order updates, delivery timelines and returns. Have your order number ready.",
  },
  {
    icon: MessageSquare,
    title: "Gear advice",
    copy: "Not sure which racket suits your game? Tell us your level and playing style.",
  },
];

function ContactPage() {
  const [form, setForm] = useState({ name: "", email: "", topic: "Order", message: "" });
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = schema.safeParse(form);
    if (!parsed.success) { toast.error(parsed.error.issues[0]!.message); return; }
    setBusy(true);
    const { error } = await supabase.from("contact_messages").insert(parsed.data);
    setBusy(false);
    if (error) { toast.error("Couldn't send your message. Please email us instead."); return; }
    setSent(true);
  }

  const field = "w-full border border-border bg-background px-3 py-2 text-sm";
  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-4xl px-5 py-20 md:py-28">
        <span className="text-eyebrow text-muted-foreground">Contact</span>
        <h1 className="mt-3 text-4xl uppercase md:text-6xl">Talk to us</h1>
        <p className="mt-4 max-w-lg text-muted-foreground">
          Questions about an order, a racket or something we should stock? We're quick to answer.
        </p>
        <div className="mt-12 grid gap-4 md:grid-cols-3">
          {ITEMS.map((item) => (
            <div key={item.title} className="border border-border bg-card p-6">
              <item.icon className="h-5 w-5 text-accent" />
              <h2 className="mt-4 font-display text-lg font-extrabold uppercase">{item.title}</h2>
              <p className="mt-2 text-sm text-muted-foreground">{item.copy}</p>
            </div>
          ))}
        </div>
        <section className="mt-12 border border-border bg-card p-6">
          <h2 className="font-display text-xl font-extrabold uppercase">Send a message</h2>
          {sent ? (
            <p className="mt-4 text-sm text-accent">Thanks — your message is in. We'll reply within one business day.</p>
          ) : (
            <form onSubmit={submit} className="mt-4 grid gap-4 md:grid-cols-2">
              <label className="grid gap-1 text-sm">Name
                <input className={field} value={form.name} maxLength={100} required onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </label>
              <label className="grid gap-1 text-sm">Email
                <input type="email" className={field} value={form.email} maxLength={255} required onChange={(e) => setForm({ ...form, email: e.target.value })} />
              </label>
              <label className="grid gap-1 text-sm md:col-span-2">Topic
                <select className={field} value={form.topic} onChange={(e) => setForm({ ...form, topic: e.target.value })}>
                  {["Order", "Returns", "Gear advice", "Rapid Earn", "Other"].map((t) => <option key={t}>{t}</option>)}
                </select>
              </label>
              <label className="grid gap-1 text-sm md:col-span-2">Message
                <textarea rows={5} className={field} value={form.message} maxLength={2000} required onChange={(e) => setForm({ ...form, message: e.target.value })} />
              </label>
              <button disabled={busy} className="bg-accent px-6 py-3 font-display text-xs font-extrabold uppercase tracking-widest text-accent-foreground disabled:opacity-60 md:w-fit">
                {busy ? "Sending…" : "Send message"}
              </button>
            </form>
          )}
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
