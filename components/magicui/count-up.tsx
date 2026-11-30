"use client";

import { useEffect, useRef } from "react";

/**
 * A `motion`-free sibling of Magic UI `number-ticker` (https://magicui.design/r/number-ticker.json),
 * MM162: the showcase number bands count up from 0 the first time they scroll into view, fast at
 * first and slowing as they land (Mitch's "counts up from 0" look, MM161).
 *
 *  - The server renders the real value ("65,171", "~119k lines", "95+"), so the page reads right
 *    without JS and to crawlers. Only the numeric part animates; any prefix or suffix stays put.
 *  - On mount, a value that is still below the fold is set to 0 and counts up when it arrives;
 *    one already on screen counts up at once. One rAF loop per number, only while it runs.
 *  - The visible text is aria-hidden; the real value is in a sibling sr-only span.
 *  - Runs regardless of reduced motion (the page root carries `.wa-motion-always`).
 */
const PATTERN = /^(\D*?)(\d[\d,]*(?:\.\d+)?)(.*)$/;

export function parseFigure(value: string) {
  const m = PATTERN.exec(value);
  if (!m) return null;
  const digits = m[2];
  const decimals = digits.includes(".") ? digits.split(".")[1].length : 0;
  return { prefix: m[1], target: Number(digits.replace(/,/g, "")), suffix: m[3], decimals, grouped: digits.includes(",") };
}

export function CountUp({ value, durationMs = 1800, className }: { value: string; durationMs?: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    const fig = parseFigure(value);
    if (!el || !fig || typeof IntersectionObserver === "undefined") return;
    const fmt = new Intl.NumberFormat("en-US", {
      minimumFractionDigits: fig.decimals,
      maximumFractionDigits: fig.decimals,
      useGrouping: fig.grouped,
    });
    const paint = (n: number) => {
      el.textContent = `${fig.prefix}${fmt.format(n)}${fig.suffix}`;
    };
    let frame = 0;
    paint(0);
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        const start = performance.now();
        const step = (now: number) => {
          const t = Math.min(1, (now - start) / durationMs);
          // Exponential ease-out: quick to start, long soft landing.
          const eased = t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
          paint(fig.target * eased);
          if (t < 1) frame = requestAnimationFrame(step);
        };
        frame = requestAnimationFrame(step);
      },
      { threshold: 0.6 }
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(frame);
      el.textContent = value;
    };
  }, [value, durationMs]);

  return (
    <>
      <span ref={ref} aria-hidden="true" className={className}>
        {value}
      </span>
      <span className="sr-only">{value}</span>
    </>
  );
}

export default CountUp;
