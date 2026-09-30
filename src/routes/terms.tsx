import { createFileRoute } from "@tanstack/react-router";
import { LegalPage, legalHead } from "@/components/LegalPage";

export const Route = createFileRoute("/terms")({
  head: () => legalHead("Terms of Use", "The terms for shopping at Rapid Padel and using the Rapid Earn player marketplace.", "/terms"),
  component: () => (
    <LegalPage
      eyebrow="Legal"
      title="Terms of Use"
      updated="30 September 2026"
      sections={[
        { heading: "Using the site", body: <p>By using rapidpadel.co.za you agree to these terms. You must be 18 or older to create an account, buy products or offer games on Rapid Earn.</p> },
        { heading: "Store purchases", body: <p>All prices are in South African Rand (ZAR) and include VAT where applicable. Orders are confirmed once payment succeeds at checkout. See our Shipping and Returns policies for delivery and refund details.</p> },
        { heading: "Rapid Earn marketplace", body: <p>Rapid Padel connects customers with independent players. Players are not Rapid Padel employees. Only profiles approved by Rapid Padel are bookable. New players are fixed at R150 per game until they complete 5 games; rates are capped at R2,500 per game.</p> },
        { heading: "Bookings and payments", body: <p>A booking is a request until the player accepts. Either side may cancel an open booking. Online booking payments and payouts are not yet active; until they are, any payment for a game is arranged directly between customer and player and Rapid Padel is not a party to it.</p> },
        { heading: "Conduct", body: <p>Everyone must follow the Marketplace Safety & Conduct rules. We may suspend or remove accounts and profiles that break them.</p> },
        { heading: "Liability", body: <p>Padel is a physical sport. You play at your own risk. To the extent allowed by law, Rapid Padel is not liable for injury, loss or disputes arising from games arranged through Rapid Earn.</p> },
      ]}
    />
  ),
});
