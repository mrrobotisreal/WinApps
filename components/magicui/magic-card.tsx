"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

/**
 * Magic UI `magic-card` (https://magicui.design/r/magic-card.json), MM162, from the
 * media-manipulator-ui MM148 port: a spotlight that follows the pointer.
 *
 *  - No `motion`: the pointer writes `--mc-x`/`--mc-y` on the element and CSS paints the
 *    gradients, so there is no React render per move and nothing to lazy-load.
 *  - `color` is any CSS colour (the showcase passes its brand lamp or data colour). The wash is
 *    a low mix, so text over it keeps its contrast.
 *  - Keyboard focus inside shows the same spotlight, centred.
 */
export interface MagicCardProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Spotlight diameter in px. */
  gradientSize?: number;
  color?: string;
  /** Mix of the colour in the inner wash. */
  wash?: string;
}

const CENTER = "50%";

export function MagicCard({
  gradientSize = 320,
  color = "var(--show-accent)",
  wash = "12%",
  className,
  style,
  children,
  ...props
}: MagicCardProps) {
  const move = React.useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--mc-x", `${e.clientX - rect.left}px`);
    el.style.setProperty("--mc-y", `${e.clientY - rect.top}px`);
  }, []);
  const leave = React.useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.style.setProperty("--mc-x", CENTER);
    e.currentTarget.style.setProperty("--mc-y", CENTER);
  }, []);

  return (
    <div
      className={cn("group/magic relative isolate overflow-hidden", className)}
      style={
        {
          "--mc-x": CENTER,
          "--mc-y": CENTER,
          "--mc-size": `${gradientSize}px`,
          "--mc-color": color,
          "--mc-wash": wash,
          ...style,
        } as React.CSSProperties
      }
      onPointerMove={move}
      onPointerLeave={leave}
      {...props}
    >
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-0 -z-10 rounded-[inherit] opacity-0",
          "bg-[radial-gradient(var(--mc-size)_circle_at_var(--mc-x)_var(--mc-y),color-mix(in_oklab,var(--mc-color)_var(--mc-wash),transparent),transparent_100%)]",
          "transition-opacity duration-300 ease-out group-hover/magic:opacity-100 group-has-[:focus-visible]/magic:opacity-100"
        )}
      />
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-0 rounded-[inherit] border border-transparent opacity-0",
          "mask-[linear-gradient(transparent,transparent),linear-gradient(#000,#000)] mask-intersect [mask-clip:padding-box,border-box]",
          "bg-[radial-gradient(calc(var(--mc-size)*0.8)_circle_at_var(--mc-x)_var(--mc-y),var(--mc-color),transparent_100%)] [background-clip:border-box] [background-origin:border-box]",
          "transition-opacity duration-300 ease-out group-hover/magic:opacity-100 group-has-[:focus-visible]/magic:opacity-100"
        )}
      />
      {children}
    </div>
  );
}

export default MagicCard;
