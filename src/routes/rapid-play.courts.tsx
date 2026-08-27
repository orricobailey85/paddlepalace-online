import { createFileRoute } from "@tanstack/react-router";
import { MapPin, Clock, Banknote } from "lucide-react";
import { PlayPageShell, Panel, FilterBar, ComingSoonNote, ActionButton, Field, inputClass } from "@/components/PlayUI";

export const Route = createFileRoute("/rapid-play/courts")({
  head: () => ({
    meta: [
      { title: "Find a Court — Rapid Play by RapidPadel" },
      {
        name: "description",
        content:
          "Search padel courts by location, view facilities, pricing and availability — or list your club on Rapid Play.",
      },
      { property: "og:title", content: "Find a Court — Rapid Play" },
      { property: "og:description", content: "Search padel courts or list your club with RapidPadel." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CourtsPage,
});

const COURTS = [
  { name: "Court listing", place: "Johannesburg", courts: "4 indoor courts", hours: "06:00 – 22:00", price: "From R240 / hr" },
  { name: "Court listing", place: "Cape Town", courts: "3 outdoor courts", hours: "07:00 – 21:00", price: "From R200 / hr" },
  { name: "Court listing", place: "Durban", courts: "2 covered courts", hours: "06:30 – 20:00", price: "From R180 / hr" },
];

function CourtsPage() {
  return (
    <PlayPageShell
      eyebrow="I need a court"
      title={<>Find a court</>}
      intro="Search courts by location, check facilities, pricing and availability. Court owners can list their club with RapidPadel."
    >
      <div className="grid gap-10">
        <Panel title="Search courts">
          <FilterBar
            fields={[
              { label: "Location", options: ["All locations", "Johannesburg", "Cape Town", "Durban", "Pretoria"] },
              { label: "Court type", options: ["Any", "Indoor", "Outdoor", "Covered"] },
              { label: "Date / time", options: ["Any time", "Today", "This week", "This weekend"] },
              { label: "Facilities", options: ["Any", "Parking", "Coaching", "Pro shop", "Bar / café"] },
            ]}
          />
          <div className="mt-6">
            <ActionButton>Search courts</ActionButton>
          </div>
          <ComingSoonNote>Court data and bookings connect once venues are onboarded.</ComingSoonNote>
        </Panel>

        <Panel title="Court listings">
          <div className="grid gap-4 md:grid-cols-3">
            {COURTS.map((c, i) => (
              <article key={i} className="border border-border p-5 transition-colors hover:border-accent/60">
                <div className="mb-4 aspect-[4/3] w-full bg-secondary" />
                <p className="font-display text-lg font-extrabold uppercase">{c.name}</p>
                <p className="mt-2 grid gap-1 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5" /> {c.place} · {c.courts}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" /> {c.hours}
                  </span>
                  <span className="flex items-center gap-1">
                    <Banknote className="h-3.5 w-3.5" /> {c.price}
                  </span>
                </p>
                <span className="text-eyebrow mt-4 inline-block border border-foreground px-5 py-2">
                  View court
                </span>
              </article>
            ))}
          </div>
          <ComingSoonNote>Example listings for layout. Booking will be enabled per venue.</ComingSoonNote>
        </Panel>

        <Panel title="List your court">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Club / facility name">
              <input className={inputClass} placeholder="Club name" />
            </Field>
            <Field label="Location">
              <input className={inputClass} placeholder="Address, suburb, city" />
            </Field>
            <Field label="Number of courts">
              <input className={inputClass} type="number" min={1} placeholder="4" />
            </Field>
            <Field label="Court types">
              <select className={inputClass} defaultValue="Indoor">
                {["Indoor", "Outdoor", "Covered", "Mixed"].map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            </Field>
            <Field label="Opening hours">
              <input className={inputClass} placeholder="06:00 – 22:00" />
            </Field>
            <Field label="Pricing">
              <input className={inputClass} placeholder="From R240 per hour" />
            </Field>
            <Field label="Contact name">
              <input className={inputClass} placeholder="Your name" />
            </Field>
            <Field label="Contact email / phone">
              <input className={inputClass} placeholder="you@club.com" />
            </Field>
          </div>
          <div className="mt-4">
            <Field label="Facilities">
              <textarea className={inputClass} rows={3} placeholder="Parking, coaching, pro shop, changerooms, bar..." />
            </Field>
          </div>
          <div className="mt-6">
            <ActionButton>List your court</ActionButton>
          </div>
          <ComingSoonNote>Court listings will be reviewed by RapidPadel once submissions go live.</ComingSoonNote>
        </Panel>
      </div>
    </PlayPageShell>
  );
}
