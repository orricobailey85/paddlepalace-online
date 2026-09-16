import { useEffect, useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Filter, Search, SlidersHorizontal } from "lucide-react";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { Field, inputClass, PlayPageShell } from "@/components/PlayUI";
import { PlayerCard } from "@/components/PlayerUI";
import { Button } from "@/components/ui/button";
import {
  DAYS, HOURS, PLAYING_STYLES, SKILL_LEVELS, fetchCities, fetchCourts, fetchApprovedPlayers, fetchProvinces,
  marketplaceRating, type City, type Court, type PlayerRecord, type Province,
} from "@/lib/marketplace";

export const Route = createFileRoute("/rapid-earn/players/")({
  head: () => ({ meta: [
    { title: "Browse Rapid Players — Rapid Padel" },
    { name: "description", content: "Find verified Rapid Padel players by province, city, court, availability, rating and games played." },
    { property: "og:title", content: "Browse Rapid Players — Rapid Padel" },
    { property: "og:description", content: "Meet the Rapid Players. Match up. Get playing." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ]}), component: PlayersPage,
});

function PlayersPage() {
  const [players, setPlayers] = useState<PlayerRecord[]>([]);
  const [provinces, setProvinces] = useState<Province[]>([]);
  const [cities, setCities] = useState<City[]>([]);
  const [courts, setCourts] = useState<Court[]>([]);
  const [loading, setLoading] = useState(true);
  const [mobileFilters, setMobileFilters] = useState(false);
  const [filters, setFilters] = useState({ search: "", province: "", city: "", court: "", skill: "", style: "", weekday: "", hour: "", maxPrice: "500", minRating: "", minGames: "" });

  useEffect(() => { Promise.all([fetchApprovedPlayers(), fetchProvinces(), fetchCities(), fetchCourts()]).then(([p, pr, c, co]) => { setPlayers(p); setProvinces(pr); setCities(c); setCourts(co); }).finally(() => setLoading(false)); }, []);
  const visibleCities = cities.filter((city) => !filters.province || city.province_id === filters.province);
  const visibleCourts = courts.filter((court) => !filters.city || court.city_id === filters.city);
  const filtered = useMemo(() => players.filter((player) => {
    const q = filters.search.toLowerCase();
    if (q && !`${player.full_name} ${player.bio ?? ""}`.toLowerCase().includes(q)) return false;
    if (filters.province && player.province_id !== filters.province) return false;
    if (filters.city && player.city_id !== filters.city) return false;
    if (filters.court && !player.player_courts?.some((item) => item.court_id === filters.court)) return false;
    if (filters.skill && player.skill_level !== filters.skill) return false;
    if (filters.style && player.playing_style !== filters.style) return false;
    if (filters.weekday !== "" && !player.player_availability.some((slot) => slot.weekday === Number(filters.weekday) && (filters.hour === "" || slot.hour === Number(filters.hour)))) return false;
    if (filters.maxPrice && (player.starting_offer ?? player.rate) > Number(filters.maxPrice)) return false;
    if (filters.minRating && marketplaceRating(player) < Number(filters.minRating)) return false;
    if (filters.minGames && player.games_completed < Number(filters.minGames)) return false;
    return true;
  }), [filters, players]);
  const patch = (key: keyof typeof filters, value: string) => setFilters((current) => ({ ...current, [key]: value }));
  const filterPanel = <div className="grid gap-4">
    <Field label="Search"><div className="relative"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" /><input className={`${inputClass} pl-10`} value={filters.search} onChange={(e) => patch("search", e.target.value)} placeholder="Name or bio" /></div></Field>
    <Field label="Province"><select className={inputClass} value={filters.province} onChange={(e) => { patch("province", e.target.value); patch("city", ""); patch("court", ""); }}><option value="">All provinces</option>{provinces.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></Field>
    <Field label="City"><select className={inputClass} value={filters.city} onChange={(e) => { patch("city", e.target.value); patch("court", ""); }}><option value="">All cities</option>{visibleCities.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></Field>
    <Field label="Court"><select className={inputClass} value={filters.court} onChange={(e) => patch("court", e.target.value)}><option value="">All courts</option>{visibleCourts.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></Field>
    <Field label="Playing level"><select className={inputClass} value={filters.skill} onChange={(e) => patch("skill", e.target.value)}><option value="">All levels</option>{SKILL_LEVELS.map((item) => <option key={item}>{item}</option>)}</select></Field>
    <Field label="Playing style"><select className={inputClass} value={filters.style} onChange={(e) => patch("style", e.target.value)}><option value="">All styles</option>{PLAYING_STYLES.map((item) => <option key={item}>{item}</option>)}</select></Field>
    <div className="grid grid-cols-2 gap-3"><Field label="Day"><select className={inputClass} value={filters.weekday} onChange={(e) => patch("weekday", e.target.value)}><option value="">Any day</option>{DAYS.map((day) => <option key={day.weekday} value={day.weekday}>{day.label}</option>)}</select></Field><Field label="Time"><select className={inputClass} value={filters.hour} onChange={(e) => patch("hour", e.target.value)}><option value="">Any time</option>{HOURS.map((hour) => <option key={hour} value={hour}>{String(hour).padStart(2, "0")}:00</option>)}</select></Field></div>
    <Field label="Maximum starting offer"><div className="flex"><span className="grid place-items-center border border-r-0 border-border px-3">R</span><input className={inputClass} type="number" min={150} max={2500} value={filters.maxPrice} onChange={(e) => patch("maxPrice", e.target.value)} /></div></Field>
    <div className="grid grid-cols-2 gap-3"><Field label="Minimum rating"><input className={inputClass} type="number" min={0} max={5} step="0.5" value={filters.minRating} onChange={(e) => patch("minRating", e.target.value)} placeholder="Any" /></Field><Field label="Games played"><input className={inputClass} type="number" min={0} value={filters.minGames} onChange={(e) => patch("minGames", e.target.value)} placeholder="Any" /></Field></div>
    <Button variant="outline" onClick={() => setFilters({ search: "", province: "", city: "", court: "", skill: "", style: "", weekday: "", hour: "", maxPrice: "500", minRating: "", minGames: "" })}>Clear filters</Button>
  </div>;
  return <PlayPageShell eyebrow="Rapid Earn" title="Meet the Rapid Players. Match up. Get playing." intro="Find verified players by court, level, availability and reputation — then propose the price that works for you.">
    <Button variant="outline" className="mb-5 lg:hidden" onClick={() => setMobileFilters(!mobileFilters)}><SlidersHorizontal className="h-4 w-4" /> Filters</Button>
    <div className="grid gap-8 lg:grid-cols-[17rem_minmax(0,1fr)]"><aside className={`${mobileFilters ? "block" : "hidden"} border border-border bg-card p-5 lg:block`}><p className="mb-5 flex items-center gap-2 text-eyebrow"><Filter className="h-4 w-4 text-accent" /> Find your match</p>{filterPanel}</aside><section><p className="mb-5 text-sm text-muted-foreground">{loading ? "Loading players…" : `${filtered.length} verified player${filtered.length === 1 ? "" : "s"}`}</p>{loading ? <div className="border border-dashed border-border p-10 text-center text-muted-foreground">Loading players…</div> : filtered.length ? <div className="grid gap-5 sm:grid-cols-2">{filtered.map((player) => <PlayerCard key={player.id} player={player} />)}</div> : <div className="border border-dashed border-border p-10 text-center text-muted-foreground">No players match these filters yet.</div>}</section></div>
  </PlayPageShell>;
}
