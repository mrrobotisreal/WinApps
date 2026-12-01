/**
 * Mitch, 2026-11-28 (carried to WinApps in MM161): Magic UI animations run even with the OS
 * "Reduce motion" setting on; most people turn it on for window switching, not for the web.
 * This pins the override so a later edit cannot quietly put the gate back.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const ROOT = join(__dirname, "..", "..");
const read = (rel: string) => readFileSync(join(ROOT, rel), "utf8");

const UNGATED = [
  "components/magicui/number-ticker.tsx",
  "components/site/mm-jobs-counter.tsx",
  // MM162: the showcase pages' Magic UI.
  "components/magicui/animated-beam.tsx",
  "components/magicui/border-beam.tsx",
  "components/magicui/count-up.tsx",
  "components/magicui/lens.tsx",
  "components/magicui/light-rays.tsx",
  "components/magicui/marquee.tsx",
  "components/magicui/scroll-progress.tsx",
  "components/magicui/word-rotate.tsx",
  "components/showcase/flow-beams.tsx",
  "components/showcase/showcase-hero.tsx",
  "components/magicui/orbiting-circles.tsx",
  "components/magicui/dock.tsx",
  "components/magicui/animated-theme-toggler.tsx",
  "components/home/home-hero.tsx",
];

describe("reduced-motion override (MM161)", () => {
  it.each(UNGATED)("%s does not gate on reduced motion", (file) => {
    const src = read(file);
    expect(src).not.toMatch(/useReducedMotion\s*\(/);
    expect(src).not.toMatch(/motion-safe:|motion-reduce:/);
    expect(src).not.toMatch(/matchMedia\(["']\(prefers-reduced-motion/);
    expect(src).not.toMatch(/disableForReducedMotion:\s*true/);
  });

  it("the jobs line root carries .wa-motion-always", () => {
    expect(read("components/site/mm-jobs-counter.tsx")).toMatch(/"wa-motion-always /);
  });

  it("MM162: the showcase root carries .wa-motion-always", () => {
    expect(read("components/showcase/showcase-body.tsx")).toMatch(/cn\("wa-motion-always"/);
  });

  it("the home page root carries .wa-motion-always", () => {
    expect(read("app/page.tsx")).toMatch(/"wa-show-winapps wa-motion-always"/);
  });

  it("any global reduced-motion guard in globals.css exempts .wa-motion-always subtrees", () => {
    const css = read("app/globals.css");
    expect(css).toMatch(/\.wa-motion-always/);
    for (const block of css.match(/@media \(prefers-reduced-motion: reduce\)\s*\{[^@]*/g) ?? []) {
      expect(block).toMatch(/:not\(\.wa-motion-always, \.wa-motion-always \*/);
    }
  });
});
