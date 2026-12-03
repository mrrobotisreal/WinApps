import { describe, expect, it } from "vitest";
import { experience } from "@/content/experience";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { internalPosts } from "@/content/blog";
import { projects } from "@/content/projects";
import {
  blogPostToMarkdown,
  experienceToMarkdown,
  fullSiteMarkdown,
  profileToMarkdown,
  projectToMarkdown,
  siteIndexMarkdown,
} from "@/lib/markdown-export";

const sumrak = projects.find((p) => p.slug === "sumrak")!;
const people = experience.find((e) => e.slug === "people-inc")!;
const full = fullSiteMarkdown();

describe("markdown export", () => {
  it("renders a project with headings, numbers and media", () => {
    const md = projectToMarkdown(sumrak);
    expect(md.startsWith("# Сумрак (Sumrak)\n")).toBe(true);
    expect(md).toContain("## What it is");
    expect(md).toContain("| Content packs | 154 |");
    expect(md).toMatch(/- image: .+ — https:\/\//);
  });

  it("renders a role with highlights and sections", () => {
    const md = experienceToMarkdown(people);
    expect(md).toContain("# Senior Software Engineer, People Inc.");
    expect(md).toContain("## Highlights");
    expect(md).toContain("## The ad stack");
  });

  it("keeps the llms.txt index small and linked", () => {
    const idx = siteIndexMarkdown();
    expect(idx.startsWith("# Mitch Wintrow")).toBe(true);
    // 6.5 KB since AA47 added the MM Admin page (one index line, ~160 bytes); was 6 KB.
    expect(new TextEncoder().encode(idx).length).toBeLessThanOrEqual(6.5 * 1024);
    for (const p of projects.filter((p) => p.tier !== "archive")) expect(idx).toContain(`/projects/${p.slug}.md`);
    for (const e of experience) expect(idx).toContain(`/portfolio/${e.slug}.md`);
  });

  it("includes every section in full", () => {
    for (const s of sumrak.sections) for (const p of s.paragraphs) expect(full).toContain(p);
    for (const h of people.highlights) expect(full).toContain(h);
    expect(full).toContain(profileToMarkdown());
  });

  it("obeys the content rules", () => {
    expect(full).not.toContain("[VERIFY");
    expect(full).not.toMatch(/doubleraven|dr\.media-manipulator|api\.doubleraven/i);
    expect(experienceToMarkdown(people)).not.toMatch(/\$\s?\d/);
    expect(full).not.toMatch(/RSS Today|Carvana|FlashMock/);
  });

  it("exports the Сумрак article verbatim, with its media and the formula as text", () => {
    const post = internalPosts.find((p) => p.slug === "introducing-sumrak")!;
    const md = blogPostToMarkdown(post);
    expect(md.startsWith("# The language app I wanted didn’t exist. So I built it & now I'm hooked. Introducing: Сумрак (Sumrak)\n")).toBe(true);
    expect(md).toContain("- Originally published on X: https://x.com/mitchwintrow/status/2124397245722435708");
    expect(md).toContain("readiness = (correct + 15) / (answered + 30)");
    expect(md).toContain("| A1 | Я вижу только её глаза и её тёмные волосы. | I see only her eyes and her dark hair. |");
    expect(md).toContain('"id": "ssa1p2-s12"');
    expect(md).not.toContain("[[");
    expect(md).toMatch(/- video: .+ — https:\/\/www\.winapps\.io\/sumrak\/article\/m08-bank\.mp4/);
    // Every prose line of the published text survives (only italic markers in two blockquotes differ).
    const source = readFileSync(join(process.cwd(), "content", "blog", "introducing-sumrak.md"), "utf8");
    const words = (s: string) => s.replace(/[*_>]/g, "").replace(/\s+/g, " ").trim();
    for (const line of source.split("\n").filter((l) => /^[A-ZА-Я]/.test(l))) expect(words(md)).toContain(words(line));
    expect(full).toContain(md);
    expect(siteIndexMarkdown()).toContain("/blog/introducing-sumrak.md");
  });
});
