import { createFileRoute } from "@tanstack/react-router";
import { LegalPage, legalHead } from "@/components/LegalPage";

export const Route = createFileRoute("/marketplace-safety")({
  head: () => legalHead("Marketplace Safety & Conduct", "Safety guidelines and conduct rules for Rapid Earn players and customers.", "/marketplace-safety"),
  component: () => (
    <LegalPage
      eyebrow="Rapid Earn"
      title="Safety & Conduct"
      updated="30 September 2026"
      sections={[
        { heading: "Meet at courts", body: <p>Only meet at the public court or club listed in the booking. Never meet at private homes.</p> },
        { heading: "Keep it on Rapid Padel", body: <p>Keep booking details on the platform so there is a record if something goes wrong.</p> },
        { heading: "Respect", body: <p>No harassment, discrimination, threats or inappropriate behaviour. Show up on time, or cancel early.</p> },
        { heading: "Honest profiles and reviews", body: <p>Profiles must use your real name and photo. Reviews can only be left after a completed game, and must be honest.</p> },
        { heading: "Report a problem", body: <p>Use "Report player" on any player profile, or email hello@rapidpadel.co.za. In an emergency, call 10111 or 112 first.</p> },
      ]}
    />
  ),
});
