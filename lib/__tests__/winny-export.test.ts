import { describe, expect, it } from "vitest";
import { experience } from "@/content/experience";
import { projects } from "@/content/projects";
import { buildWinnyDocs, factsMarkdown, PRESERVED_ROUTES } from "@/lib/winny-export";

const fakePrevious = (file: string) =>
  file.startsWith("redirects/") || file.startsWith("download/") || file.startsWith("products/") || /privacy|support|documentation/.test(file)
    ? `# Old ${file}\n\n- Route: \`x\`\n- Category: \`legacy\`\n\n## Winny Notes\n- old note\n\n## Search Keywords\n\`a\`, \`b\`\n\n## Important Links\n- https://winapps.io/\n\n## Page Content Snapshot\n\nOld snapshot text.\n`
    : undefined;

const docs = buildWinnyDocs(fakePrevious);
const files = Object.keys(docs);
const all = Object.values(docs).join("\n");

describe("winny export", () => {
  it("writes a doc for every live content route and none for dead ones", () => {
    for (const p of projects.filter((p) => p.tier !== "archive")) expect(files).toContain(`projects/${p.slug}/page.md`);
    for (const e of experience) expect(files).toContain(`portfolio/${e.slug}/page.md`);
    for (const f of ["page.md", "about/page.md", "contact/page.md", "blog/page.md", "blog/introducing-sumrak/page.md", "portfolio/page.md", "projects/page.md", "facts.md", "sitemap.md", "sitemap.txt"])
      expect(files).toContain(f);
    for (const dead of ["rss-today", "media-manipulator-pro", "flashmock", "aspire-to-expand", "about/mitchell-wintrow", "portfolio/double-raven/page.md"])
      expect(files.filter((f) => f.includes(dead))).toEqual([]);
    expect(files).not.toContain("products/journey-app/page.md");
  });

  it("keeps preserved routes with their old snapshot and the www canonical", () => {
    expect(files.filter((f) => f.startsWith("redirects/")).length).toBe(11);
    const paris = docs["redirects/photos/albums/paris/page.md"];
    expect(paris).toContain("Old snapshot text.");
    expect(paris).toContain("https://www.winapps.io/redirects/photos/albums/paris");
    expect(PRESERVED_ROUTES).toHaveLength(22);
  });

  it("is idempotent: exporting over its own output changes nothing", () => {
    const again = buildWinnyDocs((file) => docs[file]);
    expect(again).toEqual(docs);
  });

  it("uses the header shape the Go loader reads", () => {
    const sumrak = docs["projects/sumrak/page.md"];
    expect(sumrak).toMatch(/^# Сумрак \(Sumrak\)\n\n- Route: `\/projects\/sumrak`\n- Canonical URL: `https:\/\/www\.winapps\.io\/projects\/sumrak`\n- Category: `projects`/);
    for (const h of ["## Winny Notes", "## Search Keywords", "## Important Links", "## Page Content Snapshot"]) expect(sumrak).toContain(h);
    expect(sumrak).toContain("`Darkroom`".replace("Darkroom", "Sumrak"));
  });

  it("tells Winny a Google Play release of Сумрак is coming, with no date", () => {
    const sumrak = docs["projects/sumrak/page.md"];
    expect(sumrak).toContain("A Google Play release is coming, with the App Store after that; there is no release date.");
    expect(all).not.toMatch(/never be in (a|an app) store/i);
  });

  it("says Mirror ended in Aug 2025 and never calls it current", () => {
    expect(factsMarkdown()).toContain("ended in Aug 2025");
    expect(docs["portfolio/mirror/page.md"]).toContain("This role has ended (Aug 2025)");
    expect(docs["portfolio/mirror/page.md"]).toContain("# Lead Senior Frontend Engineer, Mirror Inc.");
    expect(all).not.toMatch(/May 2026|2026-05|Lead Senior Software Engineer|founding engineer on an AI/i);
    expect(all).not.toMatch(/Mirror[^.\n]*\bcurrent(ly)? (role|job|employer)/i);
  });

  it("gives an in-repo post an outline, not its full text (the Go scope gate indexes every word)", () => {
    const post = docs["blog/introducing-sumrak/page.md"];
    expect(post).toContain("- Page (full text): https://www.winapps.io/blog/introducing-sumrak");
    expect(post).toContain("- Check in at Отель «Сумрак»");
    expect(post).toContain("- Three months of building");
    expect(post).not.toMatch(/favorite|weather|pizza/i);
    expect(post.length).toBeLessThan(5000);
  });

  it("carries the corrected résumé facts (2026-11-25)", () => {
    const facts = factsMarkdown();
    expect(facts).toContain("Past role (ended Aug 2022): Backend Engineer Apprentice at VMware");
    expect(facts).toContain("Front-End Engineer I (L4), Amazon Connect Customer Profiles at Amazon Web Services");
    expect(facts).toContain("Current role: Founding Engineer at Double Raven Solutions LLC");
    expect(facts).toContain("Russian (B1, studying), Ukrainian (studying), Hebrew (studying)");
    expect(facts).toContain("Mitch does not hold a college degree");
    expect(facts).toContain("CreaTV (paused)");
    expect(docs["portfolio/double-raven-2025/page.md"]).toContain("(Part-time)");
    expect(docs["portfolio/vmware/page.md"]).toContain("(Apprenticeship)");
    expect(docs["projects/creatv/page.md"]).toContain("CreaTV is on hold (paused)");
    expect(all).not.toMatch(/Western Governors|\bWGU\b|B\.S\.|\bCEH\b|Software Development Engineer|creators onboarding/i);
    // The only "co-founder" is the facts rule telling Winny never to use it.
    expect(all.match(/co-?founder/gi)).toEqual(["co-founder"]);
    expect(docs["portfolio/people-inc/page.md"]).not.toMatch(/\$|%/);
  });

  it("obeys the content rules", () => {
    expect(all).not.toContain("[VERIFY");
    expect(all).not.toMatch(/\$\s?\d/);
    expect(all).not.toMatch(/FlashMock|RSS Today|Carvana/);
    expect(all).not.toMatch(/doubleraven|dr\.media-manipulator/i);
  });
});
