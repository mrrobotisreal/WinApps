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

const HEAVY_MODULES = ["motion", "motion/react", "@/components/magicui/number-ticker", "./number-ticker"];

/** Every first-load module that sits on the path to a Magic UI piece. */
const FIRST_LOAD = [
  "app/projects/[slug]/page.tsx",
  "components/site/mm-jobs-counter.tsx",
  "components/magicui/use-after-idle.ts",
  "lib/format-count.ts",
  "lib/mm-jobs.ts",
  "components/layout.tsx",
  "components/site/index.ts",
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
});
