import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";

import scenePlay from "@/assets/play-scene-play.jpg";
import sceneFind from "@/assets/play-scene-find.jpg";
import sceneEarn from "@/assets/play-scene-earn.jpg";
import sceneConnect from "@/assets/play-scene-connect.jpg";

const DURATION = 10000;

type Scene = {
  key: string;
  word: string;
  tagline: string;
  description: string;
  cta: string;
  to: string;
  image: string;
};

const SCENES: Scene[] = [
  {
    key: "play",
    word: "Play",
    tagline: "Play. Compete. Improve.",
    description:
      "Social games, competitive matches and everything in between — one place to get on court more often.",
    cta: "Enter Rapid Play",
    to: "/rapid-play/play",
    image: scenePlay,
  },
  {
    key: "find",
    word: "Find",
    tagline: "Find players. Find games. Find courts.",
    description:
      "Search by level, location and time. See open spaces and courts near you in seconds.",
    cta: "Start finding",
    to: "/rapid-play/play",
    image: sceneFind,
  },
  {
    key: "earn",
    word: "Earn",
    tagline: "Play more. Earn more.",
    description:
      "Host games, coach, run tournaments and rep RapidPadel — turn court time into rewards.",
    cta: "Start earning",
    to: "/rapid-play/earn",
    image: sceneEarn,
  },
  {
    key: "connect",
    word: "Connect",
    tagline: "Players. Clubs. Community.",
    description:
      "Build your padel circle — teammates, clubs and the wider RapidPadel network in one place.",
    cta: "Join the network",
    to: "/rapid-play/courts",
    image: sceneConnect,
  },
];

const PARTICLES = Array.from({ length: 14 }, (_, i) => ({
  left: (i * 7.3 + 4) % 96,
  delay: (i % 7) * 1.6,
  duration: 11 + (i % 5) * 3,
  size: 2 + (i % 3),
}));

export function RapidPlayHero() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const resumeRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (paused) return;
    const t = setTimeout(() => setIndex((i) => (i + 1) % SCENES.length), DURATION);
    return () => clearTimeout(t);
  }, [index, paused]);

  useEffect(() => () => { if (resumeRef.current) clearTimeout(resumeRef.current); }, []);

  const go = useCallback((next: number) => {
    setIndex((i) => (next + SCENES.length * 2) % SCENES.length || (next + SCENES.length * 2) % SCENES.length);
    setPaused(true);
    if (resumeRef.current) clearTimeout(resumeRef.current);
    resumeRef.current = setTimeout(() => setPaused(false), 15000);
  }, []);

  const scene = SCENES[index]!;

  return (
    <section className="surface-court relative isolate overflow-hidden border-b border-white/10">
      {/* Backgrounds */}
      <div className="absolute inset-0 -z-10">
        {SCENES.map((s, i) => (
          <div
            key={s.key}
            aria-hidden={i !== index}
            className={`absolute inset-0 transition-opacity duration-[1600ms] ease-out ${
              i === index ? "opacity-100" : "opacity-0"
            }`}
          >
            <img
              src={s.image}
              alt=""
              width={1920}
              height={1088}
              loading={i === 0 ? "eager" : "lazy"}
              className={`h-full w-full object-cover ${i === index ? "rp-kenburns" : ""}`}
            />
          </div>
        ))}
      </div>

      {/* Light sweep + particles */}
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="rp-sweep absolute inset-y-0 -left-1/3 w-1/3 bg-gradient-to-r from-transparent via-accent/10 to-transparent blur-2xl" />
        {PARTICLES.map((p, i) => (
          <span
            key={i}
            className="absolute bottom-0 rounded-full bg-accent/70 blur-[1px]"
            style={{
              left: `${p.left}%`,
              width: p.size,
              height: p.size,
              animation: `rp-float ${p.duration}s linear ${p.delay}s infinite`,
            }}
          />
        ))}
      </div>

      {/* Readability overlay */}
      <div className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-r from-black via-black/80 to-black/30" />
      <div className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-t from-black via-transparent to-black/60" />
      <div className="pointer-events-none absolute -right-32 top-1/2 -z-10 h-[28rem] w-[28rem] -translate-y-1/2 rounded-full bg-accent/15 blur-[120px]" />

      <div className="relative mx-auto grid min-h-[36rem] max-w-7xl content-center gap-5 px-5 py-20 md:min-h-[42rem] md:py-28">
        <span className="text-eyebrow text-accent">The RapidPadel platform</span>

        <h1 className="text-5xl leading-[0.86] uppercase md:text-8xl">
          <span className="block">Rapid</span>
          <span key={scene.key} className="rp-word-in block text-accent">
            {scene.word}
          </span>
        </h1>

        <div key={`${scene.key}-copy`} className="rp-soft-in grid max-w-xl gap-3">
          <p className="text-eyebrow text-foreground/90">{scene.tagline}</p>
          <p className="text-sm opacity-75 md:text-base">{scene.description}</p>
          <Link
            to={scene.to}
            className="mt-2 inline-flex w-fit items-center gap-2 bg-accent px-7 py-3.5 font-display text-xs font-extrabold uppercase tracking-widest text-accent-foreground transition-transform hover:translate-x-1"
          >
            {scene.cta}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {/* Controls */}
        <div className="mt-8 flex items-center gap-4">
          <button
            type="button"
            aria-label="Previous scene"
            onClick={() => go(index - 1)}
            className="grid h-9 w-9 place-items-center border border-white/20 text-foreground/70 transition-colors hover:border-accent hover:text-accent"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          <div className="flex items-center gap-3">
            {SCENES.map((s, i) => (
              <button
                key={s.key}
                type="button"
                aria-label={`Show Rapid ${s.word}`}
                aria-current={i === index}
                onClick={() => go(i)}
                className="group relative h-[3px] w-12 overflow-hidden bg-white/15"
              >
                <span
                  className={`absolute inset-y-0 left-0 bg-accent ${
                    i === index ? "w-full origin-left" : "w-0"
                  }`}
                  style={
                    i === index && !paused
                      ? { animation: `rp-progress ${DURATION}ms linear forwards` }
                      : undefined
                  }
                />
              </button>
            ))}
          </div>

          <button
            type="button"
            aria-label="Next scene"
            onClick={() => go(index + 1)}
            className="grid h-9 w-9 place-items-center border border-white/20 text-foreground/70 transition-colors hover:border-accent hover:text-accent"
          >
            <ChevronRight className="h-4 w-4" />
          </button>

          <span className="text-eyebrow ml-1 hidden opacity-50 sm:inline">
            {String(index + 1).padStart(2, "0")} / {String(SCENES.length).padStart(2, "0")}
          </span>
        </div>
      </div>
    </section>
  );
}
