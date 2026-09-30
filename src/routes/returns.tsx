import { createFileRoute } from "@tanstack/react-router";
import { LegalPage, legalHead } from "@/components/LegalPage";

export const Route = createFileRoute("/returns")({
  head: () => legalHead("Returns & Refunds", "How to return a Rapid Padel product and get a refund.", "/returns"),
  component: () => (
    <LegalPage
      eyebrow="Help"
      title="Returns & Refunds"
      updated="30 September 2026"
      sections={[
        { heading: "Change of mind", body: <p>Return unused items in their original packaging within 7 days of delivery. Return shipping is for your account.</p> },
        { heading: "Faulty items", body: <p>Under the Consumer Protection Act you may return a defective product within 6 months for a repair, replacement or refund. Rackets damaged by impact during play are not considered defective.</p> },
        { heading: "How to return", body: <p>Email hello@rapidpadel.co.za with your order number and photos if the item is faulty. We'll send return instructions.</p> },
        { heading: "Refunds", body: <p>Approved refunds are paid to your original payment method within 10 business days of us receiving the item.</p> },
      ]}
    />
  ),
});
