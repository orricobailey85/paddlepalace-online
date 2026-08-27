import { createFileRoute } from "@tanstack/react-router";
import { MapPin, CalendarDays, Users } from "lucide-react";
import { PlayPageShell, Panel, FilterBar, ComingSoonNote, ActionButton, Field, inputClass } from "@/components/PlayUI";

export const Route = createFileRoute("/rapid-play/play")({
  head: () => ({
    meta: [
      { title: "Find a Game — Rapid Play by RapidPadel" },
      {
        name: "description",
        content:
          "Find padel players and games near you. Search by location, skill level and date, then join social or competitive matches.",
      },
      { property: "og:title", content: "Find a Game — Rapid Play" },
      { property: "og:description", content: "Find players, find games, join games and find courts." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PlayPage,
});

const GAMES = [
  { title: "Friday social doubles", place: "Bryanston, JHB", when: "Fri 18:00", level: "Intermediate", spaces: 2 },
  { title: "Competitive 4s", place: "Sea Point, CPT", when: "Sat 07:30", level: "Advanced", spaces: 1 },
  { title: "Beginners hit & giggle", place: "Umhlanga, DBN", when: "Sun 09:00", level: "Beginner", spaces: 3 },
];

const PLAYERS = [
  { name: "Player profile", level: "Intermediate", place: "Johannesburg" },
  { name: "Player profile", level: "Advanced", place: "Cape Town" },
  { name: "Player profile", level: "Beginner", place: "Durban" },
];

function PlayPage() {
  return (
    <PlayPageShell
      eyebrow="I want to play"
      title={<>Find a game</>}
      intro="Register as a player, build your profile and find games, players and courts near you — social or competitive."
    >
      <div className="grid gap-10">
        <Panel title="Search games">
          <FilterBar
            fields={[
              { label: "Location", options: ["All locations", "Johannesburg", "Cape Town", "Durban", "Pretoria"] },
              { label: "Skill level", options: ["Any level", "Beginner", "Intermediate", "Advanced", "Pro"] },
              { label: "Date / time", options: ["Any time", "Today", "This week", "This weekend", "Next 30 days"] },
              { label: "Game type", options: ["All games", "Social", "Competitive"] },
            ]}
          />
          <div className="mt-6">
            <ActionButton>Search games</ActionButton>
          </div>
          <ComingSoonNote>Live game search connects once the Rapid Play backend is switched on.</ComingSoonNote>
        </Panel>

        <Panel title="Game listings">
          <div className="grid gap-4">
            {GAMES.map((g) => (
              <article
                key={g.title}
                className="flex flex-wrap items-center justify-between gap-4 border border-border p-5 transition-colors hover:border-accent/60"
              >
                <div>
                  <p className="font-display text-lg font-extrabold uppercase">{g.title}</p>
                  <p className="mt-1 flex flex-wrap gap-4 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" /> {g.place}
                    </span>
                    <span className="flex items-center gap-1">
                      <CalendarDays className="h-3.5 w-3.5" /> {g.when}
                    </span>
                    <span className="flex items-center gap-1">
                      <Users className="h-3.5 w-3.5" /> {g.spaces} spaces · {g.level}
                    </span>
                  </p>
                </div>
                <span className="text-eyebrow border border-foreground px-5 py-2">Join game</span>
              </article>
            ))}
          </div>
          <ComingSoonNote>Example listings shown for layout. Joining games activates with player accounts.</ComingSoonNote>
        </Panel>

        <Panel title="Find players">
          <div className="grid gap-4 sm:grid-cols-3">
            {PLAYERS.map((p, i) => (
              <div key={i} className="border border-border p-5">
                <div className="h-12 w-12 rounded-full bg-secondary" />
                <p className="text-eyebrow mt-4">{p.name}</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {p.level} · {p.place}
                </p>
              </div>
            ))}
          </div>
        </Panel>

        <Panel title="Register as a player">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Full name">
              <input className={inputClass} placeholder="Your name" />
            </Field>
            <Field label="Email">
              <input className={inputClass} type="email" placeholder="you@email.com" />
            </Field>
            <Field label="Location">
              <input className={inputClass} placeholder="City or suburb" />
            </Field>
            <Field label="Skill level">
              <select className={inputClass} defaultValue="Beginner">
                {["Beginner", "Intermediate", "Advanced", "Pro"].map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            </Field>
          </div>
          <div className="mt-6">
            <ActionButton>Create player profile</ActionButton>
          </div>
          <ComingSoonNote>Player accounts are not live yet — this form will be connected soon.</ComingSoonNote>
        </Panel>
      </div>
    </PlayPageShell>
  );
}
