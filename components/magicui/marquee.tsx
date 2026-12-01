import { type ComponentPropsWithoutRef, type CSSProperties, type ReactNode } from "react";

import { cn } from "@/lib/utils";

/**
 * Magic UI `marquee` (https://magicui.design/r/marquee.json), MM162, copied from
 * media-manipulator-ui's MM153 port: the Сумрак screen reel and both pages' tech rows.
 *
 * - No JS and no `motion`: a CSS keyframe (`wa-marquee` in app/globals.css) moves each copy by
 *   its own width plus the gap, so N copies laid end to end loop without a seam. Server-safe.
 * - The first copy is the real content; every repeat is `aria-hidden`, so a screen reader reads
 *   each item once. Repeats are not `inert` (that would also stop the Lens under the pointer);
 *   callers put nothing focusable inside, so Tab never lands in a duplicate.
 * - `pauseOnHover` also pauses on `:focus-within` (WCAG 2.2.2), and lets the Lens hold still.
 * - Runs regardless of reduced motion: callers sit inside `.wa-motion-always` (Mitch, 2026-11-28).
 */
export interface MarqueeProps extends ComponentPropsWithoutRef<"div"> {
  reverse?: boolean;
  pauseOnHover?: boolean;
  /** Copies laid end to end (one real, the rest aria-hidden). */
  repeat?: number;
  as?: "div" | "ul";
  /** CSS time for one copy to pass, e.g. "40s". */
  duration?: string;
  /** CSS length between items and copies. */
  gap?: string;
  trackClassName?: string;
  /** MM171: a `data-track` name; with pauseOnHover, the first hover per page reports `pause`. */
  track?: string;
  children: ReactNode;
}

export function Marquee({
  className,
  reverse = false,
  pauseOnHover = false,
  repeat = 2,
  as: Copy = "div",
  duration = "40s",
  gap = "1rem",
  trackClassName,
  track,
  style,
  children,
  ...props
}: MarqueeProps) {
  const copies = Math.max(1, Math.floor(repeat));
  return (
    <div
      {...props}
      data-pause-on-hover={pauseOnHover ? "" : undefined}
      data-track={track}
      data-track-hover={track && pauseOnHover ? "pause" : undefined}
      data-track-auto={track ? "off" : undefined}
      style={{ "--duration": duration, "--gap": gap, ...style } as CSSProperties}
      className={cn("wa-marquee flex flex-row gap-(--gap) overflow-hidden", className)}
    >
      {Array.from({ length: copies }, (_, i) => (
        <Copy
          key={i}
          aria-hidden={i > 0 ? true : undefined}
          // Safari drops list semantics from a ul styled without bullets; say it explicitly.
          role={Copy === "ul" ? "list" : undefined}
          data-reverse={reverse ? "" : undefined}
          className={cn("wa-marquee-track flex shrink-0 flex-row justify-around gap-(--gap)", trackClassName)}
        >
          {children}
        </Copy>
      ))}
    </div>
  );
}

export default Marquee;
