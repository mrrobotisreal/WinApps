import type { ReactNode } from "react";
import { ArrowRight } from "lucide-react";

import { cn } from "@/lib/utils";

/**
 * Magic UI `interactive-hover-button` (https://magicui.design/r/interactive-hover-button.json),
 * MM162, from the media-manipulator-ui MM148 port, as classes plus inner content so it can
 * dress any link (the showcase links are TrackedLinks). On hover or keyboard focus the dot
 * grows to fill the button and the label slides out for a copy with an arrow.
 *
 * Colours come from the showcase: `--show-fill` behind `--show-on-fill` (both at least 4.5:1).
 * CSS transitions only; no `motion`.
 */
export function interactiveHoverClass(className?: string) {
  return cn(
    "group relative inline-flex h-11 min-w-0 cursor-pointer items-center justify-center overflow-hidden rounded-full border border-border bg-background px-6 text-sm font-semibold text-foreground",
    "transition-[border-color,box-shadow] duration-300 hover:border-(--show-fill) focus-visible:border-(--show-fill)",
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--show-fill)",
    className
  );
}

export function InteractiveHoverContent({ children, icon }: { children: ReactNode; icon?: ReactNode }) {
  return (
    <>
      <span className="flex min-w-0 items-center justify-center gap-2">
        <span
          aria-hidden="true"
          className="size-2 shrink-0 rounded-full bg-(--show-fill) transition-transform duration-300 ease-(--show-ease) group-hover:scale-[100.8] group-focus-visible:scale-[100.8]"
        />
        <span className="inline-block truncate transition-all duration-300 ease-(--show-ease) group-hover:translate-x-12 group-hover:opacity-0 group-focus-visible:translate-x-12 group-focus-visible:opacity-0">
          {children}
        </span>
      </span>
      <span
        aria-hidden="true"
        className="absolute inset-0 z-10 flex translate-x-12 items-center justify-center gap-2 text-(--show-on-fill) opacity-0 transition-all duration-300 ease-(--show-ease) group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100"
      >
        <span className="truncate">{children}</span>
        {icon ?? <ArrowRight className="size-4 shrink-0" />}
      </span>
    </>
  );
}
