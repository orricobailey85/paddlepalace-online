import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { SiteHeader, SiteFooter } from "@/components/SiteChrome";
import { SignInGate } from "@/components/SignInGate";
import { getMyShopifyOrders } from "@/lib/orders.functions";
import { formatRand } from "@/lib/marketplace";

export const Route = createFileRoute("/account/orders")({
  head: () => ({
    meta: [
      { title: "My Orders — Rapid Padel" },
      { name: "description", content: "Your Rapid Padel order history." },
      { property: "og:title", content: "My Orders — Rapid Padel" },
      { property: "og:description", content: "Track your Rapid Padel orders." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: () => (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-4xl px-5 py-16 md:py-24">
        <span className="text-eyebrow text-muted-foreground">Account</span>
        <h1 className="mt-3 text-4xl uppercase md:text-6xl">My orders</h1>
        <p className="mt-3 text-sm text-muted-foreground">Orders placed with the email you sign in with.</p>
        <div className="mt-10">
          <SignInGate redirect="/account/orders">{() => <Orders />}</SignInGate>
        </div>
      </main>
      <SiteFooter />
    </div>
  ),
});

function Orders() {
  const fetchOrders = useServerFn(getMyShopifyOrders);
  const q = useQuery({ queryKey: ["shopify-orders"], queryFn: () => fetchOrders() });
  if (q.isLoading) return <p className="text-sm text-muted-foreground">Loading your orders…</p>;
  if (q.error) return <p className="text-sm text-destructive">We couldn't load your orders. Please try again later.</p>;
  if (q.data?.error) return <p className="text-sm text-destructive">{q.data.error}</p>;
  if (!q.data?.orders.length)
    return (
      <p className="text-sm text-muted-foreground">
        No orders yet. <Link to="/rapidpadel-products" className="text-accent">Start shopping</Link>.
      </p>
    );
  return (
    <ul className="grid gap-4">
      {q.data.orders.map((o) => (
        <li key={o.id} className="border border-border bg-card p-5">
          <div className="flex flex-wrap justify-between gap-2">
            <p className="font-display font-extrabold uppercase">{o.name}</p>
            <p className="font-display font-extrabold">
              {o.currency === "ZAR" ? formatRand(Number(o.total)) : `${o.currency} ${o.total}`}
            </p>
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            {new Date(o.createdAt).toLocaleDateString("en-ZA")} · {o.financialStatus?.toLowerCase()} ·{" "}
            {o.fulfillmentStatus?.toLowerCase()}
          </p>
          <ul className="mt-3 text-sm text-muted-foreground">
            {o.items.map((i, idx) => (
              <li key={idx}>
                {i.quantity} × {i.title}
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ul>
  );
}
