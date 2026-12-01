"use client";

import { useCallback, useRef, type PointerEvent, type ReactNode } from "react";

import { cn } from "@/lib/utils";

/**
 * Magic UI `dock` (https://magicui.design/r/dock.json), WinApps: the social links as a
 * macOS-style dock whose icons grow as the pointer nears them.
 *
 * Adapted: no `motion`. On pointer move the dock writes each item's scale (`--dock-s`, 1 to
 * `magnification`) from its distance to the pointer, and CSS (`.wa-dock-item` in
 * app/globals.css) eases the size. Keyboard focus enlarges the focused item the same way.
 * Children are the items (`li > .wa-dock-item`); the dock is a `ul`.
 */
export function Dock({
  children,
  magnification = 1.5,
  distance = 120,
  className,
}: {
  children: ReactNode;
  magnification?: number;
  distance?: number;
  className?: string;
}) {
  const ref = useRef<HTMLUListElement>(null);

  const move = useCallback(
    (e: PointerEvent<HTMLUListElement>) => {
      if (e.pointerType === "touch") return;
      for (const el of ref.current?.querySelectorAll<HTMLElement>(".wa-dock-item") ?? []) {
        const r = el.getBoundingClientRect();
        const d = Math.abs(e.clientX - (r.left + r.width / 2));
        el.style.setProperty("--dock-s", String(1 + (magnification - 1) * Math.max(0, 1 - d / distance)));
      }
    },
    [magnification, distance]
  );

  const leave = useCallback(() => {
    for (const el of ref.current?.querySelectorAll<HTMLElement>(".wa-dock-item") ?? []) el.style.removeProperty("--dock-s");
  }, []);

  return (
    <ul
      ref={ref}
      onPointerMove={move}
      onPointerLeave={leave}
      className={cn("mx-auto flex h-16 w-max items-end gap-2 rounded-2xl border border-white/10 bg-white/5 px-3 pb-3 backdrop-blur-md", className)}
    >
      {children}
    </ul>
  );
}

export default Dock;
