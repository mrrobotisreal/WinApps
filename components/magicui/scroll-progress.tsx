"use client";

import { useEffect, useRef } from "react";

import { cn } from "@/lib/utils";

/**
 * Magic UI `scroll-progress` (https://magicui.design/r/scroll-progress.json), MM162, from the
 * media-manipulator-ui MM157 port: a 2 px bar in the page's accent at the top of the viewport.
 * A CSS scroll-driven animation where the browser has scroll timelines (`wa-scroll-progress`
 * in app/globals.css); elsewhere this writes `--wa-scroll-progress` (0..1) once per frame.
 * No `motion`. Decorative (aria-hidden).
 */
export function ScrollProgress({ className }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof CSS !== "undefined" && CSS.supports?.("animation-timeline: scroll()")) return;
    const el = ref.current;
    if (!el) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      el.style.setProperty("--wa-scroll-progress", String(max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0));
    };
    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={cn("wa-scroll-progress pointer-events-none fixed inset-x-0 top-0 z-[60] h-0.5 bg-(--show-accent)", className)}
    />
  );
}

export default ScrollProgress;
