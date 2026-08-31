export type RapidPlayer = {
  id: string;
  rapidId: string;
  name: string;
  initials: string;
  location: string;
  distanceKm: number;
  level: "Unrated" | "Beginner" | "Developing" | "Intermediate" | "Advanced" | "Elite";
  rating: number | null;
  style: string;
  availability: string[];
  price: number;
  games: number;
  wins: number;
  reviews: number;
  verified: boolean;
  about: string;
  recent: { opponent: string; when: string; result: string }[];
};

export const RATING_LEVELS = [
  { label: "Unrated", copy: "New player — complete verified games to start building your rating." },
  { label: "Beginner", copy: "Learning the walls, positioning and basic rallies." },
  { label: "Developing", copy: "Consistent rallies, growing court awareness." },
  { label: "Intermediate", copy: "Solid technique, tactical play, reliable partner." },
  { label: "Advanced", copy: "Strong competitive record and match craft." },
  { label: "Elite", copy: "Top-tier performance, reviews and reliability." },
] as const;

export const PLAYERS: RapidPlayer[] = [
  {
    id: "rp10482",
    rapidId: "RP10482",
    name: "Jason M.",
    initials: "JM",
    location: "Johannesburg",
    distanceKm: 4,
    level: "Intermediate",
    rating: 4.8,
    style: "Aggressive / Competitive",
    availability: ["Friday 18:00–21:00", "Saturday 09:00–15:00"],
    price: 150,
    games: 64,
    wins: 41,
    reviews: 27,
    verified: true,
    about:
      "Six years on court, three of them competitive. I love a fast, high-intensity game but I'm happy to slow it down and help someone find their rhythm.",
    recent: [
      { opponent: "Thabo N.", when: "Sat 09:00", result: "Won 6–4, 6–3" },
      { opponent: "Lisa v.", when: "Wed 19:00", result: "Lost 4–6, 6–7" },
      { opponent: "Dean K.", when: "Sun 08:00", result: "Won 6–2, 6–4" },
    ],
  },
  {
    id: "rp10513",
    rapidId: "RP10513",
    name: "Nadia P.",
    initials: "NP",
    location: "Cape Town",
    distanceKm: 9,
    level: "Advanced",
    rating: 4.9,
    style: "Tactical / Controlled",
    availability: ["Tuesday 17:00–20:00", "Sunday 07:00–12:00"],
    price: 220,
    games: 118,
    wins: 86,
    reviews: 54,
    verified: true,
    about:
      "Former provincial tennis player, now fully padel. Strong on placement and patterns — great if you want to sharpen your tactics.",
    recent: [
      { opponent: "Kyle R.", when: "Sun 08:00", result: "Won 6–1, 6–4" },
      { opponent: "Amaan S.", when: "Thu 18:30", result: "Won 7–5, 6–4" },
      { opponent: "Marius B.", when: "Tue 17:00", result: "Lost 5–7, 6–3, 8–10" },
    ],
  },
  {
    id: "rp10627",
    rapidId: "RP10627",
    name: "Thabo N.",
    initials: "TN",
    location: "Pretoria",
    distanceKm: 21,
    level: "Developing",
    rating: 4.4,
    style: "Social / Fun",
    availability: ["Monday 18:00–20:00", "Saturday 15:00–19:00"],
    price: 90,
    games: 22,
    wins: 11,
    reviews: 9,
    verified: true,
    about: "Play twice a week and always up for a social hit. Beginners very welcome.",
    recent: [
      { opponent: "Jason M.", when: "Sat 09:00", result: "Lost 4–6, 3–6" },
      { opponent: "Sarah L.", when: "Mon 18:00", result: "Won 6–3, 6–4" },
    ],
  },
  {
    id: "rp10744",
    rapidId: "RP10744",
    name: "Lisa v.",
    initials: "LV",
    location: "Durban",
    distanceKm: 12,
    level: "Elite",
    rating: 5.0,
    style: "Power / Attacking",
    availability: ["Wednesday 06:00–10:00", "Friday 16:00–20:00"],
    price: 300,
    games: 204,
    wins: 168,
    reviews: 96,
    verified: true,
    about:
      "National circuit player and coach. Book me for a serious hit or a session focused on your smash and bandeja.",
    recent: [
      { opponent: "Nadia P.", when: "Fri 17:00", result: "Won 6–4, 7–6" },
      { opponent: "Jason M.", when: "Wed 19:00", result: "Won 6–4, 7–6" },
    ],
  },
  {
    id: "rp10890",
    rapidId: "RP10890",
    name: "Dean K.",
    initials: "DK",
    location: "Johannesburg",
    distanceKm: 7,
    level: "Beginner",
    rating: null,
    style: "Social / Learning",
    availability: ["Thursday 18:00–20:00", "Sunday 10:00–13:00"],
    price: 80,
    games: 3,
    wins: 1,
    reviews: 0,
    verified: false,
    about: "Three months into padel and completely hooked. Looking for patient partners to rally with.",
    recent: [{ opponent: "Jason M.", when: "Sun 08:00", result: "Lost 2–6, 4–6" }],
  },
  {
    id: "rp10933",
    rapidId: "RP10933",
    name: "Amaan S.",
    initials: "AS",
    location: "Cape Town",
    distanceKm: 3,
    level: "Intermediate",
    rating: 4.6,
    style: "Consistent / Defensive",
    availability: ["Tuesday 19:00–21:00", "Saturday 07:00–11:00"],
    price: 140,
    games: 47,
    wins: 25,
    reviews: 18,
    verified: true,
    about: "Defensive baseliner who never misses. Great practice partner if you want long, honest rallies.",
    recent: [
      { opponent: "Nadia P.", when: "Thu 18:30", result: "Lost 5–7, 4–6" },
      { opponent: "Dean K.", when: "Sat 07:00", result: "Won 6–2, 6–1" },
    ],
  },
];

export function getPlayer(id: string) {
  return PLAYERS.find((p) => p.id.toLowerCase() === id.toLowerCase());
}
