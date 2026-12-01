import type { CSSProperties } from "react";

import { cn } from "@/lib/utils";

/**
 * Magic UI `border-beam` (https://magicui.design/r/border-beam.json), MM162: one short segment
 * of light travelling a hairline. CSS only (`wa-beam` + offset-path in app/globals.css), so it
 * is server HTML with no `motion` to load. Colours default to the showcase accent. Place it in
 * a `relative` parent with a radius; it inherits the radius. The beam's square travels half
 * outside the edge, so the layer clips it (unclipped, a 130 px beam widened a 390 px page).
 */
interface BorderBeamProps {
  size?: number;
  /** Seconds per lap. */
  duration?: number;
  /** Seconds into the lap at first paint, so two beams can run apart. */
  delay?: number;
  colorFrom?: string;
  colorTo?: string;
  borderWidth?: number;
  className?: string;
}

export function BorderBeam({
  size = 90,
  duration = 10,
  delay = 0,
  colorFrom = "var(--show-lamp)",
  colorTo = "var(--show-accent)",
  borderWidth = 1,
  className,
}: BorderBeamProps) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit] border-(length:--beam-width) border-transparent mask-[linear-gradient(transparent,transparent),linear-gradient(#000,#000)] mask-intersect [mask-clip:padding-box,border-box]"
      style={{ "--beam-width": `${borderWidth}px` } as CSSProperties}
    >
      <div
        className={cn("wa-beam-dot", className)}
        style={
          {
            "--beam-size": `${size}px`,
            "--beam-duration": `${duration}s`,
            "--beam-delay": `${delay}s`,
            "--beam-from": colorFrom,
            "--beam-to": colorTo,
          } as CSSProperties
        }
      />
    </div>
  );
}

export default BorderBeam;
