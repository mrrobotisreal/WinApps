import type { CSSProperties } from "react";

import { cn } from "@/lib/utils";

/**
 * Magic UI `light-rays` (https://magicui.design/r/light-rays.json), MM162: the moonlight
 * through mist behind the Сумрак hero, and a cooler wash behind Media Manipulator's.
 *
 * Adapted: CSS only (`wa-ray` in app/globals.css animates opacity and `rotate`), no `motion`.
 * The registry seeds its rays with Math.random() in an effect, so nothing shows until hydration
 * and every load differs; here a fixed seed lays them out on the server, identically every time.
 * Slow loops (Sumrak's atmosphere drifts on 6 to 20 s cycles and never draws the eye).
 */
interface LightRaysProps {
  count?: number;
  color?: string;
  blur?: number;
  /** Seconds for one ray's swell and fade. */
  speed?: number;
  length?: string;
  seed?: number;
  className?: string;
}

/** Mulberry32: a tiny deterministic PRNG, so the server and client lay out the same rays. */
function prng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function rays(count: number, cycle: number, seed: number) {
  const rnd = prng(seed);
  return Array.from({ length: count }, () => ({
    x: 8 + rnd() * 84,
    r: -28 + rnd() * 56,
    w: 160 + rnd() * 160,
    s: 0.8 + rnd() * 1.8,
    delay: -rnd() * cycle,
    d: cycle * (0.75 + rnd() * 0.5),
    i: 0.6 + rnd() * 0.4,
  }));
}

const r2 = (n: number) => Math.round(n * 100) / 100;

export function LightRays({
  count = 7,
  color = "rgb(255 255 255 / 0.2)",
  blur = 36,
  speed = 14,
  length = "75%",
  seed = 7,
  className,
}: LightRaysProps) {
  return (
    <div
      aria-hidden="true"
      className={cn("pointer-events-none absolute inset-0 -z-10 overflow-hidden rounded-[inherit]", className)}
      style={{ "--rays-color": color, "--rays-blur": `${blur}px`, "--len": length } as CSSProperties}
    >
      <div
        className="absolute inset-0 opacity-60"
        style={{ background: "radial-gradient(circle at 22% 12%, color-mix(in srgb, var(--rays-color) 45%, transparent), transparent 70%)" }}
      />
      <div
        className="absolute inset-0 opacity-60"
        style={{ background: "radial-gradient(circle at 78% 8%, color-mix(in srgb, var(--rays-color) 35%, transparent), transparent 75%)" }}
      />
      {rays(count, Math.max(speed, 1), seed).map((ray, k) => (
        <span
          key={k}
          className="wa-ray"
          style={
            {
              "--x": `${r2(ray.x)}%`,
              "--r": `${r2(ray.r)}deg`,
              "--w": `${Math.round(ray.w)}px`,
              "--s": `${r2(ray.s)}deg`,
              "--d": `${r2(ray.d)}s`,
              "--delay": `${r2(ray.delay)}s`,
              "--i": r2(ray.i),
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}

export default LightRays;
