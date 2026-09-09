import { supabase } from "@/integrations/supabase/client";

export const SKILL_LEVELS = ["Beginner", "Intermediate", "Advanced"] as const;
export type SkillLevel = (typeof SKILL_LEVELS)[number];

export const PLAYING_STYLES = [
  "Social / Fun",
  "Defensive Wall",
  "Tactical",
  "Aggressive",
  "All-Rounder",
] as const;
export type PlayingStyle = (typeof PLAYING_STYLES)[number];

export const PREFERRED_POSITIONS = ["Left", "Right", "Either"] as const;
export type PreferredPosition = (typeof PREFERRED_POSITIONS)[number];

export const PLAYER_STATUSES = ["draft", "submitted", "under_review", "approved", "rejected"] as const;
export type PlayerStatus = (typeof PLAYER_STATUSES)[number];

export const STATUS_LABEL: Record<PlayerStatus, string> = {
  draft: "Draft",
  submitted: "Submitted",
  under_review: "Under review",
  approved: "Approved",
  rejected: "Rejected",
};

/** weekday matches JS getDay(): 0 = Sunday */
export const DAYS = [
  { weekday: 1, label: "Monday", short: "Mon" },
  { weekday: 2, label: "Tuesday", short: "Tue" },
  { weekday: 3, label: "Wednesday", short: "Wed" },
  { weekday: 4, label: "Thursday", short: "Thu" },
  { weekday: 5, label: "Friday", short: "Fri" },
  { weekday: 6, label: "Saturday", short: "Sat" },
  { weekday: 0, label: "Sunday", short: "Sun" },
] as const;

/** Bookable hourly slots, 05:00 through 21:00 start times. */
export const HOURS = Array.from({ length: 17 }, (_, i) => i + 5);

export const pad = (n: number) => String(n).padStart(2, "0");
export const slotLabel = (hour: number) => `${pad(hour)}:00–${pad(hour + 1)}:00`;

export const STARTER_RATE = 150;
export const MAX_RATE = 2500;
export const RATE_UNLOCK_GAMES = 5;

export type Province = { id: string; name: string; sort_order: number };
export type Area = { id: string; name: string; province_id: string };
export type City = { id: string; name: string; province_id: string; sort_order: number };
export type Court = {
  id: string;
  name: string;
  province_id: string;
  city_id: string;
  address: string | null;
  sort_order: number;
};

export type PlayerAvailabilitySlot = { weekday: number; hour: number };

export type PlayerRecord = {
  id: string;
  user_id: string;
  full_name: string;
  photo_url: string | null;
  province_id: string | null;
  city_id: string | null;
  first_name: string | null;
  surname: string | null;
  date_of_birth: string | null;
  mobile_number: string | null;
  contact_email: string | null;
  skill_level: SkillLevel;
  playing_style: PlayingStyle;
  preferred_position: PreferredPosition;
  experience_years: number;
  bio: string | null;
  rate: number;
  starting_offer: number;
  games_played: number;
  games_completed: number;
  verification_status: "unverified" | "pending" | "verified" | "rejected";
  status: PlayerStatus;
  admin_note: string | null;
  submitted_at: string | null;
  created_at: string;
  provinces: { name: string } | null;
  cities: { name: string } | null;
  player_areas: { area_id: string; areas: { id: string; name: string; province_id: string } | null }[];
  player_courts: { court_id: string; courts: Court | null }[];
  player_availability: PlayerAvailabilitySlot[];
  reviews: { rating: number }[];
};

const PLAYER_SELECT =
  "*, provinces(name), cities(name), player_areas(area_id, areas(id, name, province_id)), player_courts(court_id, courts(id, name, province_id, city_id, address, sort_order)), player_availability(weekday, hour), reviews(rating)";

export function averageRating(player: Pick<PlayerRecord, "reviews">) {
  if (!player.reviews?.length) return null;
  const sum = player.reviews.reduce((acc, r) => acc + r.rating, 0);
  return Math.round((sum / player.reviews.length) * 10) / 10;
}

export function marketplaceRating(player: Pick<PlayerRecord, "reviews" | "games_completed">) {
  const activity = Math.min(5, 1 + player.games_completed / 10);
  if (!player.reviews?.length) return Math.round(activity * 10) / 10;
  const reviewAverage = player.reviews.reduce((sum, review) => sum + review.rating, 0) / player.reviews.length;
  return Math.round(Math.min(5, reviewAverage * 0.8 + activity * 0.2) * 10) / 10;
}

export function experienceLevel(gamesCompleted: number) {
  if (gamesCompleted >= 100) return "Elite";
  if (gamesCompleted >= 50) return "Expert";
  if (gamesCompleted >= 25) return "Established";
  if (gamesCompleted >= 10) return "Active";
  if (gamesCompleted >= 5) return "Rising";
  return "New";
}

export function initialsOf(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join("");
}

export async function fetchProvinces(): Promise<Province[]> {
  const { data, error } = await supabase.from("provinces").select("*").order("sort_order");
  if (error) throw error;
  return data ?? [];
}

export async function fetchAreas(): Promise<Area[]> {
  const { data, error } = await supabase.from("areas").select("id, name, province_id").order("name");
  if (error) throw error;
  return data ?? [];
}

export async function fetchCities(): Promise<City[]> {
  const { data, error } = await supabase.from("cities").select("id, name, province_id, sort_order").order("sort_order");
  if (error) throw error;
  return data ?? [];
}

export async function fetchCourts(): Promise<Court[]> {
  const { data, error } = await supabase
    .from("courts")
    .select("id, name, province_id, city_id, address, sort_order")
    .eq("is_active", true)
    .order("sort_order");
  if (error) throw error;
  return data ?? [];
}

export async function fetchApprovedPlayers(): Promise<PlayerRecord[]> {
  const { data, error } = await supabase
    .from("players")
    .select(PLAYER_SELECT)
    .eq("status", "approved")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as unknown as PlayerRecord[];
}

export async function fetchPlayerById(id: string): Promise<PlayerRecord | null> {
  const { data, error } = await supabase.from("players").select(PLAYER_SELECT).eq("id", id).maybeSingle();
  if (error) throw error;
  return (data as unknown as PlayerRecord) ?? null;
}

export async function fetchMyPlayer(userId: string): Promise<PlayerRecord | null> {
  const { data, error } = await supabase
    .from("players")
    .select(PLAYER_SELECT)
    .eq("user_id", userId)
    .maybeSingle();
  if (error) throw error;
  return (data as unknown as PlayerRecord) ?? null;
}

export type ReviewRecord = {
  id: string;
  booking_id: string | null;
  rating: number;
  comment: string | null;
  author_name: string | null;
  created_at: string;
};

export async function fetchPlayerReviews(playerId: string): Promise<ReviewRecord[]> {
  const { data, error } = await supabase
    .from("reviews")
    .select("id, booking_id, rating, comment, author_name, created_at")
    .eq("player_id", playerId)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function photoSignedUrl(path: string | null) {
  if (!path) return null;
  const { data } = await supabase.storage.from("player-photos").createSignedUrl(path, 60 * 60);
  return data?.signedUrl ?? null;
}

export type DropProduct = {
  id: string;
  name: string;
  description: string | null;
  price: number;
  image_url: string | null;
  status: string;
  stock: number | null;
  sort_order: number;
};

export type DropRecord = {
  id: string;
  code: string;
  title: string;
  description: string | null;
  starts_at: string;
  ends_at: string;
  is_active: boolean;
  drop_products: DropProduct[];
};

export async function fetchActiveDrop(): Promise<DropRecord | null> {
  const { data, error } = await supabase
    .from("drops")
    .select("*, drop_products(*)")
    .eq("is_active", true)
    .order("starts_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw error;
  if (!data) return null;
  const drop = data as unknown as DropRecord;
  drop.drop_products = [...(drop.drop_products ?? [])].sort((a, b) => a.sort_order - b.sort_order);
  return drop;
}

export function dropCodeFor(dropCode: string, index: number) {
  const base = Number(dropCode.replace(/\D/g, "")) || 1;
  return `DROP ${pad(base)}${index > 0 ? `-${pad(index + 1)}` : ""}`;
}

export function formatRand(value: number) {
  return `R${Math.round(value).toLocaleString("en-ZA")}`;
}

export function countdownParts(target: string) {
  const ms = new Date(target).getTime() - Date.now();
  const clamped = Math.max(0, ms);
  return {
    days: Math.floor(clamped / 86400000),
    hours: Math.floor((clamped % 86400000) / 3600000),
    minutes: Math.floor((clamped % 3600000) / 60000),
    seconds: Math.floor((clamped % 60000) / 1000),
    ended: ms <= 0,
  };
}
