import { useEffect, useMemo, useRef, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowRight, Camera, Lock, X } from "lucide-react";
import { toast } from "sonner";
import { PlayPageShell, Panel, Field, inputClass, ActionButton } from "@/components/PlayUI";
import { supabase } from "@/integrations/supabase/client";
import { useSession } from "@/hooks/useSession";
import {
  DAYS,
  HOURS,
  MAX_RATE,
  PLAYING_STYLES,
  RATE_UNLOCK_GAMES,
  SKILL_LEVELS,
  STARTER_RATE,
  STATUS_LABEL,
  fetchAreas,
  fetchMyPlayer,
  fetchProvinces,
  photoSignedUrl,
  slotLabel,
  type PlayingStyle,
  type SkillLevel,
} from "@/lib/marketplace";

export const Route = createFileRoute("/rapid-earn/create-profile")({
  head: () => ({
    meta: [
      { title: "Create Your Rapid Earner Profile — RapidPadel" },
      {
        name: "description",
        content:
          "Join the RapidPadel Player Network: set your province, courts, availability, playing style and booking rate, then get approved, discovered and booked by players near you.",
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
  const { user, loading } = useSession();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data: provinces = [] } = useQuery({ queryKey: ["provinces"], queryFn: fetchProvinces });
  const { data: areas = [] } = useQuery({ queryKey: ["areas"], queryFn: fetchAreas });
  const { data: player, isLoading: playerLoading } = useQuery({
    queryKey: ["my-player", user?.id],
    enabled: Boolean(user?.id),
    queryFn: () => fetchMyPlayer(user!.id),
  });

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [photoError, setPhotoError] = useState<string | null>(null);

  const [fullName, setFullName] = useState("");
  const [provinceId, setProvinceId] = useState("");
  const [areaIds, setAreaIds] = useState<string[]>([]);
  const [skill, setSkill] = useState<SkillLevel>("Beginner");
  const [style, setStyle] = useState<PlayingStyle>("Social / Fun");
  const [bio, setBio] = useState("");
  const [rate, setRate] = useState(STARTER_RATE);
  const [slots, setSlots] = useState<Set<string>>(new Set());
  const [openDay, setOpenDay] = useState<number>(1);
  const [busy, setBusy] = useState(false);

  const gamesCompleted = player?.games_completed ?? 0;
  const rateLocked = gamesCompleted < RATE_UNLOCK_GAMES;
  const status = player?.status ?? "draft";
  const locked = status === "submitted" || status === "under_review" || status === "approved";

  // hydrate form from the saved profile
  useEffect(() => {
    if (!player) return;
    setFullName(player.full_name);
    setProvinceId(player.province_id ?? "");
    setAreaIds(player.player_areas.map((a) => a.area_id));
    setSkill(player.skill_level);
    setStyle(player.playing_style);
    setBio(player.bio ?? "");
    setRate(player.rate);
    setSlots(new Set(player.player_availability.map((s) => `${s.weekday}-${s.hour}`)));
  }, [player]);

  useEffect(() => {
    if (!player?.photo_url) return;
    let active = true;
    photoSignedUrl(player.photo_url).then((url) => {
      if (active && url) setPhotoPreview((prev) => prev ?? url);
    });
    return () => {
      active = false;
    };
  }, [player?.photo_url]);

  useEffect(() => {
    return () => {
      if (photoPreview?.startsWith("blob:")) URL.revokeObjectURL(photoPreview);
    };
  }, [photoPreview]);

  const provinceAreas = useMemo(
    () => areas.filter((a) => a.province_id === provinceId),
    [areas, provinceId],
  );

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
    setPhotoFile(file);
    setPhotoPreview((prev) => {
      if (prev?.startsWith("blob:")) URL.revokeObjectURL(prev);
      return URL.createObjectURL(file);
    });
  }

  function clearPhoto() {
    setPhotoFile(null);
    setPhotoPreview((prev) => {
      if (prev?.startsWith("blob:")) URL.revokeObjectURL(prev);
      return null;
    });
    setPhotoError(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  function toggleSlot(weekday: number, hour: number) {
    const key = `${weekday}-${hour}`;
    setSlots((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }

  function toggleArea(id: string) {
    setAreaIds((prev) => (prev.includes(id) ? prev.filter((a) => a !== id) : [...prev, id]));
  }

  async function save(submit: boolean) {
    if (!user) return;
    if (!fullName.trim()) {
      toast.error("Please add your full name.");
      return;
    }
    if (!provinceId) {
      toast.error("Please choose your province.");
      return;
    }
    if (submit && areaIds.length === 0) {
      toast.error("Choose at least one area or court.");
      return;
    }
    if (submit && slots.size === 0) {
      toast.error("Choose at least one available time slot.");
      return;
    }

    setBusy(true);
    try {
      let photoPath = player?.photo_url ?? null;
      if (photoFile) {
        const ext = photoFile.name.split(".").pop()?.toLowerCase() ?? "jpg";
        const path = `${user.id}/profile-${Date.now()}.${ext}`;
        const { error: upErr } = await supabase.storage
          .from("player-photos")
          .upload(path, photoFile, { upsert: true });
        if (upErr) throw upErr;
        photoPath = path;
      }

      const payload = {
        user_id: user.id,
        full_name: fullName.trim(),
        photo_url: photoPath,
        province_id: provinceId,
        skill_level: skill,
        playing_style: style,
        bio: bio.trim() || null,
        rate,
        status: submit ? ("submitted" as const) : ("draft" as const),
      };

      const { data: saved, error } = await supabase
        .from("players")
        .upsert(payload, { onConflict: "user_id" })
        .select("id, status")
        .single();
      if (error) throw error;

      await supabase.from("player_areas").delete().eq("player_id", saved.id);
      if (areaIds.length) {
        const { error: areaErr } = await supabase
          .from("player_areas")
          .insert(areaIds.map((area_id) => ({ player_id: saved.id, area_id })));
        if (areaErr) throw areaErr;
      }

      await supabase.from("player_availability").delete().eq("player_id", saved.id);
      if (slots.size) {
        const rows = [...slots].map((key) => {
          const [weekday, hour] = key.split("-").map(Number);
          return { player_id: saved.id, weekday: weekday!, hour: hour! };
        });
        const { error: availErr } = await supabase.from("player_availability").insert(rows);
        if (availErr) throw availErr;
      }

      await queryClient.invalidateQueries({ queryKey: ["my-player"] });
      setPhotoFile(null);

      if (submit) {
        toast.success(
          "Your player profile has been submitted to Rapid Padel for review. We'll let you know within 3 days whether your profile has been approved.",
          { duration: 9000 },
        );
      } else {
        toast.success("Draft saved.");
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save your profile.");
    } finally {
      setBusy(false);
    }
  }

  if (loading || (user && playerLoading)) {
    return (
      <PlayPageShell eyebrow="Rapid Earner" title={<>Create your player profile</>} intro="Loading your profile…">
        <p className="text-sm text-muted-foreground">One moment…</p>
      </PlayPageShell>
    );
  }

  if (!user) {
    return (
      <PlayPageShell
        eyebrow="Join the Rapid Earner Network"
        title={<>Create your player profile</>}
        intro="Sign in or create a free Rapid Padel account to build your player profile, set your availability and start earning."
      >
        <Panel title="How earning works">
          <HowItWorks />
          <button
            onClick={() =>
              navigate({ to: "/auth", search: { redirect: "/rapid-earn/create-profile" } })
            }
            className="mt-6 inline-flex items-center gap-2 bg-accent px-6 py-3 font-display text-xs font-extrabold uppercase tracking-widest text-accent-foreground"
          >
            Sign in to get started <ArrowRight className="h-4 w-4" />
          </button>
        </Panel>
      </PlayPageShell>
    );
  }

  return (
    <PlayPageShell
      eyebrow="Join the Rapid Earner Network"
      title={<>Create your player profile</>}
      intro="Set up your Rapid Earner Profile in minutes. You choose the courts you'll play at, your hourly availability and your booking rate — Rapid Padel reviews your application and handles discovery and bookings."
    >
      <div className="grid gap-8">
        <Panel title="How earning works">
          <HowItWorks />
        </Panel>

        <Panel title="Application status">
          <div className="grid gap-4 sm:grid-cols-3">
            <Stat label="Status" value={STATUS_LABEL[status]} />
            <Stat label="Games completed" value={String(gamesCompleted)} />
            <Stat label="Current rate" value={`R${player?.rate ?? STARTER_RATE} per game`} />
          </div>
          {status === "submitted" || status === "under_review" ? (
            <p className="mt-4 border border-accent/40 bg-accent/10 p-4 text-sm">
              Your player profile has been submitted to Rapid Padel for review. We'll let you know
              within 3 days whether your profile has been approved.
            </p>
          ) : null}
          {status === "approved" ? (
            <p className="mt-4 border border-accent/40 bg-accent/10 p-4 text-sm">
              You're approved and live in Browse Players. Update your availability or rate any time.
            </p>
          ) : null}
          {status === "rejected" ? (
            <p className="mt-4 border border-destructive/40 bg-destructive/10 p-4 text-sm">
              Your application wasn't approved{player?.admin_note ? `: ${player.admin_note}` : "."} You
              can update your details and submit again.
            </p>
          ) : null}
        </Panel>

        <Panel title="Your details">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Full name">
              <input
                className={inputClass}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                maxLength={80}
                placeholder="Your name"
              />
            </Field>
            <Field label="Province">
              <select
                className={inputClass}
                value={provinceId}
                onChange={(e) => {
                  setProvinceId(e.target.value);
                  setAreaIds([]);
                }}
              >
                <option value="">Select province</option>
                {provinces.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </Field>
          </div>

          <div className="mt-5">
            <p className="text-eyebrow text-muted-foreground">Areas / courts you'll play at</p>
            {provinceId ? (
              <div className="mt-3 flex flex-wrap gap-2">
                {provinceAreas.map((a) => {
                  const on = areaIds.includes(a.id);
                  return (
                    <button
                      key={a.id}
                      type="button"
                      onClick={() => toggleArea(a.id)}
                      className={`rounded-full border px-4 py-2 text-xs font-display font-extrabold uppercase tracking-widest transition-colors ${
                        on
                          ? "border-accent bg-accent text-accent-foreground"
                          : "border-border text-muted-foreground hover:border-accent hover:text-accent"
                      }`}
                    >
                      {a.name}
                    </button>
                  );
                })}
              </div>
            ) : (
              <p className="mt-2 text-sm text-muted-foreground">Choose a province first.</p>
            )}
          </div>

          <div
            className="mt-6 flex flex-wrap items-center gap-4 rounded-2xl border border-dashed border-border p-5"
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
            {photoPreview ? (
              <img
                src={photoPreview}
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
                {photoError ??
                  photoFile?.name ??
                  "A clear, friendly photo gets you booked more often. JPG, PNG or WebP, max 5 MB."}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <label
                htmlFor="profile-photo"
                className="cursor-pointer rounded-full border border-accent/50 px-4 py-2 font-display text-xs font-extrabold uppercase tracking-widest text-accent"
              >
                {photoPreview ? "Change" : "Upload photo"}
              </label>
              {photoPreview && (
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
            <Field label="Skill level">
              <select
                className={inputClass}
                value={skill}
                onChange={(e) => setSkill(e.target.value as SkillLevel)}
              >
                {SKILL_LEVELS.map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            </Field>
            <Field label="Playing style">
              <select
                className={inputClass}
                value={style}
                onChange={(e) => setStyle(e.target.value as PlayingStyle)}
              >
                {PLAYING_STYLES.map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            </Field>
          </div>
          <div className="mt-4">
            <Field label="Short bio">
              <textarea
                className={inputClass}
                rows={4}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                maxLength={800}
                placeholder="Tell players about your game, your style and what a session with you looks like."
              />
            </Field>
          </div>
        </Panel>

        <Panel title="Availability">
          <p className="text-sm text-muted-foreground">
            Pick the exact hourly slots you're available on each day. Players can only book you inside
            these slots.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            {DAYS.map((d) => {
              const count = [...slots].filter((k) => k.startsWith(`${d.weekday}-`)).length;
              const on = openDay === d.weekday;
              return (
                <button
                  key={d.weekday}
                  type="button"
                  onClick={() => setOpenDay(d.weekday)}
                  className={`rounded-full border px-4 py-2 font-display text-xs font-extrabold uppercase tracking-widest transition-colors ${
                    on ? "border-accent text-accent" : "border-border text-muted-foreground"
                  }`}
                >
                  {d.short}
                  {count > 0 ? ` · ${count}` : ""}
                </button>
              );
            })}
          </div>
          <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
            {HOURS.map((h) => {
              const on = slots.has(`${openDay}-${h}`);
              return (
                <button
                  key={h}
                  type="button"
                  onClick={() => toggleSlot(openDay, h)}
                  className={`border px-3 py-2 text-xs transition-colors ${
                    on
                      ? "border-accent bg-accent/15 text-accent"
                      : "border-border text-muted-foreground hover:border-accent/60"
                  }`}
                >
                  {slotLabel(h)}
                </button>
              );
            })}
          </div>
        </Panel>

        <Panel title="Your booking rate">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Price per game (ZAR)">
              <input
                className={inputClass}
                type="number"
                min={STARTER_RATE}
                max={MAX_RATE}
                value={rate}
                disabled={rateLocked}
                onChange={(e) =>
                  setRate(Math.min(MAX_RATE, Math.max(STARTER_RATE, Number(e.target.value) || STARTER_RATE)))
                }
              />
            </Field>
            <div className="self-end text-sm text-muted-foreground">
              {rateLocked ? (
                <p className="flex items-start gap-2">
                  <Lock className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                  New players start at R{STARTER_RATE} per game for their first {RATE_UNLOCK_GAMES}{" "}
                  games. You've completed {gamesCompleted} of {RATE_UNLOCK_GAMES} — your rate unlocks
                  after {RATE_UNLOCK_GAMES - gamesCompleted} more.
                </p>
              ) : (
                <p>
                  Your rate is unlocked. You can charge between R{STARTER_RATE} and R
                  {MAX_RATE.toLocaleString("en-ZA")} per game.
                </p>
              )}
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={busy}
              onClick={() => save(false)}
              className="border border-border px-6 py-3 font-display text-xs font-extrabold uppercase tracking-widest transition-colors hover:border-accent hover:text-accent disabled:opacity-60"
            >
              Save draft
            </button>
            <ActionButton onClick={() => (busy ? undefined : save(true))}>
              {locked ? "Update & resubmit" : "Submit player profile"}
            </ActionButton>
            <Link to="/rapid-earn/players" className="text-eyebrow inline-flex items-center gap-2 text-accent">
              Browse players <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <p className="mt-4 text-xs text-muted-foreground">
            Submitting sends your profile to Rapid Padel for review. Only approved players appear in
            Browse Players and can be booked. Rapid Padel deducts a platform service fee from each
            successful booking.
          </p>
        </Panel>
      </div>
    </PlayPageShell>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="border border-border p-4">
      <p className="text-eyebrow text-muted-foreground">{label}</p>
      <p className="mt-1 font-display text-xl font-extrabold uppercase">{value}</p>
    </div>
  );
}

function HowItWorks() {
  const steps = [
    ["1. Create your profile", "Photo, province, courts, skill level, playing style and bio."],
    ["2. Set your availability", "Choose the exact hourly slots you can play on each day."],
    ["3. Apply to Rapid Padel", "Submit your profile — we review applications within 3 days."],
    ["4. Get discovered", "Approved players appear in Browse Players for people near them."],
    ["5. Get booked", "Players book an available slot at your rate."],
    ["6. Earn & build your rating", "Complete games, collect 5-star reviews and unlock a higher rate."],
  ];
  return (
    <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {steps.map(([title, copy]) => (
        <li key={title} className="border border-border p-4">
          <p className="font-display text-sm font-extrabold uppercase text-accent">{title}</p>
          <p className="mt-1 text-sm text-muted-foreground">{copy}</p>
        </li>
      ))}
    </ol>
  );
}
