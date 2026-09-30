import { createFileRoute } from "@tanstack/react-router";
import { LegalPage, legalHead } from "@/components/LegalPage";

export const Route = createFileRoute("/privacy")({
  head: () => legalHead("Privacy Policy", "How Rapid Padel collects, uses and protects your personal information under POPIA.", "/privacy"),
  component: () => (
    <LegalPage
      eyebrow="Legal"
      title="Privacy Policy"
      updated="30 September 2026"
      sections={[
        { heading: "Who we are", body: <p>Rapid Padel operates rapidpadel.co.za, a padel store and the Rapid Earn player marketplace. We process personal information in line with the Protection of Personal Information Act (POPIA).</p> },
        { heading: "What we collect", body: <p>Account details (name, email), order and delivery details handled by our checkout provider, and for Rapid Earn players: profile photo, province, courts, availability, rates, bookings and reviews. We never store card details — payments are processed by our secure checkout provider.</p> },
        { heading: "How we use it", body: <p>To fulfil orders, run bookings between players, show approved player profiles publicly, prevent abuse, and answer your messages. We don't sell your information.</p> },
        { heading: "What is public", body: <p>Only approved player profiles are public, and they show first name details, photo, skill, style, courts, availability, rate and reviews. Contact details, ID information and booking history are never shown publicly.</p> },
        { heading: "Your rights", body: <p>You can ask to access, correct or delete your information at any time by emailing hello@rapidpadel.co.za. You may also lodge a complaint with the Information Regulator.</p> },
      ]}
    />
  ),
});
