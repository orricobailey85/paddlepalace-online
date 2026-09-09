import { useEffect, useMemo, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Camera, Check, ChevronRight, Clock3, MapPin, ShieldCheck, UserRound } from "lucide-react";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { Button } from "@/components/ui/button";
import { Field, inputClass, PlayPageShell } from "@/components/PlayUI";
import { supabase } from "@/integrations/supabase/client";
import { useSession } from "@/hooks/useSession";
import { submitPlayerVerification } from "@/lib/player-profile.functions";
import {
  DAYS,
  HOURS,
  PLAYING_STYLES,
  PREFERRED_POSITIONS,
  SKILL_LEVELS,
  fetchCities,
  fetchCourts,
  fetchProvinces,
  type City,
  type Court,
  type PlayingStyle,
  type PreferredPosition,
  type Province,
  type SkillLevel,
} from "@/lib/marketplace";

export const Route = createFileRoute("/rapid-earn/create-profile")({
  head: () => ({ meta: [
    { title: "Create Player Profile — Rapid Padel" },
    { name: "description", content: "Apply to become a verified Rapid Padel player and earn through completed games." },
    { property: "og:title", content: "Create Player Profile — Rapid Padel" },
    { property: "og:description", content: "Build your verified player profile, availability and preferred courts." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ]}),
  component: CreateProfilePage,
});

type Slot = { weekday: number; hour: number };
const STEPS = [
  { label: "Personal", icon: UserRound },
  { label: "Player", icon: ShieldCheck },
  { label: "Courts", icon: MapPin },
  { label: "Availability", icon: Clock3 },
];

function CreateProfilePage() {
  const { user, loading } = useSession();
  const navigate = useNavigate();
  const submitVerification = useServerFn(submitPlayerVerification);
  const [step, setStep] = useState(0);
  const [busy, setBusy] = useState(false);
  const [provinces, setProvinces] = useState<Province[]>([]);
  const [cities, setCities] = useState<City[]>([]);
  const [courts, setCourts] = useState<Court[]>([]);
  const [selectedCourts, setSelectedCourts] = useState<string[]>([]);
  const [slots, setSlots] = useState<Slot[]>([]);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState("");
  const [form, setForm] = useState({
    firstName: "", surname: "", dateOfBirth: "", mobile: "", email: "", idNumber: "",
    provinceId: "", cityId: "", skillLevel: "Beginner" as SkillLevel,
    playingStyle: "Social / Fun" as PlayingStyle, preferredPosition: "Either" as PreferredPosition,
    experienceYears: 0, gamesPlayed: 0, bio: "", startingOffer: 150,
  });

  useEffect(() => {
    Promise.all([fetchProvinces(), fetchCities(), fetchCourts()]).then(([p, c, co]) => {
      setProvinces(p); setCities(c); setCourts(co);
    }).catch(() => toast.error("Location options could not be loaded."));
  }, []);

  useEffect(() => {
    if (!loading && !user) navigate({ to: "/auth", search: { redirect: "/rapid-earn/create-profile" } });
    if (!user) return;
    setForm((value) => ({ ...value, email: value.email || user.email || "" }));
    supabase.from("players").select("*, player_courts(court_id), player_availability(weekday, hour)").eq("user_id", user.id).maybeSingle()
      .then(({ data }) => {
        if (!data) return;
        const names = data.full_name.trim().split(/\s+/);
        setForm({
          firstName: data.first_name ?? names[0] ?? "", surname: data.surname ?? names.slice(1).join(" "),
          dateOfBirth: data.date_of_birth ?? "", mobile: data.mobile_number ?? "", email: data.contact_email ?? user.email ?? "", idNumber: "",
          provinceId: data.province_id ?? "", cityId: data.city_id ?? "", skillLevel: data.skill_level,
          playingStyle: data.playing_style, preferredPosition: data.preferred_position,
          experienceYears: data.experience_years, gamesPlayed: data.games_played,
          bio: data.bio ?? "", startingOffer: data.starting_offer,
        });
        setPhotoPreview(data.photo_url ?? "");
        setSelectedCourts(data.player_courts?.map((item) => item.court_id) ?? []);
        setSlots(data.player_availability ?? []);
      });
  }, [loading, navigate, user]);

  const availableCities = cities.filter((city) => city.province_id === form.provinceId);
  const availableCourts = courts.filter((court) => court.city_id === form.cityId);
  const groupedSlots = useMemo(() => DAYS.map((day, weekday) => ({ day, weekday, slots: slots.filter((s) => s.weekday === weekday) })), [slots]);

  function patch<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function choosePhoto(file?: File) {
    if (!file) return;
    if (!file.type.startsWith("image/")) return toast.error("Choose an image file.");
    if (file.size > 5 * 1024 * 1024) return toast.error("Profile pictures must be under 5 MB.");
    if (photoPreview.startsWith("blob:")) URL.revokeObjectURL(photoPreview);
    setPhotoFile(file); setPhotoPreview(URL.createObjectURL(file));
  }

  function toggleCourt(id: string) {
    setSelectedCourts((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
  }

  function toggleSlot(weekday: number, hour: number) {
    setSlots((current) => current.some((item) => item.weekday === weekday && item.hour === hour)
      ? current.filter((item) => item.weekday !== weekday || item.hour !== hour)
      : [...current, { weekday, hour }]);
  }

  function validateCurrentStep() {
    if (step === 0 && (!form.firstName.trim() || !form.surname.trim() || !form.dateOfBirth || !form.mobile.trim() || !form.email.trim() || !/^\d{13}$/.test(form.idNumber))) {
      toast.error("Complete all personal details, including a 13-digit ID number."); return false;
    }
    if (step === 1 && (!form.bio.trim() || form.bio.trim().length < 30)) { toast.error("Add a short bio of at least 30 characters."); return false; }
    if (step === 2 && (!form.provinceId || !form.cityId || !selectedCourts.length)) { toast.error("Choose a province, city and at least one court."); return false; }
    if (step === 3 && !slots.length) { toast.error("Choose at least one available time."); return false; }
    return true;
  }

  async function submit() {
    if (!user || !validateCurrentStep()) return;
    setBusy(true);
    try {
      let photoUrl = photoPreview && !photoPreview.startsWith("blob:") ? photoPreview : null;
      if (photoFile) {
        const extension = photoFile.name.split(".").pop()?.toLowerCase() || "jpg";
        const path = `${user.id}/profile-${Date.now()}.${extension}`;
        const { error: uploadError } = await supabase.storage.from("player-photos").upload(path, photoFile, { upsert: true, contentType: photoFile.type });
        if (uploadError) throw uploadError;
        const { data: signed, error: signedError } = await supabase.storage.from("player-photos").createSignedUrl(path, 60 * 60 * 24 * 365);
        if (signedError) throw signedError;
        photoUrl = signed.signedUrl;
      }
      const payload = {
        user_id: user.id, full_name: `${form.firstName.trim()} ${form.surname.trim()}`, first_name: form.firstName.trim(), surname: form.surname.trim(),
        date_of_birth: form.dateOfBirth, mobile_number: form.mobile.trim(), contact_email: form.email.trim().toLowerCase(), photo_url: photoUrl,
        province_id: form.provinceId, city_id: form.cityId, skill_level: form.skillLevel, playing_style: form.playingStyle,
        preferred_position: form.preferredPosition, experience_years: Math.max(0, form.experienceYears), bio: form.bio.trim(),
        starting_offer: Math.min(500, Math.max(150, form.startingOffer)), rate: 150, status: "submitted" as const,
      };
      const { data: player, error } = await supabase.from("players").upsert(payload, { onConflict: "user_id" }).select("id").single();
      if (error) throw error;
      await Promise.all([
        supabase.from("player_courts").delete().eq("player_id", player.id),
        supabase.from("player_availability").delete().eq("player_id", player.id),
      ]);
      const [courtResult, slotResult] = await Promise.all([
        supabase.from("player_courts").insert(selectedCourts.map((courtId) => ({ player_id: player.id, court_id: courtId }))),
        supabase.from("player_availability").insert(slots.map((slot) => ({ player_id: player.id, weekday: slot.weekday, hour: slot.hour }))),
      ]);
      if (courtResult.error) throw courtResult.error;
      if (slotResult.error) throw slotResult.error;
      await submitVerification({ data: { idNumber: form.idNumber } });
      toast.success("Player profile submitted for review.");
      navigate({ to: "/rapid-earn" });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Your application could not be submitted.");
    } finally { setBusy(false); }
  }

  if (loading) return <div className="min-h-screen bg-background" />;

  return <div className="min-h-screen bg-background">
    <SiteHeader />
    <PlayPageShell eyebrow="Rapid Earn" title="Create your player profile" description="One verified profile connects your game, courts, availability and earning offers.">
      <div className="mb-8 grid grid-cols-4 gap-px bg-border">
        {STEPS.map(({ label, icon: Icon }, index) => <button key={label} type="button" onClick={() => index < step && setStep(index)} className={`min-h-20 bg-card p-3 text-center ${index === step ? "text-accent" : index < step ? "text-foreground" : "text-muted-foreground"}`}>
          <Icon className="mx-auto mb-2 h-5 w-5" /><span className="hidden text-eyebrow sm:inline">0{index + 1} · {label}</span><span className="text-eyebrow sm:hidden">0{index + 1}</span>
        </button>)}
      </div>

      <div className="border border-border bg-card p-5 md:p-8">
        {step === 0 && <div className="grid gap-5 md:grid-cols-2">
          <h2 className="col-span-full font-display text-2xl font-extrabold uppercase">Personal details</h2>
          <Field label="First name"><input className={inputClass} value={form.firstName} onChange={(e) => patch("firstName", e.target.value)} maxLength={60} /></Field>
          <Field label="Surname"><input className={inputClass} value={form.surname} onChange={(e) => patch("surname", e.target.value)} maxLength={60} /></Field>
          <Field label="Date of birth"><input className={inputClass} type="date" value={form.dateOfBirth} onChange={(e) => patch("dateOfBirth", e.target.value)} /></Field>
          <Field label="Mobile number"><input className={inputClass} type="tel" value={form.mobile} onChange={(e) => patch("mobile", e.target.value)} maxLength={20} placeholder="082 123 4567" /></Field>
          <Field label="Email"><input className={inputClass} type="email" value={form.email} onChange={(e) => patch("email", e.target.value)} maxLength={255} /></Field>
          <Field label="South African ID number"><input className={inputClass} inputMode="numeric" value={form.idNumber} onChange={(e) => patch("idNumber", e.target.value.replace(/\D/g, "").slice(0, 13))} placeholder="13 digits" /><span className="mt-2 block text-xs text-muted-foreground">Encrypted for secure Rapid Padel review. Only the last four digits remain visible.</span></Field>
          <div className="col-span-full flex items-center gap-5 border border-border p-4">
            <span className="grid h-20 w-20 shrink-0 place-items-center overflow-hidden rounded-full border border-border bg-muted">{photoPreview ? <img src={photoPreview} alt="Player preview" className="h-full w-full object-cover" /> : <Camera className="h-6 w-6 text-muted-foreground" />}</span>
            <label className="cursor-pointer"><span className="text-eyebrow text-accent">Upload profile picture</span><input className="sr-only" type="file" accept="image/*" onChange={(e) => choosePhoto(e.target.files?.[0])} /><span className="mt-1 block text-xs text-muted-foreground">JPG, PNG or WebP · Maximum 5 MB</span></label>
          </div>
        </div>}

        {step === 1 && <div className="grid gap-5 md:grid-cols-2">
          <h2 className="col-span-full font-display text-2xl font-extrabold uppercase">Player information</h2>
          <Field label="Playing level"><select className={inputClass} value={form.skillLevel} onChange={(e) => patch("skillLevel", e.target.value as SkillLevel)}>{SKILL_LEVELS.map((item) => <option key={item}>{item}</option>)}</select></Field>
          <Field label="Playing style"><select className={inputClass} value={form.playingStyle} onChange={(e) => patch("playingStyle", e.target.value as PlayingStyle)}>{PLAYING_STYLES.map((item) => <option key={item}>{item}</option>)}</select></Field>
          <Field label="Preferred position"><select className={inputClass} value={form.preferredPosition} onChange={(e) => patch("preferredPosition", e.target.value as PreferredPosition)}>{PREFERRED_POSITIONS.map((item) => <option key={item}>{item}</option>)}</select></Field>
          <Field label="Years of experience"><input className={inputClass} type="number" min={0} max={60} value={form.experienceYears} onChange={(e) => patch("experienceYears", Number(e.target.value))} /></Field>
          <Field label="Games played"><input className={inputClass} type="number" min={0} max={10000} value={form.gamesPlayed} disabled /><span className="mt-2 block text-xs text-muted-foreground">Verified completed games update this automatically.</span></Field>
          <Field label="Starting offer"><div className="flex"><span className="grid place-items-center border border-r-0 border-border px-4 text-sm">R</span><input className={inputClass} type="number" min={150} max={500} value={form.startingOffer} onChange={(e) => patch("startingOffer", Number(e.target.value))} /></div><span className="mt-2 block text-xs text-muted-foreground">Customers may propose R150–R500. You choose whether to accept.</span></Field>
          <div className="col-span-full"><Field label="Short player bio"><textarea className={`${inputClass} min-h-32 resize-y`} value={form.bio} onChange={(e) => patch("bio", e.target.value)} maxLength={600} placeholder="Tell players about your game, experience and ideal match." /></Field></div>
        </div>}

        {step === 2 && <div className="grid gap-5 md:grid-cols-2">
          <h2 className="col-span-full font-display text-2xl font-extrabold uppercase">Location & courts</h2>
          <Field label="Province"><select className={inputClass} value={form.provinceId} onChange={(e) => { patch("provinceId", e.target.value); patch("cityId", ""); setSelectedCourts([]); }}><option value="">Choose province</option>{provinces.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></Field>
          <Field label="City"><select className={inputClass} value={form.cityId} disabled={!form.provinceId} onChange={(e) => { patch("cityId", e.target.value); setSelectedCourts([]); }}><option value="">Choose city</option>{availableCities.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></Field>
          <div className="col-span-full"><p className="text-eyebrow mb-3">Preferred courts</p>{!form.cityId ? <p className="border border-dashed border-border p-6 text-sm text-muted-foreground">Choose a province, then a city to see nearby courts.</p> : <div className="grid gap-2 sm:grid-cols-2">{availableCourts.map((court) => <button type="button" key={court.id} onClick={() => toggleCourt(court.id)} className={`flex min-h-14 items-center justify-between border px-4 text-left text-sm ${selectedCourts.includes(court.id) ? "border-accent bg-accent/10" : "border-border"}`}><span>{court.name}</span>{selectedCourts.includes(court.id) ? <Check className="h-4 w-4 text-accent" /> : null}</button>)}</div>}</div>
        </div>}

        {step === 3 && <div>
          <h2 className="font-display text-2xl font-extrabold uppercase">Availability</h2>
          <p className="mt-2 text-sm text-muted-foreground">Choose actual one-hour game windows for each day.</p>
          <div className="mt-6 grid gap-5">{groupedSlots.map(({ day, weekday }) => <div key={day} className="border-b border-border pb-5"><p className="text-eyebrow mb-3">{day}</p><div className="flex flex-wrap gap-2">{HOURS.map((hour) => { const active = slots.some((item) => item.weekday === weekday && item.hour === hour); return <button type="button" key={hour} onClick={() => toggleSlot(weekday, hour)} className={`border px-3 py-2 text-xs ${active ? "border-accent bg-accent text-accent-foreground" : "border-border hover:border-accent"}`}>{String(hour).padStart(2, "0")}:00–{String(hour + 1).padStart(2, "0")}:00</button>; })}</div></div>)}</div>
          <div className="mt-6 border border-accent/30 bg-accent/5 p-5 text-sm"><strong>Review process:</strong> Submit once everything is complete. Rapid Padel reviews your identity and player details within three days. Only approved players become publicly discoverable.</div>
        </div>}

        <div className="mt-8 flex flex-wrap justify-between gap-3 border-t border-border pt-6">
          {step > 0 ? <Button variant="outline" onClick={() => setStep((value) => value - 1)}>Back</Button> : <Button variant="outline" asChild><Link to="/rapid-earn">Cancel</Link></Button>}
          {step < 3 ? <Button onClick={() => validateCurrentStep() && setStep((value) => value + 1)}>Continue <ChevronRight className="h-4 w-4" /></Button> : <Button disabled={busy} onClick={submit}>{busy ? "Submitting…" : "Submit player profile"}</Button>}
        </div>
      </div>
    </PlayPageShell>
    <SiteFooter />
  </div>;
}
