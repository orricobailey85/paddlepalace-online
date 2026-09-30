import { createFileRoute } from "@tanstack/react-router";
import { LegalPage, legalHead } from "@/components/LegalPage";

export const Route = createFileRoute("/shipping")({
  head: () => legalHead("Shipping Policy", "Delivery areas, timelines and costs for Rapid Padel orders.", "/shipping"),
  component: () => (
    <LegalPage
      eyebrow="Help"
      title="Shipping"
      updated="30 September 2026"
      sections={[
        { heading: "Where we deliver", body: <p>We deliver across South Africa. Delivery costs are calculated at checkout before you pay.</p> },
        { heading: "Timelines", body: <p>Official RapidPadel Products usually dispatch within 1–3 business days. Rapid Dropped items are sourced from global partners and can take longer; the expected timeline is shown at checkout.</p> },
        { heading: "Tracking", body: <p>You'll receive an order confirmation and tracking details by email once your order ships.</p> },
        { heading: "Questions", body: <p>Email hello@rapidpadel.co.za with your order number.</p> },
      ]}
    />
  ),
});
