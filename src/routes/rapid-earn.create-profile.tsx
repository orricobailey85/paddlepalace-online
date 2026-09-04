import { useEffect, useRef, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Camera, X } from "lucide-react";
import { PlayPageShell, Panel, Field, inputClass, ComingSoonNote, ActionButton } from "@/components/PlayUI";

export const Route = createFileRoute("/rapid-earn/create-profile")({
  head: () => ({
    meta: [
      { title: "Create Your Rapid Earner Profile — RapidPadel" },
      {
        name: "description",
        content:
          "Join the RapidPadel Player Network: set your level, location, availability, playing style and booking rate, then get discovered and booked by players near you.",
      },
      { property: "og:title", content: "Create Your Rapid Earner Profile — RapidPadel" },
      {
        property: "og:description",
        content: "Build your player profile, set your rate and start earning from your padel games.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CreateProfilePage,
});

const MAX_PHOTO_BYTES = 5 * 1024 * 1024;

function CreateProfilePage() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [photoName, setPhotoName] = useState<string | null>(null);
  const [photoError, setPhotoError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (photoUrl) URL.revokeObjectURL(photoUrl);
    };
  }, [photoUrl]);

  function handleFile(file: File | undefined) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setPhotoError("Please choose an image file (JPG, PNG or WebP).");
      return;
    }
    if (file.size > MAX_PHOTO_BYTES) {
      setPhotoError("That image is larger than 5 MB. Please choose a smaller one.");
      return;
    }
    setPhotoError(null);
    setPhotoUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return URL.createObjectURL(file);
    });
    setPhotoName(file.name);
  }

  function clearPhoto() {
    setPhotoUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
    setPhotoName(null);
    setPhotoError(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  return (
    <PlayPageShell
      eyebrow="Join the Rapid Earner Network"
      title={<>Create your player profile</>}
      intro="Set up your Rapid Earner Profile in minutes. You choose your availability and your booking rate — RapidPadel handles discovery, bookings and secure payments."
    >
      <div className="grid gap-8">
        <Panel title="Your details">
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
          </div>
          <div
            className="mt-4 flex flex-wrap items-center gap-4 rounded-2xl border border-dashed border-border p-5"
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              handleFile(e.dataTransfer.files?.[0]);
            }}
          >
            <input
              ref={fileInputRef}
              id="profile-photo"
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={(e) => handleFile(e.target.files?.[0])}
            />
            {photoUrl ? (
              <img
                src={photoUrl}
                alt="Profile photo preview"
                className="h-16 w-16 rounded-full border border-accent/40 object-cover"
              />
            ) : (
              <span className="grid h-12 w-12 place-items-center rounded-full bg-accent/10 text-accent">
                <Camera className="h-5 w-5" />
              </span>
            )}
            <div className="min-w-0 flex-1">
              <p className="font-display text-sm font-extrabold uppercase">Profile photo</p>
              <p className="mt-1 truncate text-xs text-muted-foreground">
                {photoError ?? photoName ?? "A clear, friendly photo gets you booked more often. JPG, PNG or WebP, max 5 MB."}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <label
                htmlFor="profile-photo"
                className="cursor-pointer rounded-full border border-accent/50 px-4 py-2 font-display text-xs font-extrabold uppercase tracking-widest text-accent"
              >
                {photoUrl ? "Change" : "Upload photo"}
              </label>
              {photoUrl && (
                <button
                  type="button"
                  onClick={clearPhoto}
                  aria-label="Remove photo"
                  className="grid h-8 w-8 place-items-center rounded-full border border-border text-muted-foreground transition-colors hover:text-accent"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        </Panel>

        <Panel title="Your game">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Playing level">
              <select className={inputClass} defaultValue="Unrated">
                {["Unrated", "Beginner", "Developing", "Intermediate", "Advanced", "Elite"].map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            </Field>
            <Field label="Playing style">
              <select className={inputClass} defaultValue="Social / Fun">
                {[
                  "Social / Fun",
                  "Consistent / Defensive",
                  "Tactical / Controlled",
                  "Aggressive / Competitive",
                  "Power / Attacking",
                ].map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            </Field>
            <Field label="Years playing">
              <select className={inputClass} defaultValue="1–3 years">
                {["Less than 1 year", "1–3 years", "3–5 years", "5+ years"].map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            </Field>
            <Field label="Home club / court">
              <input className={inputClass} placeholder="Where you usually play" />
            </Field>
          </div>
        </Panel>

        <Panel title="Availability & rate">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Available days">
              <select className={inputClass} defaultValue="Weekends">
                {["Weekdays", "Evenings", "Weekends", "Flexible"].map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            </Field>
            <Field label="Available times">
              <input className={inputClass} placeholder="e.g. Fri 18:00–21:00, Sat 09:00–15:00" />
            </Field>
            <Field label="Booking price per game (ZAR)">
              <input className={inputClass} type="number" min={0} placeholder="150" />
            </Field>
            <Field label="Travel distance">
              <select className={inputClass} defaultValue="Within 25 km">
                {["Within 5 km", "Within 10 km", "Within 25 km", "Within 50 km"].map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            </Field>
          </div>
          <div className="mt-4">
            <Field label="About me">
              <textarea
                className={inputClass}
                rows={4}
                placeholder="Tell players about your game, your style and what a session with you looks like."
              />
            </Field>
          </div>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <ActionButton>Create my player profile</ActionButton>
            <Link
              to="/rapid-earn/players"
              className="text-eyebrow inline-flex items-center gap-2 text-accent"
            >
              Browse players <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <ComingSoonNote>
            Profiles, verification, bookings and payouts activate when the Rapid Earn backend goes
            live. RapidPadel deducts a platform service fee from each successful booking.
          </ComingSoonNote>
        </Panel>
      </div>
    </PlayPageShell>
  );
}
