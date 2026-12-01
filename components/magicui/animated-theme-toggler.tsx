"use client";

import { useCallback, useEffect, useRef, useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { flushSync } from "react-dom";

import { cn } from "@/lib/utils";

/**
 * Magic UI `animated-theme-toggler` (https://magicui.design/r/animated-theme-toggler.json),
 * copied from media-manipulator-ui (MM147) for WinApps: the top-nav theme switch. The new
 * theme is revealed through a triangle growing from the button (View Transitions API + one Web
 * Animations clip-path, no `motion`), so it is a static import.
 *
 * Adapted to WinApps:
 *  - Driven by next-themes (`attribute="class"`). Inside the startViewTransition callback the
 *    `<html>` class and color-scheme are swapped directly and `setTheme` runs under flushSync,
 *    so the "new" snapshot already shows the new theme.
 *  - No `startViewTransition` (older Firefox/Safari): the plain switch.
 *  - The nav's Sun/Moon look (orange sun, white moon) comes from the caller's classes; the
 *    accessible name from its `aria-label`; `aria-pressed` = dark.
 *  - Runs regardless of prefers-reduced-motion (Mitch's standing preference); `.wa-motion-always`.
 *
 * The registry's maths for the three kept shapes is unchanged, and the clip paths stay
 * percentages of the snapshot box (the registry's fix for Chrome on fractional display
 * scales, magicui#989).
 */
export type TransitionVariant = "circle" | "triangle" | "diamond";

export interface AnimatedThemeTogglerProps
  extends Omit<React.ComponentPropsWithoutRef<"button">, "onClick" | "children"> {
  duration?: number;
  variant?: TransitionVariant;
  /** Expand from the viewport centre instead of the button centre. */
  fromCenter?: boolean;
  /** Called with the theme being switched to (WinApps reports it to analytics, MM171). */
  onThemeChange?: (next: "light" | "dark") => void;
}

type Theme = "light" | "dark";

function polygonCollapsed(point: string, vertexCount: number): string {
  return `polygon(${Array.from({ length: vertexCount }, () => point).join(", ")})`;
}

/** [from, to] clip paths for the reveal, in percentages of the viewport snapshot. */
export function getThemeTransitionClipPaths(
  variant: TransitionVariant,
  cx: number,
  cy: number,
  maxRadius: number,
  viewportWidth: number,
  viewportHeight: number,
): [string, string] {
  const toX = (x: number) => `${(x / viewportWidth) * 100}%`;
  const toY = (y: number) => `${(y / viewportHeight) * 100}%`;
  const point = (x: number, y: number) => `${toX(x)} ${toY(y)}`;
  // circle() percentage radii resolve against hypot(w, h) / sqrt(2) of the reference box.
  const toRadius = (r: number) => `${(r / (Math.hypot(viewportWidth, viewportHeight) / Math.SQRT2)) * 100}%`;

  switch (variant) {
    case "triangle": {
      const scale = maxRadius * 2.2;
      const dx = (Math.sqrt(3) / 2) * scale;
      const verts = [
        point(cx, cy - scale),
        point(cx + dx, cy + 0.5 * scale),
        point(cx - dx, cy + 0.5 * scale),
      ].join(", ");
      return [polygonCollapsed(point(cx, cy), 3), `polygon(${verts})`];
    }
    case "diamond": {
      const R = maxRadius * Math.SQRT2;
      const end = [point(cx, cy - R), point(cx + R, cy), point(cx, cy + R), point(cx - R, cy)].join(", ");
      return [polygonCollapsed(point(cx, cy), 4), `polygon(${end})`];
    }
    case "circle":
    default:
      return [`circle(0% at ${point(cx, cy)})`, `circle(${toRadius(maxRadius)} at ${point(cx, cy)})`];
  }
}

const ICON = "absolute size-6 transition-all duration-300 ease-out";
const subscribeNever = () => () => {};

export const AnimatedThemeToggler = ({
  className,
  duration = 400,
  variant = "circle",
  fromCenter = false,
  onThemeChange,
  ...props
}: AnimatedThemeTogglerProps) => {
  const { resolvedTheme, setTheme } = useTheme();
  // next-themes only knows the theme after mount; until then the icons follow the `.dark`
  // class through CSS (dark: variants) and aria-pressed is left off, so the server HTML and the
  // hydrating render match.
  const mounted = useSyncExternalStore(subscribeNever, () => true, () => false);
  const isDark = resolvedTheme === "dark";
  const buttonRef = useRef<HTMLButtonElement>(null);
  const isTransitioningRef = useRef(false);
  const activeAnimRef = useRef<Animation | null>(null);

  const cancelAnim = useCallback(() => {
    activeAnimRef.current?.cancel();
    activeAnimRef.current = null;
  }, []);

  useEffect(
    () => () => {
      cancelAnim();
      const root = document.documentElement;
      if (root.dataset.magicuiThemeVt !== "active") return;
      delete root.dataset.magicuiThemeVt;
      root.style.removeProperty("--magicui-theme-toggle-vt-duration");
      root.style.removeProperty("--magicui-theme-vt-clip-from");
    },
    [cancelAnim],
  );

  const toggleTheme = useCallback(() => {
    const button = buttonRef.current;
    const root = document.documentElement;
    if (!button || isTransitioningRef.current || root.dataset.magicuiThemeVt === "active") return;

    const next: Theme = isDark ? "light" : "dark";
    onThemeChange?.(next);
    const applyTheme = () => {
      // next-themes (attribute="class") keeps exactly one of the two classes on <html>; set it
      // here synchronously so the transition"s "new" snapshot already shows the new theme.
      root.classList.remove("light", "dark");
      root.classList.add(next);
      root.style.colorScheme = next;
      setTheme(next);
    };

    if (typeof document.startViewTransition !== "function") {
      applyTheme();
      return;
    }

    // innerWidth/innerHeight (not visualViewport): percentages resolve against the snapshot
    // reference box, which includes classic scrollbars.
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;
    let x: number;
    let y: number;
    if (fromCenter) {
      x = viewportWidth / 2;
      y = viewportHeight / 2;
    } else {
      const { top, left, width, height } = button.getBoundingClientRect();
      x = left + width / 2;
      y = top + height / 2;
    }
    const maxRadius = Math.hypot(Math.max(x, viewportWidth - x), Math.max(y, viewportHeight - y));
    const clipPath = getThemeTransitionClipPaths(variant, x, y, maxRadius, viewportWidth, viewportHeight);

    root.dataset.magicuiThemeVt = "active";
    root.style.setProperty("--magicui-theme-toggle-vt-duration", `${duration}ms`);
    // Pin the collapsed clip-path in CSS so Firefox does not paint the new theme unclipped
    // between the snapshot and the ready.then() animation (app/globals.css).
    root.style.setProperty("--magicui-theme-vt-clip-from", clipPath[0]);
    const cleanup = () => {
      isTransitioningRef.current = false;
      delete root.dataset.magicuiThemeVt;
      root.style.removeProperty("--magicui-theme-toggle-vt-duration");
      root.style.removeProperty("--magicui-theme-vt-clip-from");
      cancelAnim();
    };

    isTransitioningRef.current = true;
    const transition = document.startViewTransition(() => {
      flushSync(applyTheme);
    });
    if (typeof transition?.finished?.finally === "function") {
      transition.finished.finally(cleanup).catch(() => {});
    } else {
      cleanup();
    }

    const ready = transition?.ready;
    if (ready && typeof ready.then === "function") {
      ready
        .then(() => {
          activeAnimRef.current = root.animate(
            { clipPath },
            { duration, easing: "ease-in-out", fill: "forwards", pseudoElement: "::view-transition-new(root)" },
          );
        })
        .catch(() => {});
    }
  }, [variant, fromCenter, duration, isDark, setTheme, cancelAnim, onThemeChange]);

  return (
    <button
      type="button"
      ref={buttonRef}
      onClick={toggleTheme}
      aria-pressed={mounted ? isDark : undefined}
      data-state={mounted ? (isDark ? "on" : "off") : undefined}
      className={cn("wa-motion-always", className)}
      {...props}
    >
      <Sun aria-hidden="true" className={cn(ICON, "rotate-0 opacity-100 dark:rotate-90 dark:opacity-0")} />
      <Moon aria-hidden="true" className={cn(ICON, "-rotate-90 opacity-0 dark:rotate-0 dark:opacity-100")} />
    </button>
  );
};

export default AnimatedThemeToggler;
