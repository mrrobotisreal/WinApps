import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { R2 } from "@/content/cdn";
import { blog, internalPosts } from "@/content/blog";
import { experience } from "@/content/experience";
import { profile } from "@/content/profile";
import { projects } from "@/content/projects";
import { promos } from "@/content/promos";
import { BlogPost, Experience, Project } from "@/content/schema";
import { parseArticle } from "@/lib/article";
import { site } from "@/content/site";

/** Every string value reachable from `value`, with its JSON path. */
function strings(value: unknown, path = "$"): Array<[string, string]> {
  if (typeof value === "string") return [[path, value]];
  if (Array.isArray(value)) return value.flatMap((v, i) => strings(v, `${path}[${i}]`));
  if (value && typeof value === "object") {
    return Object.entries(value).flatMap(([k, v]) => strings(v, `${path}.${k}`));
  }
  return [];
}

/** Every object with a `kind` of image/video, i.e. every Media value. */
function media(value: unknown): Array<{ src: string; poster?: string; alt: string }> {
  if (Array.isArray(value)) return value.flatMap(media);
  if (value && typeof value === "object") {
    const v = value as Record<string, unknown>;
    const self = v.kind === "image" || v.kind === "video" ? [v as never] : [];
    return [...self, ...Object.values(v).flatMap(media)];
  }
  return [];
}

const modules: Record<string, unknown> = { site, profile, experience, projects, blog, promos };
const everything = Object.values(modules);
const peopleInc = experience.find((e) => e.slug === "people-inc");

describe("content modules", () => {
  it("re-parse cleanly through their schemas", () => {
    for (const e of experience) expect(() => Experience.parse(e), e.slug).not.toThrow();
    for (const p of projects) expect(() => Project.parse(p), p.slug).not.toThrow();
  });

  it("contain no unresolved [VERIFY markers", () => {
    expect(strings(everything).filter(([, s]) => s.includes("[VERIFY"))).toEqual([]);
  });

  it("never mention dropped projects", () => {
    const banned = /RSS Today|Carvana|FlashMock/i;
    expect(strings(everything).filter(([, s]) => banned.test(s))).toEqual([]);
  });

  it("serve every media file over https or from /public", () => {
    const bad = media(everything).flatMap((m) =>
      [m.src, m.poster]
        .filter((src): src is string => src !== undefined)
        .filter((src) => !src.startsWith("https://") && !src.startsWith("/"))
    );
    expect(bad).toEqual([]);
  });

  it("give every media item real alt text", () => {
    const bad = media(everything).filter((m) => !m.alt.trim() || /screenshot of/i.test(m.alt));
    expect(bad).toEqual([]);
  });

  it("never use a Media Manipulator asset from R2 (old brand), except the launch film in its new-brand folder", () => {
    const mm = projects.find((p) => p.slug === "media-manipulator");
    const r2 = media(mm).filter((m) => m.src.includes(".r2.dev") && !m.src.endsWith("/media-manipulator/MM_Launch_150.mp4"));
    expect(r2).toEqual([]);
  });
});

describe("projects", () => {
  it("have unique slugs", () => {
    const slugs = projects.map((p) => p.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("use the hero tier exactly once and flagship exactly three times", () => {
    // Media Manipulator leads the site (Mitch, 2026-10-26); Сумрак stays on the home page as a flagship;
    // MM Admin joins the flagships (Mitch, 2026-12-03).
    expect(projects.filter((p) => p.tier === "hero").map((p) => p.slug)).toEqual(["media-manipulator"]);
    expect(projects.filter((p) => p.tier === "flagship").map((p) => p.slug)).toEqual([
      "sumrak",
      "mm-admin",
      "creatv",
    ]);
  });

  it("are sorted by a unique order", () => {
    const orders = projects.map((p) => p.order);
    expect(new Set(orders).size).toBe(orders.length);
    expect([...orders].sort((a, b) => a - b)).toEqual(orders);
  });

  it("leave archive-tier sections empty", () => {
    for (const p of projects.filter((p) => p.tier === "archive")) expect(p.sections, p.slug).toEqual([]);
  });

  it("never mention Double Raven (the MM partner portal is private)", () => {
    expect(strings(projects).filter(([, s]) => /double raven/i.test(s))).toEqual([]);
  });
});

describe("sumrak case study", () => {
  const sumrak = projects.find((p) => p.slug === "sumrak")!;

  it("has the approved sections in order", () => {
    expect(sumrak.sections.map((s) => s.id)).toEqual([
      "overview",
      "content",
      "voices",
      "reader",
      "review",
      "speech",
      "scenarios",
      "exam",
      "sync",
      "progress",
      "process",
    ]);
  });

  it("gives every video a local poster and never links a repo or store", () => {
    const videos = media(sumrak).filter((m) => (m as { kind?: string }).kind === "video");
    expect(videos.length).toBeGreaterThanOrEqual(3);
    for (const v of videos) expect(v.poster, v.src).toMatch(/^\/sumrak\/.+-poster\.jpg$/);
    expect(sumrak.links).toEqual([]);
    const sectionLinks = sumrak.sections.flatMap((s) => s.links ?? []);
    expect(sectionLinks.map((l) => new URL(l.href).hostname)).toEqual(["elevenlabs.io", "elevenlabs.io"]);
    expect(strings(sumrak).filter(([, s]) => /github\.com|play\.google|apps\.apple/.test(s))).toEqual([]);
  });

  it("ships both voice demos in eight languages, English first, with WebM-Opus + AAC", () => {
    const voices = sumrak.sections.find((s) => s.id === "voices")!;
    expect(voices.audioLanguages?.map((l) => l.code)).toEqual(["en", "ru", "he", "uk", "de", "fr", "ja", "es"]);
    expect(voices.audio?.map((a) => a.title)).toEqual(["Mr. Wintrow: The Last Exit", "Obsidian: The Tower at Vaelmoor"]);
    for (const clip of voices.audio ?? []) {
      expect(clip.versions.map((v) => v.lang)).toEqual(["en", "ru", "he", "uk", "de", "fr", "ja", "es"]);
      for (const v of clip.versions) {
        expect(v.sources.map((s) => s.src.split(".").pop())).toEqual(["webm", "m4a"]);
        expect(v.sources[0].src).toMatch(new RegExp(`^/sumrak/voices/.+-${v.lang}\\.webm$`));
      }
    }
  });

  it("says a Google Play release is coming (App Store later), never that it will stay out of stores", () => {
    expect(sumrak.summary.join(" ")).toContain("It is coming to Google Play next, and to the App Store after that.");
    expect(strings(sumrak).filter(([, s]) => /never be in (a|an app) store/i.test(s))).toEqual([]);
  });

  it("agrees with the published article's numbers (X, 2026-11-22) and the content manifest", () => {
    expect(sumrak.numbers).toEqual([
      { label: "Content packs", value: "154" },
      { label: "Annotated sentences", value: "65,171" },
      { label: "Hotel lessons", value: "171" },
      { label: "Full mock exams", value: "10" },
      { label: "On-device voices", value: "4" },
      { label: "Architecture decision records", value: "26" },
      { label: "TypeScript, excluding tests", value: "~119k lines" },
      { label: "Built in", value: "3 months" },
    ]);
    const all = strings(sumrak).map(([, s]) => s).join("\n");
    expect(all).toContain("Three months, 484 commits to the app and 956 to the content, 26 architecture decision records");
    expect(all).toContain("2,906 automated tests");
    expect(all).toContain("171 lessons and 6,595 exercises");
    expect(all).toContain("154 packs (1.8 GB) across A1–C1: 91 story packs, 30 Hotel floors, 18 exam packs, 10 speaking-scenario packs");
    expect(all).toContain("twenty-six architecture decisions");
    expect(all).not.toMatch(/two months|2 months|twenty-five|\b(122|463)\b|26,867|190k/i);
  });

  it("mentions the iOS port exactly once outside the summary", () => {
    const hits = strings(sumrak.sections).filter(([, s]) => /iOS port/.test(s));
    expect(hits).toHaveLength(1);
  });
});

describe("media manipulator case study", () => {
  const mm = projects.find((p) => p.slug === "media-manipulator")!;

  it("has the approved sections in order", () => {
    expect(mm.sections.map((s) => s.id)).toEqual(["overview", "darkroom", "motion", "aperture", "viewers", "metadata", "tools", "ai", "voices", "medi", "backend", "admin-app", "accounts", "android", "frontend"]);
  });

  it("never mentions the private partner portal or the old Pro name", () => {
    // The product was once called "Media Manipulator Pro" (W05). Since MM40, Pro is a plan
    // name, so only the old product name is banned.
    expect(strings(mm).filter(([, s]) => /double raven|doubleraven|\/dr\b|Media Manipulator Pro\b|Manipulator Pro\b/i.test(s))).toEqual([]);
  });

  it("lists the Pro plan with its prices in the accounts section (MM40)", () => {
    const accounts = mm.sections.find((s) => s.id === "accounts")!;
    const text = accounts.paragraphs.join(" ");
    expect(text).toMatch(/Pro sits above Premium at 15 USD or 15 EUR a month, or 150 USD or 150 EUR a year/);
    expect(text).toMatch(/700 everyday jobs and 200 AI jobs/);
  });

  it("states the separate AI allowance (MM90): AI jobs never count against the everyday allowance", () => {
    const ai = mm.sections.find((s) => s.id === "ai")!;
    const text = ai.paragraphs.join(" ");
    expect(text).toMatch(/its own daily AI allowance, kept apart from the everyday one/);
    expect(text).toMatch(/Premium's 300 everyday and 100 AI jobs are 400 jobs a day/);
    expect(JSON.stringify(mm)).not.toMatch(/120 AI jobs|of them AI/);
  });

  it("states USD or EUR pricing, chosen by the visitor (MM69)", () => {
    const accounts = mm.sections.find((s) => s.id === "accounts")!;
    const text = accounts.paragraphs.join(" ");
    expect(text).toMatch(/Premium is 8 USD or 8 EUR a month, or 80 USD or 80 EUR a year/);
    expect(text).toMatch(/Visitors choose the currency/);
    expect(text).toMatch(/a subscription keeps the currency it was bought in/);
    expect(text).toMatch(/no tax is added on top/);
  });

  it("has a Motion section and code-counted Motion numbers (MM48)", () => {
    const motion = mm.sections.find((s) => s.id === "motion")!;
    expect(motion.heading).toMatch(/^Motion/);
    expect(motion.paragraphs.join(" ")).toMatch(/GSAP/);
    expect(mm.numbers).toContainEqual({ label: "Motion export formats", value: "11" });
    expect(mm.numbers).toContainEqual({ label: "Motion animators", value: "6" });
    // MM86: "Available in 18 languages, N reviewed". 18 = rows of media-manipulator-ui
    // i18n/locales.ts (all `translated: true`); N = rows with `reviewed: true` (en, uk, ru, de).
    expect(mm.numbers).toContainEqual({ label: "Languages", value: "18" });
    expect(mm.numbers).toContainEqual({ label: "Reviewed languages", value: "4" });
    expect(JSON.stringify(mm)).toContain("available in 18 languages, 4 reviewed");
    // MM93: every tool page body is translated in all 18 languages, not only the four reviewed ones.
    expect(JSON.stringify(mm)).toContain("every tool page is translated in full in all 18");
    expect(JSON.stringify(mm)).not.toContain("in those four the most-used tool pages");
    expect(mm.numbers.find((n) => n.label === "Locales")).toBeUndefined();
    for (const t of ["Zod", "WebCodecs", "mediabunny", "anime.js"]) expect(mm.tech).toContain(t);
  });

  it("describes reviews and private tool feedback without claiming any reviews exist (MM154)", () => {
    const text = mm.sections.find((s) => s.id === "accounts")!.paragraphs.join(" ");
    expect(text).toMatch(/at most three times per account, ever/);
    expect(text).toMatch(/approved by hand/);
    expect(text).toMatch(/renders nothing until eight approved reviews are featured/);
    expect(text).toMatch(/private thumbs up or down/);
    // No rating figure or review count until real reviews exist.
    expect(JSON.stringify(mm)).not.toMatch(/\d(\.\d)?\s?(★|stars? average|out of 5)|\d+ reviews\b/);
  });

  it("says the Android app has Aperture, ported to Skia (MA52)", () => {
    const android = mm.sections.find((s) => s.id === "android")!;
    expect(android.paragraphs.join(" ")).toMatch(/Aperture photo editor runs on the phone with the same document and shaders ported to Skia/);
  });

  it("has an Aperture section and code-counted Aperture numbers (MM100)", () => {
    const aperture = mm.sections.find((s) => s.id === "aperture")!;
    expect(aperture.heading).toMatch(/^Aperture/);
    expect(aperture.paragraphs.join(" ")).toMatch(/three renderers/i);
    expect(aperture.paragraphs.join(" ")).toMatch(/LaMa/);
    expect(mm.numbers).toContainEqual({ label: "Aperture adjustment types", value: "27" });
    expect(mm.numbers).toContainEqual({ label: "Aperture mask kinds", value: "6" });
    // MM222: 150 + 18 shape goldens (photo_render.py --selftest prints "168 goldens").
    expect(mm.numbers).toContainEqual({ label: "Aperture golden renders", value: "168" });
    for (const t of ["NumPy", "OpenCV", "LaMa", "WebGL2"]) expect(mm.tech).toContain(t);
    expect(mm.seo.description.length).toBeLessThanOrEqual(160);
  });

  it("names the upscaler's result limit and says 8x is switched off (MM195)", () => {
    const text = JSON.stringify(mm);
    expect(text).toMatch(/caps every result at about 67 megapixels/);
    expect(text).toMatch(/refuses before the GPU runs, spending no AI job/);
    expect(text).toMatch(/8x mode for small pictures, two GPU passes in one job, is built but stays switched off/);
  });

  it("names Aperture's shape layers and Medi's twelve photo operations (MM222)", () => {
    const text = JSON.stringify(mm);
    expect(text).toMatch(/text and shape layers/);
    expect(text).toMatch(/Shape layers share the mode and the pipeline/);
    expect(text).toMatch(/closed set of twelve operations/);
  });

  it("names the Pro Motion row (MM49) and no longer says video waits for Pro", () => {
    const text = JSON.stringify(mm);
    expect(mm.numbers).toContainEqual({ label: "Pro Motion exports a day", value: "150" });
    expect(text).toMatch(/2 without an account, 5 free, 30 Premium, 150 Pro/);
    expect(text).toMatch(/MP4, WebM and PNG sequence on Pro \(up to 4K, 60 fps, 60 seconds\)/);
    expect(text).not.toMatch(/wait (for|on) the Pro plan/);
  });

  it("has a Voices section: self-hosted models, consent and watermark, honest numbers (MM78)", () => {
    const voices = mm.sections.find((s) => s.id === "voices")!;
    const text = [voices.heading, ...voices.paragraphs, ...(voices.bullets ?? [])].join(" ");
    expect(text).toMatch(/Chatterbox Multilingual \(MIT\)/);
    expect(text).toMatch(/Qwen3-TTS \(Apache 2\.0\)/);
    expect(text).toMatch(/explicit confirmation/);
    expect(text).toMatch(/PerTh watermark; shifted audio .* not marked/);
    expect(text).toMatch(/never used to train/);
    expect(text).not.toMatch(/indistinguishable|ElevenLabs/i);
    for (const t of ["Chatterbox", "Qwen3-TTS", "FastAPI", "rubberband"]) expect(mm.tech).toContain(t);
    expect(mm.numbers).toContainEqual({ label: "Tools", value: "95+" });
    expect(mm.numbers).toContainEqual({ label: "Voice languages", value: "23" });
  });

  it("links only the two public URLs", () => {
    expect(mm.links.map((l) => l.href)).toEqual([
      "https://www.media-manipulator.com",
      "https://www.media-manipulator.com/tools/content-studio",
    ]);
  });
});

describe("mm admin case study (AA47)", () => {
  const admin = projects.find((p) => p.slug === "mm-admin")!;
  const mm = projects.find((p) => p.slug === "media-manipulator")!;

  it("has the approved sections in order and plays Mitch's promo from the new-brand R2 folder", () => {
    expect(admin.sections.map((s) => s.id)).toEqual(["overview", "phone", "monitor", "events", "watchdog", "web-panel", "palantir", "analytics", "stack"]);
    expect(admin.media.film?.src).toBe(`${R2}/media-manipulator/MM_Admin_150.mp4`);
    expect(admin.media.film?.poster).toMatch(/^\/media-manipulator\/.+\.webp$/);
    expect(media(admin).filter((m) => m.src.includes(".r2.dev") && !m.src.endsWith("/media-manipulator/MM_Admin_150.mp4"))).toEqual([]);
  });

  it("states the code-counted numbers (monitor rules, channels) and says the same on the MM page", () => {
    const n = Object.fromEntries(admin.numbers.map((x) => [x.label, x.value]));
    expect(n["Monitor rules"]).toBe("70");
    expect(n["Alert channels"]).toBe("6");
    expect(mm.sections.find((s) => s.id === "admin-app")?.paragraphs.join(" ")).toContain("70 rules");
    expect(mm.sections.find((s) => s.id === "admin-app")?.links?.map((l) => l.href)).toEqual(["/projects/mm-admin"]);
  });

  it("never claims the watchdog Worker is deployed and leaks nothing private", () => {
    expect(admin.sections.find((s) => s.id === "watchdog")?.paragraphs.join(" ")).toMatch(/next to be deployed/);
    const text = strings(admin).map(([, s]) => s).join("\n");
    expect(text).not.toMatch(/\b\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}\b|tailscale|ssh |@gmail|mwintrow|threshold of/i);
  });
});

describe("creatv case study", () => {
  const creatv = projects.find((p) => p.slug === "creatv")!;

  it("has the six approved sections in order", () => {
    expect(creatv.sections.map((s) => s.id)).toEqual([
      "overview",
      "architecture",
      "studio",
      "mobile",
      "operations",
      "status",
    ]);
  });

  it("stays plain: no hype, no Rumble, no emoji", () => {
    const banned = /amazing|outshines|much better|Rumble|\p{Extended_Pictographic}/iu;
    expect(strings(creatv).filter(([, s]) => banned.test(s))).toEqual([]);
  });
});

describe("experience", () => {
  it("has unique slugs and the decided order", () => {
    expect(experience.map((e) => e.slug)).toEqual([
      "people-inc",
      "mirror",
      "double-raven-2025",
      "amazon-connect",
      "vmware",
      "double-raven-2020",
    ]);
  });

  it("dates and titles every role as Mitch corrected them (2026-11-25)", () => {
    const roles = experience.map((e) => [e.slug, e.title, e.employment, e.start, e.end]);
    expect(roles).toEqual([
      ["people-inc", "Senior Software Engineer", "full-time", "2025-08", null],
      ["mirror", "Lead Senior Frontend Engineer", "contract", "2025-05", "2025-08"],
      ["double-raven-2025", "Founding Engineer", "part-time", "2025-01", null],
      ["amazon-connect", "Front-End Engineer I (L4), Amazon Connect Customer Profiles", "full-time", "2022-08", "2024-11"],
      ["vmware", "Backend Engineer Apprentice", "apprenticeship", "2022-06", "2022-08"],
      ["double-raven-2020", "Full-stack Software Engineer", "full-time", "2020-06", "2022-01"],
    ]);
  });

  it("ends Mirror in 2025-08 and drops the founding-engineer claims", () => {
    const mirror = experience.find((e) => e.slug === "mirror")!;
    expect(mirror.end).toBe("2025-08");
    expect(strings(mirror).filter(([, s]) => /founding|owned (the )?product architecture|2026/i.test(s))).toEqual([]);
    for (const t of ["React Native", "Expo", "TanStack", "Stripe", "GetStream.io", "Amplitude", "Mixpanel", "AWS Lambda"]) expect(mirror.tech).toContain(t);
    expect(mirror.links.map((l) => l.href)).toEqual(["https://www.trymirror.ai"]);
  });

  it("makes Mitch Double Raven's sole, part-time engineer on his own servers, never a co-founder", () => {
    const dr = experience.find((e) => e.slug === "double-raven-2025")!;
    const text = strings(dr).map(([, s]) => s).join(" ");
    expect(text).toMatch(/sole engineer/i);
    expect(text).toMatch(/part-time/i);
    expect(text).toMatch(/my own hardware and servers/);
    expect(strings(everything).filter(([, s]) => /co-?founder/i.test(s))).toEqual([]);
  });

  it("keeps People Inc text free of dollar figures and percentages", () => {
    expect(strings(peopleInc).filter(([, s]) => /\$|%/.test(s))).toEqual([]);
  });

  it("never credits Mitch with the APS/TAM integration or the AI pull-request reviewer", () => {
    expect(strings(peopleInc).filter(([, s]) => /\bAPS\b|\bTAM\b|Amazon Publisher|(pull[- ]request|PR|code) review(er|s)? (agent|bot|tool)|AI (pull[- ]request|PR|code) review/i.test(s))).toEqual([]);
  });

  it("describes the People Inc work Mitch confirmed", () => {
    const text = strings(peopleInc).map(([, s]) => s).join(" ");
    for (const needle of ["Nimbus", "Liftoff Monetize", "significantly increased ad revenue", "ads configuration system", "without a pull request", "MyRecipes", "app-ads module", "internal package registry", "ads-lite", "AI Cost Explorer", "15–20 minutes", "debugging panel", "mute", "GIF", "Rozenite", "mobile-mcp", "Redis"])
      expect(text, needle).toContain(needle);
  });

  it("only names Mirror inside the Mirror entry (and its derived nav link)", () => {
    const outside = strings({
      ...modules,
      site: { ...site, nav: [] },
      experience: experience.filter((e) => e.slug !== "mirror"),
    });
    expect(outside.filter(([, s]) => /\bMirror\b/.test(s))).toEqual([]);
  });

  it("builds the Work menu from experience, one link per company", () => {
    const work = site.nav.find((n) => n.label === "Work")?.children?.map((c) => c.label);
    expect(work).toEqual(["People Inc", "Mirror", "Double Raven", "Amazon Connect", "VMware", "All"]);
  });
});

describe("profile and site", () => {
  it("keeps Alina’s mentions within Sicilia and the original Сумрак introduction", () => {
    const sicilia = projects.find((p) => p.slug === "sicilia")!;
    expect(sicilia.summary.join(" ")).toContain("Alina");
    const hits = strings({ ...modules, projects: projects.filter((p) => p !== sicilia) }).filter(([, s]) => s.includes("Alina"));
    expect(hits).toHaveLength(1);
    expect(hits[0][1]).toContain("Ukrainian");
    expect(projects.find((p) => p.slug === "sumrak")?.summary.join(" ")).toContain("Alina");
  });

  it("lists exactly Russian, Ukrainian and Hebrew", () => {
    expect(profile.languages.map((l) => l.name)).toEqual(["Russian", "Ukrainian", "Hebrew"]);
  });

  it("puts Russian at B1 and leaves Ukrainian and Hebrew as studying", () => {
    expect(profile.languages).toEqual([
      { name: "Russian", level: "B1, studying" },
      { name: "Ukrainian", level: "Studying" },
      { name: "Hebrew", level: "Studying" },
    ]);
  });

  it("lists only Hack Reactor under education and never implies a degree or CEH", () => {
    expect(profile.education.map((e) => e.school)).toEqual(["Hack Reactor"]);
    const banned = /Western Governors|\bWGU\b|B\.S\.|Bachelor|\bdegree\b|\bCEH\b|Certified Ethical Hacker/i;
    expect(strings(everything).filter(([, s]) => banned.test(s))).toEqual([]);
  });

  it("leads with Media Manipulator and Сумрак, with CreaTV on hold", () => {
    const creatv = projects.find((p) => p.slug === "creatv")!;
    expect(creatv.status).toBe("paused");
    expect(strings(creatv).map(([, s]) => s).join(" ")).toContain("on hold while I focus on Media Manipulator");
    expect(strings(creatv).filter(([, s]) => /creators are onboarding|is public/i.test(s))).toEqual([]);
    expect(profile.positioning).toMatch(/Media Manipulator[\s\S]*Сумрак/);
    expect(profile.positioning).not.toContain("CreaTV");
    for (const page of ["home", "about"]) expect(site.copy.pages[page].description, page).not.toContain("CreaTV");
  });

  it("links every nav child to a known route", () => {
    const known = new Set([
      "/projects",
      "/portfolio",
      ...projects.map((p) => `/projects/${p.slug}`),
      ...experience.map((e) => `/portfolio/${e.slug}`),
    ]);
    const children = site.nav.flatMap((n) => n.children ?? []);
    expect(children.filter((c) => !known.has(c.href))).toEqual([]);
  });

  it("uses the www canonical domain", () => {
    expect(site.baseUrl).toBe("https://www.winapps.io");
  });
});

describe("blog and promos", () => {
  it("lists blog posts newest first", () => {
    const dates = blog.map((b) => b.date);
    expect([...dates].sort().reverse()).toEqual(dates);
  });

  it("keeps the four Medium posts external and the Сумрак article internal and first", () => {
    expect(blog[0].kind).toBe("internal");
    expect(blog[0].href).toBe("/blog/introducing-sumrak");
    const external = blog.filter((b) => b.kind === "external");
    expect(external).toHaveLength(4);
    for (const b of external) expect(new URL(b.href).hostname).toMatch(/medium\.com|plainenglish\.io/);
    expect(internalPosts.map((p) => p.slug)).toEqual(["introducing-sumrak"]);
  });

  it("parses old entries without a kind as external, and rejects an internal post whose href is not /blog/<slug>", () => {
    const old = { title: "t", href: "https://medium.com/x", publisher: "Medium", date: "2025-01", summary: "s" };
    expect(BlogPost.parse(old).kind).toBe("external");
    const post = internalPosts[0];
    expect(() => BlogPost.parse({ ...post, href: "/blog/other" })).toThrow();
    expect(() => BlogPost.parse({ ...post, date: "2026-10" })).toThrow();
  });

  it("has a Markdown file for every internal post, and every media insert in it maps to a file in /public", () => {
    for (const post of internalPosts) {
      const file = join(process.cwd(), "content", "blog", `${post.slug}.md`);
      expect(existsSync(file), file).toBe(true);
      const ids = parseArticle(readFileSync(file, "utf8")).segments.flatMap((s) => (s.kind === "media" ? [s.id] : []));
      expect(ids.length).toBeGreaterThan(0);
      expect(ids.filter((id) => !post.media[id])).toEqual([]);
      expect(Object.keys(post.media).filter((id) => !ids.includes(id))).toEqual([]);
      const local = media(post).flatMap((m) => [m.src, m.poster]).filter((s): s is string => !!s && s.startsWith("/"));
      for (const src of local) expect(existsSync(join(process.cwd(), "public", src)), src).toBe(true);
    }
  });

  it("has exactly the two promo slots", () => {
    expect(promos.map((p) => p.id).sort()).toEqual(["home-bottom", "home-top"]);
  });
});

describe("promo slots (2026-11-30: the Media Manipulator leaderboard)", () => {
  it("both run the MM creative, a local file, linking to MM's /sign-up", async () => {
    const { promoHref } = await import("@/content/promos");
    for (const slot of promos) {
      expect(slot.product).toBe("media-manipulator");
      expect(slot.creative.src).toBe("/media-manipulator/promo-leaderboard.webp");
      expect(existsSync(join(process.cwd(), "public", slot.creative.src))).toBe(true);
    }
    const top = promos.find((p) => p.id === "home-top")!;
    expect(promoHref(top, "home")).toBe(
      "https://www.media-manipulator.com/sign-up?utm_source=winapps&utm_medium=home_top&utm_campaign=portfolio-promo"
    );
    expect(promoHref(promos.find((p) => p.id === "home-bottom")!, "home")).toContain("utm_medium=home_bottom");
  });
});
