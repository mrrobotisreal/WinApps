"use client";

import { useCallback, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from "react";

import { cn } from "@/lib/utils";

/**
 * Magic UI `lens` (https://magicui.design/r/lens.json), MM162: a magnifier over every app
 * screenshot on the showcase pages, so a visitor can read a 540 px phone capture at full size.
 *
 * Adapted:
 *  - No `motion` and no React render per pointer move: the pointer writes `--lx`/`--ly` on the
 *    element and CSS (`.wa-lens-*` in app/globals.css) moves the mask and the zoom origin.
 *  - Sharp, not just bigger: the zoomed layer is a separate high-resolution copy (`zoomSrc`),
 *    fetched only on the first hover, instead of a scaled copy of the small picture.
 *  - A lit rim in the page's accent (`--show-accent-rgb`) marks the glass.
 *  - Mouse and pen only: touch has no hover and pinch-zoom already serves it, so a tap never
 *    opens a lens that would then stick. The picture itself (and its alt text) is unchanged;
 *    the zoom layer is decorative (`alt=""`, aria-hidden).
 */
interface LensProps {
  children: ReactNode;
  /** A larger copy of the picture; defaults to nothing (no lens). */
  zoomSrc?: string;
  zoomFactor?: number;
  /** Lens diameter in px. */
  lensSize?: number;
  className?: string;
  /** MM171: a `data-track` name; the first mouse hover per page reports `hover`. */
  track?: string;
}

export function Lens({ children, zoomSrc, zoomFactor = 2.2, lensSize = 170, className, track }: LensProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [armed, setArmed] = useState(false);

  const move = useCallback((e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "touch") return;
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--lx", `${e.clientX - r.left}px`);
    el.style.setProperty("--ly", `${e.clientY - r.top}px`);
    el.dataset.lens = "on";
  }, []);

  const enter = useCallback(
    (e: PointerEvent<HTMLDivElement>) => {
      if (e.pointerType === "touch") return;
      setArmed(true);
      move(e);
    },
    [move]
  );

  const leave = useCallback((e: PointerEvent<HTMLDivElement>) => {
    delete e.currentTarget.dataset.lens;
  }, []);

  if (!zoomSrc) return <div className={className}>{children}</div>;

  return (
    <div
      ref={ref}
      className={cn("wa-lens relative overflow-hidden", className)}
      data-track={track}
      data-track-hover={track ? "hover" : undefined}
      data-track-auto={track ? "off" : undefined}
      style={{ "--lx": "50%", "--ly": "50%", "--ls": `${lensSize}px`, "--lz": zoomFactor } as CSSProperties}
      onPointerEnter={enter}
      onPointerMove={move}
      onPointerLeave={leave}
    >
      {children}
      {armed && (
        <>
          <div className="wa-lens-layer" aria-hidden="true">
            {/* A plain img: the source is already a sized local file, and it must not be resized. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={zoomSrc} alt="" decoding="async" draggable={false} />
          </div>
          <span className="wa-lens-rim" aria-hidden="true" />
        </>
      )}
    </div>
  );
}

export default Lens;
