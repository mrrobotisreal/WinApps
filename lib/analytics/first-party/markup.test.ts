/**
 * MM171: the site's analytics markup, read from source. Every literal `data-track` is a valid
 * label, every literal `data-section` a valid section id, the pages' sections are marked, the
 * consent bar overlays without motion, and the engagement code stays out of the first load.
 */
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { pathLabel } from "./shared";
import { LABEL, SECTION_ID, fit, linkName, navName, slug } from "./shared";

const ROOT = join(__dirname, "..", "..", "..");
const read = (rel: string) => readFileSync(join(ROOT, rel), "utf8");

function sources(): string[] {
  const out: string[] = [];
  const walk = (dir: string) => {
    for (const e of readdirSync(join(ROOT, dir), { withFileTypes: true })) {
      const rel = `${dir}/${e.name}`;
      if (e.isDirectory()) walk(rel);
      else if (/\.tsx?$/.test(e.name) && !/\.test\.tsx?$/.test(e.name)) out.push(rel);
    }
  };
  ["app", "components", "lib"].forEach(walk);
  return out;
}

const literals = (attr: string) =>
  sources().flatMap((f) => [...read(f).matchAll(new RegExp(`${attr}="([^"]*)"`, "g"))].map((m) => [f, m[1]] as const));

describe("data-track label rules", () => {
  it("every literal data-track matches ^[a-z0-9_.:-]{1,64}$", () => {
    const bad = literals("data-track").filter(([, v]) => !LABEL.test(v));
    expect(bad).toEqual([]);
    expect(literals("data-track").length).toBeGreaterThan(20);
  });

  it("every literal track= prop and data-track-value is a label too", () => {
    expect(literals("track").filter(([, v]) => !LABEL.test(v))).toEqual([]);
    expect(literals("data-track-value").filter(([, v]) => !/^[a-z0-9_.:-]{1,32}$/.test(v))).toEqual([]);
    expect(literals("data-track-action").filter(([, v]) => !["click", "play", "pause", "toggle", "switch", "open", "close", "submit", "hover"].includes(v))).toEqual([]);
  });

  it("names built at runtime stay in the pattern, whatever the content", () => {
    const long = "x".repeat(200);
    for (const name of [
      navName("/projects/sumrak?utm_source=x#y", "top_nav"),
      navName(`/${long}/${long}`, "Weird Source!"),
      linkName("https://www.media-manipulator.com/?q=secret", "external", "Visit"),
      linkName("mailto:someone@example.com", "external", "Email"),
      linkName("https://x.com/me", "social", "X (Twitter)"),
      linkName("not a url", "external", ""),
      fit(`link.summary:${slug("Сумрак on Google Play — the Android app", 24)}`),
      fit(`voice:${slug("Mr. Wintrow: The Last Exit")}`),
      fit("Ünïcödé only ✓"),
    ])
      expect(name).toMatch(LABEL);
    expect(navName("/projects/sumrak", "top_nav")).toBe("nav.top_nav:projects.sumrak");
    expect(pathLabel("/")).toBe("home");
    expect(linkName("mailto:a@b.c", "external", "x")).toBe("email");
    expect(slug("Сумрак")).toBe("sumrak");
    // A URL query never reaches a name.
    expect(navName("/a?secret=1", "x")).not.toMatch(/secret/);
  });

  it("the controls the ticket names carry data-track", () => {
    const has = (file: string, ...names: string[]) => {
      const src = read(file);
      for (const n of names) expect(src, `${file} ${n}`).toContain(n);
    };
    has("components/top-nav.tsx", 'data-track="nav.logo"', 'data-track="nav.theme"', 'data-track="nav.resume"', "data-track={navName(", 'data-track="nav.mobile_menu"');
    has("components/home/home-hero.tsx", 'track="cta.hero:email"', 'track="cta.hero:resume"', 'data-track="cta.hero:building"');
    has("components/home/social-dock.tsx", "track={`dock:");
    has("components/site/promo-slot.tsx", "data-track={`promo.");
    has("components/site/launch-film.tsx", "data-track={filmName(name)}", "data-track={`${filmName(name)}.sound`}");
    has("components/site/radio-player.tsx", "data-track={track}");
    has("components/site/audio-player.tsx", 'data-track="voice.language"', "track={`voice:");
    has("components/showcase/showcase-media.tsx", 'track="lens"', 'track="marquee.screens"');
    has("components/showcase/showcase-tech.tsx", 'track="marquee.tech"');
    has("components/assistant/winny-assistant.tsx", 'data-track="winny"', 'data-track="winny.send"', 'data-track="winny.close"');
    has("components/resume-buttons.tsx", 'data-track="resume.pdf"', 'data-track="resume.docx"');
    has("components/site/tracked-link.tsx", "data-track={name}");
    has("components/site/tracked-nav-link.tsx", "data-track={navName(href, source)}");
    has("components/footer.tsx", 'data-track="footer.privacy"');
    has("components/consent-bar.tsx", 'data-track="consent.allow"', 'data-track="consent.decline"');
    has("components/privacy-choices-button.tsx", 'data-track="consent.reopen"');
  });
});

describe("data-section", () => {
  it("every literal data-section is a section id", () => {
    expect(literals("data-section").filter(([, v]) => !SECTION_ID.test(v))).toEqual([]);
  });

  it("every content section id is a valid section id (they are rendered as data-section)", () => {
    const ids = sources()
      .filter((f) => f.startsWith("content/"))
      .concat(readdirSync(join(ROOT, "content/projects")).map((f) => `content/projects/${f}`), ["content/experience.ts"]);
    const bad = ids.flatMap((f) => [...read(f).matchAll(/\bid: "([^"]+)"/g)].map((m) => m[1])).filter((id) => !SECTION_ID.test(id));
    expect(bad.filter((id) => !id.startsWith("home-"))).toEqual([]);
  });

  it("the pages mark their sections (hero, numbers, flow, gallery, tech, links and the rest)", () => {
    const has = (file: string, ...ids: string[]) => {
      const src = read(file);
      for (const id of ids) expect(src, `${file} ${id}`).toContain(`data-section="${id}"`);
    };
    has("components/home/home-hero.tsx", "hero");
    has("app/page.tsx", "film", "promo-top", "promo-bottom");
    has("components/home/home-sections.tsx", "building", "numbers", "flagships", "work", "more-projects", "writing", "skills");
    has("components/showcase/showcase-hero.tsx", "hero");
    has("components/showcase/showcase-body.tsx", "summary", "numbers", "gallery", "links", "article", "embed");
    has("components/showcase/showcase-sections.tsx", "flow");
    has("components/showcase/showcase-tech.tsx", "tech");
    has("app/about/page.tsx", "hero", "bio");
    has("app/contact/page.tsx", "hero", "resume", "socials");
    has("app/projects/page.tsx", "hero", "building", "flagships", "more-projects");
    has("app/portfolio/page.tsx", "hero", "roles");
    has("app/portfolio/[slug]/page.tsx", "hero", "highlights", "links", "toc", "neighbours");
    has("app/blog/page.tsx", "hero", "posts", "lead");
    has("app/blog/[slug]/page.tsx", "hero", "article");
    has("components/site/page-header.tsx", "header");
    has("components/footer.tsx", "footer");
    expect(read("components/showcase/showcase-sections.tsx")).toContain("data-section={section.id}");
    expect(read("components/site/prose-sections.tsx")).toContain("data-section={section.id}");
    expect(read("app/privacy/page.tsx")).toContain("data-section={s.id}");
  });

  it("fixed overlays never accrue dwell", () => {
    for (const f of ["components/top-nav.tsx", "components/consent-bar.tsx", "components/assistant/winny-assistant.tsx"])
      expect(read(f), f).toMatch(/data-section="[a-z-]+"\s+data-dwell="off"/);
  });
});

describe("consent bar", () => {
  const bar = read("components/consent-bar.tsx");

  it("is fixed to the bottom and overlays (CLS 0), with visible focus and no entrance motion", () => {
    expect(bar).toMatch(/className="wa-consent fixed inset-x-0 bottom-0 /);
    expect(bar.match(/focus-visible:outline-2/g)?.length).toBeGreaterThanOrEqual(3);
    const classes = [...bar.matchAll(/className="([^"]*)"/g)].map((m) => m[1]).join(" ");
    expect(classes).not.toMatch(/animate-|transition|motion/);
    expect(bar).toMatch(/role="region"/);
    expect(bar).toMatch(/e\.key === "Escape"/);
  });

  it("says what the ticket says and links /privacy; the footer reopens it", () => {
    const site = read("content/site.ts");
    expect(site).toContain('message: "This site counts visits. Allow analytics?"');
    expect(site).toContain('allow: "Allow"');
    expect(site).toContain('decline: "No thanks"');
    expect(bar).toContain('href="/privacy"');
    expect(read("components/footer.tsx")).toContain("<PrivacyChoicesButton");
    expect(read("components/analytics-provider.tsx")).toContain("<ConsentBar />");
  });

  it("/privacy is in the sitemap and the footer", () => {
    expect(read("app/sitemap.ts")).toContain('"/privacy"');
    expect(read("components/footer.tsx")).toContain('href="/privacy"');
  });
});

describe("first load", () => {
  const staticImports = (src: string) => [...src.matchAll(/^import\s+(?!type\b)[^;]*?from\s+['"]([^'"]+)['"]/gm)].map((m) => m[1]);

  it("the engagement chunk and web-vitals are reached only by import(), after idle", () => {
    const offenders = sources().filter((f) => {
      const imports = staticImports(read(f));
      return f !== "lib/analytics/first-party/engagement.ts" && imports.some((i) => /first-party\/engagement$|^\.\/engagement$|^web-vitals/.test(i));
    });
    expect(offenders).toEqual([]);
    const client = read("lib/analytics/first-party/client.ts");
    expect(client).toMatch(/afterIdle\(\(\) => void import\("\.\/engagement"\)/);
    expect(read("lib/analytics/first-party/engagement.ts")).toMatch(/import\("web-vitals\/attribution"\)/);
  });

  it("the first load carries only the shim; the client and the bar are a chunk fetched after hydration", () => {
    expect(staticImports(read("lib/analytics/first-party/index.ts"))).toEqual([]);
    // MM172: plus the dependency-free admin-preview flag (lib/heatmap/preview.ts).
    expect(staticImports(read("lib/analytics/first-party/client.ts"))).toEqual(["./shared", "@/lib/heatmap/preview"]);
    expect(staticImports(read("lib/heatmap/preview.ts"))).toEqual([]);
    expect(staticImports(read("lib/analytics/first-party/shared.ts"))).toEqual([]);
    const lazy = new Set(["lib/analytics/first-party/engagement.ts", "components/consent-bar.tsx"]);
    const offenders = sources().filter(
      (f) => !lazy.has(f) && staticImports(read(f)).some((i) => /first-party\/client$|^\.\/client$|consent-bar$/.test(i))
    );
    expect(offenders).toEqual([]);
    expect(read("lib/analytics/first-party/index.ts")).toMatch(/import\("\.\/client"\)/);
    expect(read("components/analytics-provider.tsx")).toMatch(/dynamic\(\(\) => import\("@\/components\/consent-bar"\)/);
  });

  it("MM172: the heatmap helper's measuring code is reached only by import(), in the admin preview", () => {
    const offenders = sources().filter((f) => staticImports(read(f)).some((i) => /heatmap\/helper$/.test(i)));
    expect(offenders).toEqual([]);
    const island = read("components/heatmap-helper.tsx");
    expect(island).toMatch(/if \(!isHeatmapPreview\(\)\) return;/);
    expect(island).toMatch(/import\("@\/lib\/heatmap\/helper"\)/);
    expect(read("components/analytics-provider.tsx")).toMatch(/if \(isHeatmapPreview\(\)\) return null;/);
  });

  it("PostHog loads only with consent (granted, or off outside winapps.io)", () => {
    const provider = read("components/analytics-provider.tsx");
    expect(provider).toMatch(/const allowed = consent === "granted" \|\| consent === "off";/);
    expect(provider).toMatch(/if \(!key \|\| !allowed\) return;/);
    expect(provider).toMatch(/opt_out_capturing/);
  });
});
