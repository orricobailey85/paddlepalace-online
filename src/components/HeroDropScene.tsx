import { useEffect, useRef } from "react";

/**
 * Cinematic "Rapid Dropped" hero layer.
 * Pure DOM + GPU transforms (no canvas, no libraries).
 * - Packages spawn above the hero, fall with gravity, settle with a small bounce.
 * - Depth is faked with scale, opacity and blur.
 * - Mouse parallax on desktop, gentle auto-drift on mobile / touch.
 */

type Pkg = {
  el: HTMLDivElement;
  x: number; // % of width
  y: number; // px from top of scene
  vy: number;
  rot: number;
  vrot: number;
  depth: number; // 0 = far, 1 = near
  restY: number;
  settled: boolean;
  bounces: number;
  life: number;
  ttl: number;
};

const GRAVITY = 1500; // px/s^2

function rand(min: number, max: number) {
  return min + Math.random() * (max - min);
}

function makeBox(depth: number) {
  const el = document.createElement("div");
  el.className = "rp-pkg";
  const size = Math.round(38 + depth * 62);
  el.style.width = `${size}px`;
  el.style.height = `${size}px`;
  el.style.opacity = String(0.28 + depth * 0.45);
  el.style.filter = `blur(${((1 - depth) * 2.6).toFixed(2)}px)`;
  el.style.zIndex = String(Math.round(depth * 10));
  el.innerHTML = `
    <div class="rp-pkg-inner">
      <span class="rp-pkg-face rp-pkg-front"></span>
      <span class="rp-pkg-face rp-pkg-side"></span>
      <span class="rp-pkg-face rp-pkg-top"></span>
    </div>
    <span class="rp-pkg-shadow"></span>`;
  return el;
}

export function HeroDropScene() {
  const rootRef = useRef<HTMLDivElement>(null);
  const layerRef = useRef<HTMLDivElement>(null);
  const parallaxRef = useRef({ x: 0, y: 0, tx: 0, ty: 0 });

  useEffect(() => {
    const layer = layerRef.current;
    const root = rootRef.current;
    if (!layer || !root) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const mobile = window.matchMedia("(max-width: 767px)").matches;
    const MAX = reduced ? 0 : mobile ? 4 : 9;

    const pkgs: Pkg[] = [];
    let raf = 0;
    let last = performance.now();
    let nextSpawn = 300;
    let t = 0;

    // Drop zones as [xMin, xMax] in % — text sits roughly 4%–46% between 28%–74% height.
    const zones: Array<[number, number]> = [
      [2, 16],
      [18, 34],
      [36, 50],
      [52, 70],
      [70, 92],
    ];

    const spawn = () => {
      if (pkgs.length >= MAX) return;
      const depth = Math.random() ** 1.6; // bias to far
      const zone = zones[Math.floor(Math.random() * zones.length)]!;
      const x = rand(zone[0], zone[1]);
      const el = makeBox(depth);
      layer.appendChild(el);
      const h = root.clientHeight || 600;
      pkgs.push({
        el,
        x,
        y: -140 - Math.random() * 200,
        vy: rand(30, 120),
        rot: rand(-30, 30),
        vrot: rand(-40, 40),
        depth,
        restY: h * rand(0.42, 0.92),
        settled: false,
        bounces: 0,
        life: 0,
        ttl: rand(9, 18),
      });
    };

    const onMove = (e: MouseEvent) => {
      const r = root.getBoundingClientRect();
      parallaxRef.current.tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
      parallaxRef.current.ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
    };
    if (!mobile && !reduced) window.addEventListener("mousemove", onMove, { passive: true });

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      t += dt;

      const p = parallaxRef.current;
      if (mobile || reduced) {
        p.tx = Math.sin(t * 0.25) * 0.5;
        p.ty = Math.cos(t * 0.19) * 0.35;
      }
      p.x += (p.tx - p.x) * Math.min(1, dt * 3);
      p.y += (p.ty - p.y) * Math.min(1, dt * 3);
      root.style.setProperty("--px", p.x.toFixed(4));
      root.style.setProperty("--py", p.y.toFixed(4));

      nextSpawn -= dt * 1000;
      if (nextSpawn <= 0) {
        spawn();
        nextSpawn = rand(600, 3200);
      }

      for (let i = pkgs.length - 1; i >= 0; i--) {
        const b = pkgs[i]!;
        b.life += dt;

        if (!b.settled) {
          b.vy += GRAVITY * dt * (0.55 + b.depth * 0.55);
          b.y += b.vy * dt;
          b.rot += b.vrot * dt;
          if (b.y >= b.restY) {
            b.y = b.restY;
            b.bounces += 1;
            b.vy = -b.vy * 0.26;
            b.vrot *= 0.4;
            if (b.bounces >= 3 || Math.abs(b.vy) < 40) {
              b.settled = true;
              b.vy = 0;
            }
          }
        }

        // float + fade out at end of life
        const floatY = b.settled ? Math.sin((t + i) * 0.7) * (3 + b.depth * 5) : 0;
        const drift = b.settled ? Math.sin((t + i) * 0.35) * (2 + b.depth * 4) : 0;
        const fade = b.life > b.ttl ? Math.max(0, 1 - (b.life - b.ttl) / 2.5) : 1;
        const px = (0.4 + b.depth * 1.6) * -18;

        b.el.style.opacity = String((0.28 + b.depth * 0.45) * fade);
        b.el.style.transform =
          `translate3d(calc(${b.x}vw + ${drift.toFixed(1)}px + (var(--px, 0) * ${px.toFixed(1)}px)),` +
          ` ${(b.y + floatY).toFixed(1)}px, 0) rotate(${b.rot.toFixed(1)}deg)`;

        if (fade <= 0) {
          b.el.remove();
          pkgs.splice(i, 1);
        }
      }

      raf = requestAnimationFrame(tick);
    };

    if (!reduced) {
      raf = requestAnimationFrame(tick);
      for (let i = 0; i < Math.min(3, MAX); i++) setTimeout(spawn, i * 700);
    }

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("mousemove", onMove);
      pkgs.forEach((b) => b.el.remove());
    };
  }, []);

  return (
    <div ref={rootRef} className="rp-scene pointer-events-none absolute inset-0 overflow-hidden">
      {/* Layer 1 — far background: glow + grid + particles */}
      <div className="rp-par-far absolute inset-0">
        <div className="absolute left-1/2 top-1/2 h-[46rem] w-[46rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent/10 blur-[130px]" />
        <div className="rp-grid absolute inset-0 opacity-[0.16]" />
      </div>

      {/* Layer 2 — mid atmosphere */}
      <div className="rp-par-mid absolute inset-0">
        <div className="rp-sweep absolute inset-y-0 -left-1/3 w-1/3 bg-gradient-to-r from-transparent via-accent/10 to-transparent blur-2xl" />
        {Array.from({ length: 10 }).map((_, i) => (
          <span
            key={i}
            className="absolute bottom-0 rounded-full bg-accent/60 blur-[1px]"
            style={{
              left: `${(i * 9.7 + 5) % 96}%`,
              width: 2 + (i % 3),
              height: 2 + (i % 3),
              animation: `rp-float ${12 + (i % 5) * 3}s linear ${(i % 6) * 1.7}s infinite`,
            }}
          />
        ))}
      </div>

      {/* Layer 3 — falling packages */}
      <div ref={layerRef} className="rp-par-near absolute inset-0" />
    </div>
  );
}
