import { createFileRoute } from "@tanstack/react-router";
import { PlayPageShell, Panel, ComingSoonNote, ActionButton, Field, inputClass } from "@/components/PlayUI";

export const Route = createFileRoute("/rapid-play/earn")({
  head: () => ({
    meta: [
      { title: "Join RapidPadel — Earn with Rapid Play" },
      {
        name: "description",
        content:
          "Apply to become a RapidPadel game host, ambassador, representative or team member and build padel in your area.",
      },
      { property: "og:title", content: "Join RapidPadel — Earn with Rapid Play" },
      { property: "og:description", content: "Apply to host games and represent RapidPadel." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: EarnPage,
});

const ROLES = [
  { title: "Game host", copy: "Organise and run RapidPadel games at your local club." },
  { title: "Ambassador", copy: "Represent the brand in your community and grow the player base." },
  { title: "Representative", copy: "Work with clubs, coaches and retailers in your region." },
  { title: "Employee", copy: "Join the RapidPadel team full-time as we scale." },
];

function EarnPage() {
  return (
    <PlayPageShell
      eyebrow="I want to earn"
      title={<>Join RapidPadel</>}
      intro="Work with RapidPadel as a host, ambassador, representative or team member. Reward structures are being finalised."
    >
      <div className="grid gap-10">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {ROLES.map((r) => (
            <div key={r.title} className="border border-border bg-card p-6">
              <p className="text-eyebrow text-accent">RapidPadel</p>
              <p className="mt-2 font-display text-xl font-extrabold uppercase leading-none">{r.title}</p>
              <p className="mt-3 text-sm text-muted-foreground">{r.copy}</p>
            </div>
          ))}
        </div>

        <Panel title="Application">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Full name">
              <input className={inputClass} placeholder="Your name" />
            </Field>
            <Field label="Email">
              <input className={inputClass} type="email" placeholder="you@email.com" />
            </Field>
            <Field label="Phone">
              <input className={inputClass} type="tel" placeholder="+27 ..." />
            </Field>
            <Field label="Location">
              <input className={inputClass} placeholder="City or suburb" />
            </Field>
            <Field label="Role you're applying for">
              <select className={inputClass} defaultValue="Game host">
                {ROLES.map((r) => (
                  <option key={r.title}>{r.title}</option>
                ))}
              </select>
            </Field>
            <Field label="Skill level">
              <select className={inputClass} defaultValue="Intermediate">
                {["Beginner", "Intermediate", "Advanced", "Pro"].map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            </Field>
            <Field label="Padel experience">
              <select className={inputClass} defaultValue="1–3 years">
                {["Less than 1 year", "1–3 years", "3–5 years", "5+ years"].map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            </Field>
            <Field label="Availability">
              <select className={inputClass} defaultValue="Evenings">
                {["Weekdays", "Evenings", "Weekends", "Flexible", "Full-time"].map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            </Field>
          </div>
          <div className="mt-4 grid gap-4">
            <Field label="Relevant experience">
              <textarea className={inputClass} rows={3} placeholder="Coaching, events, sales, community building..." />
            </Field>
            <Field label="Why do you want to join RapidPadel?">
              <textarea className={inputClass} rows={4} placeholder="Tell us about you and your padel community." />
            </Field>
          </div>
          <div className="mt-6">
            <ActionButton>Submit application</ActionButton>
          </div>
          <ComingSoonNote>
            Applications will be submitted to RapidPadel once the Rapid Play backend is connected.
            Reward and commission structures will be published later.
          </ComingSoonNote>
        </Panel>
      </div>
    </PlayPageShell>
  );
}
