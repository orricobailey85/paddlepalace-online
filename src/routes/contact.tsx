import { createFileRoute } from "@tanstack/react-router";
import { Mail, MessageSquare, Truck } from "lucide-react";
import { SiteHeader, SiteFooter } from "@/components/SiteChrome";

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
      </main>
      <SiteFooter />
    </div>
  );
}
