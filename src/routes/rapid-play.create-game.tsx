import { createFileRoute } from "@tanstack/react-router";
import { PlayPageShell, Panel, ComingSoonNote, ActionButton, Field, inputClass } from "@/components/PlayUI";

export const Route = createFileRoute("/rapid-play/create-game")({
  head: () => ({
    meta: [
      { title: "Create a Game — Rapid Play by RapidPadel" },
      {
        name: "description",
        content:
          "Got a court but need players? Create a padel game, set the date, location, skill level and open spaces, and fill them fast.",
      },
      { property: "og:title", content: "Create a Game — Rapid Play" },
      { property: "og:description", content: "Post your padel game and fill your empty spaces." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CreateGamePage,
});

function CreateGamePage() {
  return (
    <PlayPageShell
      eyebrow="I need players"
      title={<>Create a game</>}
      intro="Already have a court or a game? Post it here, set your requirements and let Rapid Play fill your empty spaces."
    >
      <div className="grid gap-10 lg:grid-cols-[1.3fr_1fr]">
        <Panel title="Game details">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Game title">
              <input className={inputClass} placeholder="Friday social doubles" />
            </Field>
            <Field label="Location / venue">
              <input className={inputClass} placeholder="Club, suburb, city" />
            </Field>
            <Field label="Date">
              <input className={inputClass} type="date" />
            </Field>
            <Field label="Time">
              <input className={inputClass} type="time" />
            </Field>
            <Field label="Skill level">
              <select className={inputClass} defaultValue="Intermediate">
                {["Any level", "Beginner", "Intermediate", "Advanced", "Pro"].map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            </Field>
            <Field label="Game type">
              <select className={inputClass} defaultValue="Social">
                {["Social", "Competitive"].map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            </Field>
            <Field label="Available spaces">
              <select className={inputClass} defaultValue="2">
                {["1", "2", "3", "4"].map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            </Field>
            <Field label="Contact email">
              <input className={inputClass} type="email" placeholder="you@email.com" />
            </Field>
          </div>
          <div className="mt-6">
            <ActionButton>Create a game</ActionButton>
          </div>
          <ComingSoonNote>
            Game publishing connects when Rapid Play accounts go live. Nothing is posted yet.
          </ComingSoonNote>
        </Panel>

        <Panel title="Find players for this game">
          <p className="text-sm text-muted-foreground">
            Once your game is posted, matching players in your area and level will be suggested here
            so you can invite them directly.
          </p>
          <div className="mt-5 grid gap-3">
            {["Intermediate · 4km away", "Intermediate · 7km away", "Advanced · 9km away"].map((p) => (
              <div key={p} className="flex items-center gap-3 border border-border p-4">
                <div className="h-9 w-9 rounded-full bg-secondary" />
                <div>
                  <p className="text-eyebrow">Player profile</p>
                  <p className="text-xs text-muted-foreground">{p}</p>
                </div>
                <span className="text-eyebrow ml-auto border border-foreground px-4 py-1.5">Invite</span>
              </div>
            ))}
          </div>
          <ComingSoonNote>Player matching is a placeholder until profiles are connected.</ComingSoonNote>
        </Panel>
      </div>
    </PlayPageShell>
  );
}
