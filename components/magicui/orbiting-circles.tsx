import { Children, type CSSProperties, type ReactNode } from "react";

import { cn } from "@/lib/utils";

/**
 * Magic UI `orbiting-circles` (https://magicui.design/r/orbiting-circles.json), WinApps home
 * hero: skill logos orbiting the WinApps mark.
 *
 * Adapted: the registry's Tailwind `animate-orbit` theme keyframe is `wa-orbit` in
 * app/globals.css, with `--orbit-scale` so the rings shrink on phones (the parent carries
 * `.wa-orbit-stage`). CSS only, server-safe, no `motion`. Decorative: callers mark it
 * aria-hidden and state the same facts in text elsewhere. Runs regardless of reduced motion
 * (`.wa-motion-always` on the page root; Mitch, 2026-11-28).
 */
export interface OrbitingCirclesProps {
  children?: ReactNode;
  reverse?: boolean;
  /** Seconds per lap. */
  duration?: number;
  radius?: number;
  path?: boolean;
  iconSize?: number;
  className?: string;
}

export function OrbitingCircles({ children, reverse, duration = 20, radius = 160, path = true, iconSize = 30, className }: OrbitingCirclesProps) {
  const count = Children.count(children);
  return (
    <>
      {path && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-1/2 -translate-1/2 rounded-full border border-white/10"
          style={{ width: `calc(${radius * 2}px * var(--orbit-scale, 1))`, height: `calc(${radius * 2}px * var(--orbit-scale, 1))` }}
        />
      )}
      {Children.map(children, (child, index) => (
        <div
          style={
            {
              "--duration": duration,
              "--radius": radius,
              "--angle": (360 / count) * index,
              "--icon-size": `${iconSize}px`,
            } as CSSProperties
          }
          data-reverse={reverse ? "" : undefined}
          className={cn("wa-orbit absolute flex size-(--icon-size) transform-gpu items-center justify-center rounded-full", className)}
        >
          {child}
        </div>
      ))}
    </>
  );
}

export default OrbitingCircles;
