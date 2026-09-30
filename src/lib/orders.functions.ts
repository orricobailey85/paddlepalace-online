import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const DOMAIN = "the-paddle-place-fkvtg-fp16qczm.myshopify.com";

export type CustomerOrder = {
  id: string;
  name: string;
  createdAt: string;
  financialStatus: string | null;
  fulfillmentStatus: string | null;
  total: string;
  currency: string;
  items: { title: string; quantity: number }[];
};

/**
 * Shopify is the source of truth for orders. A signed-in account is linked to
 * Shopify orders by its verified login email — never an email sent by the client.
 */
export const getMyShopifyOrders = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data } = await context.supabase.auth.getUser();
    const user = data.user;
    if (!user?.email || !user.email_confirmed_at) {
      return { orders: [] as CustomerOrder[], error: "Please confirm your email to see your orders." };
    }
    const token = process.env["SHOPIFY_ACCESS_TOKEN"];
    if (!token) return { orders: [] as CustomerOrder[], error: "Order history isn't available right now." };

    const email = user.email.replace(/["\\]/g, "");
    const query = `query($q: String!) { orders(first: 25, query: $q, sortKey: CREATED_AT, reverse: true) { edges { node {
      id name createdAt displayFinancialStatus displayFulfillmentStatus
      totalPriceSet { shopMoney { amount currencyCode } }
      lineItems(first: 20) { edges { node { title quantity } } }
    } } } }`;
    try {
      const res = await fetch(`https://${DOMAIN}/admin/api/2025-07/graphql.json`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Shopify-Access-Token": token },
        body: JSON.stringify({ query, variables: { q: `email:"${email}"` } }),
      });
      const json = (await res.json()) as {
        data?: { orders: { edges: { node: any }[] } };
        errors?: unknown;
      };
      if (!res.ok || json.errors || !json.data) {
        console.error("Shopify orders error", res.status, JSON.stringify(json.errors ?? {}));
        return { orders: [] as CustomerOrder[], error: "We couldn't load your orders. Please try again later." };
      }
      const orders: CustomerOrder[] = json.data.orders.edges.map(({ node }) => ({
        id: node.id,
        name: node.name,
        createdAt: node.createdAt,
        financialStatus: node.displayFinancialStatus ?? null,
        fulfillmentStatus: node.displayFulfillmentStatus ?? null,
        total: node.totalPriceSet.shopMoney.amount,
        currency: node.totalPriceSet.shopMoney.currencyCode,
        items: node.lineItems.edges.map((e: { node: { title: string; quantity: number } }) => e.node),
      }));
      return { orders, error: null as string | null };
    } catch (e) {
      console.error("Shopify orders fetch failed", e);
      return { orders: [] as CustomerOrder[], error: "We couldn't load your orders. Please try again later." };
    }
  });
