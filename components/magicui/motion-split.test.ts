/**
 * MM161 (pattern from media-manipulator-ui MM145): `motion` never reaches a first load. The
 * Magic UI modules that use it are reached only through next/dynamic or import(), never a
 * static import, from a page and the islands it renders at first load.
 */
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const ROOT = join(__dirname, "..", "..");
const read = (rel: string) => readFileSync(join(ROOT, rel), "utf8");
const staticImports = (src: string) =>
  [...src.matchAll(/^import\s+(?!type\b)[^;]*?from\s+['"]([^'"]+)['"]/gm)].map((m) => m[1]);

const HEAVY_MODULES = [
  "motion",
  "motion/react",
  "@/components/magicui/number-ticker",
  "./number-ticker",
  "@/components/magicui/animated-beam",
  "./animated-beam",
];

/** Every first-load module that sits on the path to a Magic UI piece. */
const FIRST_LOAD = [
  "app/projects/[slug]/page.tsx",
  "components/site/mm-jobs-counter.tsx",
  "components/magicui/use-after-idle.ts",
  "lib/format-count.ts",
  "lib/mm-jobs.ts",
  "components/layout.tsx",
  "components/site/index.ts",
  // MM162: the showcase pages and every Magic UI piece they render at first load.
  "components/showcase/showcase-body.tsx",
  "components/showcase/showcase-hero.tsx",
  "components/showcase/showcase-media.tsx",
  "components/showcase/showcase-numbers.tsx",
  "components/showcase/showcase-sections.tsx",
  "components/showcase/showcase-flow.tsx",
  "components/showcase/flow-beams.tsx",
  "components/showcase/showcase-tech.tsx",
  "components/showcase/showcase-links.tsx",
  "components/showcase/device-frame.tsx",
  "components/magicui/backlight.tsx",
  "components/magicui/border-beam.tsx",
  "components/magicui/count-up.tsx",
  "components/magicui/interactive-hover-button.tsx",
  "components/magicui/lens.tsx",
  "components/magicui/light-rays.tsx",
  "components/magicui/magic-card.tsx",
  "components/magicui/marquee.tsx",
  "components/magicui/scroll-progress.tsx",
  "components/magicui/word-rotate.tsx",
  "content/showcase.ts",
  // The home page (2026-11-30).
  "app/page.tsx",
  "components/home/home-hero.tsx",
  "components/home/home-sections.tsx",
  "components/home/home-film.tsx",
  "components/home/social-dock.tsx",
  "components/magicui/orbiting-circles.tsx",
  "components/magicui/dock.tsx",
  "components/magicui/animated-theme-toggler.tsx",
  "components/top-nav.tsx",
  "components/site/promo-slot.tsx",
  "app/about/page.tsx",
  "components/about/portrait.tsx",
  "app/contact/page.tsx",
  "app/projects/page.tsx",
  "app/portfolio/page.tsx",
  "app/blog/page.tsx",
  "app/portfolio/[slug]/page.tsx",
  "app/blog/[slug]/page.tsx",
  "app/not-found.tsx",
  "components/site/doc-shell.tsx",
  "components/site/stage-shell.tsx",
  "lib/showcase-fonts.ts",
  // MM171: the first-party SDK, the consent bar and /privacy.
  "lib/analytics/first-party/index.ts",
  "lib/analytics/first-party/shared.ts",
  "components/privacy-choices-button.tsx",
  "lib/analytics.ts",
  "components/analytics-provider.tsx",
  "components/consent-bar.tsx",
  "components/footer.tsx",
  "components/providers.tsx",
  "app/privacy/page.tsx",
];

describe("MM161: motion stays out of the first load", () => {
  it.each(FIRST_LOAD)("%s has no static import of motion or a motion component", (file) => {
    expect(staticImports(read(file)).filter((i) => HEAVY_MODULES.includes(i))).toEqual([]);
  });

  it("only components/magicui/ imports motion, anywhere in app/, components/ or lib/", () => {
    const offenders: string[] = [];
    const walk = (dir: string) => {
      for (const e of readdirSync(join(ROOT, dir), { withFileTypes: true })) {
        const rel = `${dir}/${e.name}`;
        if (e.isDirectory()) walk(rel);
        else if (/\.tsx?$/.test(e.name) && !/\.test\.tsx?$/.test(e.name) && !rel.startsWith("components/magicui/")) {
          if (staticImports(read(rel)).some((i) => i === "motion" || i.startsWith("motion/"))) offenders.push(rel);
        }
      }
    };
    ["app", "components", "lib"].forEach(walk);
    expect(offenders).toEqual([]);
  });

  it("the counter loads the ticker as a next/dynamic chunk, fetched behind the idle gate", () => {
    const src = read("components/site/mm-jobs-counter.tsx");
    expect(src).toMatch(/dynamic\(\(\) => import\("@\/components\/magicui\/number-ticker"\)/);
    expect(src).toMatch(/ssr: false/);
    expect(src).toMatch(/useAfterIdle\(\)/);
    expect(src).toMatch(/if \(!idle\) return;/);
  });

  it("the jobs line is rendered only on the media-manipulator page", () => {
    const page = read("app/projects/[slug]/page.tsx");
    expect(page).toMatch(/const MM_SLUG = "media-manipulator";/);
    expect(page.match(/<MmJobsCounter \/>/g)?.length).toBe(1);
    expect(page).toMatch(/project\.slug === MM_SLUG && /);
  });

  it("the browser reads the same-origin proxy, never the MM API", () => {
    const src = read("components/site/mm-jobs-counter.tsx");
    expect(src).not.toMatch(/media-manipulator\.com/);
    expect(src).toMatch(/fetch\(MM_JOBS_PATH/);
    expect(read("lib/mm-jobs.ts")).toMatch(/MM_JOBS_PATH = "\/api\/mm-jobs"/);
  });

  it("MM162: the flow beams load animated-beam with import() behind the idle gate", () => {
    const src = read("components/showcase/flow-beams.tsx");
    expect(src).toMatch(/import\("@\/components\/magicui\/animated-beam"\)/);
    expect(src).toMatch(/useAfterIdle\(\)/);
    expect(src).toMatch(/if \(!idle \|\| !container\) return;/);
  });

  it("MM162: the showcases are Сумрак, Media Manipulator and CreaTV", () => {
    expect(read("content/showcase.ts")).toMatch(/export const showcases: Record<string, Showcase> = \{\n  sumrak: \{[\s\S]*\n  "media-manipulator": \{[\s\S]*\n  creatv: \{/);
    expect(read("app/projects/[slug]/page.tsx")).toMatch(/const showcase = showcaseFor\(project\);/);
  });
});
