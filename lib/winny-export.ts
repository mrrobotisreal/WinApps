/**
 * Builds Winny's knowledge-base files from content/. Pure: returns
 * { "<relative path>": "<file body>" }; scripts/export-winny.ts writes them.
 * Doc shape matches winapps-api/internal/content/loader.go: "# Title", then
 * Route / Canonical URL / Category bullets and the Winny sections.
 */
import { blog, internalPosts } from "@/content/blog";
import { experience } from "@/content/experience";
import { profile } from "@/content/profile";
import { projects } from "@/content/projects";
import type { Experience, InternalBlogPost, Project } from "@/content/schema";
import { site } from "@/content/site";
import { loadArticle } from "./article-source";
import { experienceToMarkdown, profileToMarkdown, projectToMarkdown } from "./markdown-export";
import { formatDateRange, formatLongDate, formatYearMonth } from "./prose";

const present = site.copy.labels.present;
const abs = (route: string) => (route === "/" ? site.baseUrl : `${site.baseUrl}${route}`);

/** Extra search terms per slug, beyond names, slugs and tech. */
const ALIASES: Record<string, string[]> = {
  sicilia: ["Sicily", "Sicilia", "Mitch", "Alina", "open-world game", "Nazaré", "Nazare", "Portugal", "Balestrate", "Palermo", "Etna", "The Long Way Home", "gameplay trailer"],
  "sumrak-hotel": ["The Fourteenth Bell", "Kalinobrod", "Sumrak Hotel", "Сумрак Hotel", "Отель Сумрак", "horror FPS", "browser game", "cryptids", "Russian practice", "gameplay trailer", "The Night Register", "Obsidian", "Mr. Wintrow"],
  sumrak: ["Sumrak", "Сумрак", "Russian learning", "language learning", "ТРКИ", "TORFL", "FSRS", "creepypasta", "Alina", "ElevenLabs", "voice clone", "Mr. Wintrow", "Obsidian"],
  "media-manipulator": ["Darkroom", "Content Studio", "video editor", "media converter", "AI restoration", "document scan", "MCP", "AI app connector", "Claude connector", "ChatGPT connector"],
  creatv: ["CreaTV Studio", "creator platform", "video platform", "streaming", "creatv.io"],
  "mm-admin": ["MM Admin", "Media Manipulator admin", "admin app", "monitoring", "alerts", "alarm", "watchdog", "analytics panel", "recaps", "Palantir", "AI assistant", "Claude Code prompts"],
  "people-inc": ["People app", "prebid", "prebidding", "Nimbus", "Liftoff", "Vungle", "GAM", "GMA", "ad revenue", "mute bug", "ads configuration", "feature flags", "app-ads", "ads-lite", "AI Cost Explorer", "setup scripts"],
  mirror: ["AI interviews", "trymirror", "frontend", "LinkedIn OAuth", "GetStream"],
  "double-raven-2025": ["ODIN", "OSINT", "detectives", "missing persons", "Neo4j", "sole engineer", "part-time"],
  "double-raven-2020": ["ODIN", "OSINT", "detectives", "geomapping", "identity resolution"],
  "amazon-connect": ["AWS", "Customer Profiles", "Customer Segments", "contact record template"],
  vmware: ["Spring Boot", "Kubernetes", "TDD", "apprenticeship"],
};

interface DocInput {
  title: string;
  route: string;
  category: string;
  notes: string[];
  keywords: string[];
  links: string[];
  snapshot: string;
}

function doc({ title, route, category, notes, keywords, links, snapshot }: DocInput): string {
  const kw = [...new Set([route.replace(/^\//, "") || "home", ...keywords].map((k) => k.trim()).filter(Boolean))];
  return [
    `# ${title}`,
    "",
    `- Route: \`${route}\``,
    `- Canonical URL: \`${abs(route)}\``,
    `- Category: \`${category}\``,
    "",
    "## Purpose",
    "Generated from the winapps.io content layer (winapps_next/content) by `npm run export:winny`. Do not edit by hand.",
    "",
    "## Winny Notes",
    ...notes.map((n) => `- ${n}`),
    "",
    "## Search Keywords",
    kw.map((k) => `\`${k}\``).join(", "),
    "",
    "## Important Links",
    ...links.map((l) => `- ${l}`),
    "",
    "## Page Content Snapshot",
    "",
    snapshot.trim(),
    "",
  ].join("\n");
}

/**
 * An in-repo post as Winny sees it: its summary and section outline, not the full
 * text. The Go loader indexes every word of a doc for the scope gate, so a long
 * narrative would let off-topic questions ("what's your favorite pizza?") through;
 * the full text stays on the page and in its /blog/<slug>.md twin.
 */
function blogPostOutline(post: InternalBlogPost): string {
  const article = loadArticle(post.slug);
  const headings = article.segments
    .flatMap((seg) => (seg.kind === "markdown" ? seg.text.split("\n") : []))
    .map((line) => line.match(/^#{2,3}\s+(.+)$/)?.[1]?.trim())
    .filter((h): h is string => Boolean(h));
  return [
    `# ${article.title || post.title}`,
    "",
    `> ${post.summary}`,
    "",
    `- Author: ${profile.name}`,
    `- Published: ${formatLongDate(post.publishedOn)}`,
    ...(post.original ? [`- ${post.original.label}: ${post.original.href}`] : []),
    `- Page (full text): ${abs(post.href)}`,
    `- Markdown: ${abs(`/blog/${post.slug}.md`)}`,
    "",
    "Sections:",
    ...headings.map((h) => `- ${h}`),
    "",
  ].join("\n");
}

const projectNotes = (p: Project) => [
  p.slug === "sicilia" ? "Mitch’s current game focus. Play at https://sicilia.winapps.io/ or browse /watch/ for films and photos. Salzburg and western Colorado are planned." : "",
  p.slug === "sumrak-hotel" ? "The game is live at https://sumrak-hotel.winapps.io/. The public /watch/ archive has films and screenshots. The project page has the new gameplay trailer and Russian voice clips. Сумрак is the separate language app." : "",
  `Status: ${p.status}; ${p.role}; ${formatDateRange(p.start, p.end, present)}.`,
  p.slug === "sumrak" ? "Сумрак is private today: there is no public repo or download yet. A Google Play release is coming, with the App Store after that; there is no release date." : "",
  p.slug === "creatv" ? "CreaTV is on hold (paused) while Mitch focuses on Media Manipulator. Never describe it as his current focus." : "",
  p.slug === "mm-admin" ? "MM Admin is a private, single-user tool for Mitch: there is no download, store listing or public repo. Never share monitoring thresholds or server details." : "",
  "Never state dollar figures or revenue numbers.",
].filter(Boolean);

const experienceNotes = (e: Experience) => [
  `Status: ${e.title} at ${e.company}, ${formatDateRange(e.start, e.end, present)} (${site.copy.labels.employment[e.employment]}).`,
  e.end === null ? "This role is ongoing." : `This role has ended (${formatYearMonth(e.end)}). Never describe it as current.`,
  e.slug === "people-inc" ? "Impact is qualitative only: never give a dollar figure or percentage for People Inc revenue." : "",
].filter(Boolean);

const PRESERVED_NOTE = "This page is unchanged by the 2026 site revamp.";

/** Routes whose pages are untouched by the revamp; their previous snapshots are reused. */
export const PRESERVED_ROUTES = [
  "/download/creatv-mobile/android",
  "/download/mp3-drive-player/android",
  "/download/mp3-drive-player/ios",
  "/products/journey-app/privacy-policy",
  "/products/journey-app/terms-of-use",
  "/products/journey-app/contact",
  "/products/journey-app/contact/form",
  "/projects/voizy/documentation",
  "/projects/voizy/privacy-policy",
  "/projects/voizy/support",
  "/projects/text-formatter/privacy-policy",
  ...["a-new-circle-of-love-she-said-yes", "austria", "austria-2", "frankfurt", "gabe-christmas-concert-2025", "koala-ventures", "new-york", "paris", "portugal", "portugal-photoshoot", "rome-stria"].map(
    (a) => `/redirects/photos/albums/${a}`
  ),
];

const fileFor = (route: string) => (route === "/" ? "page.md" : `${route.slice(1)}/page.md`);

/** The previous doc with its header refreshed (canonical host, Purpose) and its snapshot kept. */
function refreshPreserved(route: string, previous: string): string {
  const title = previous.match(/^# (.+)$/m)?.[1] ?? route;
  const category = previous.match(/- Category: `([^`]+)`/)?.[1] ?? route.split("/")[1];
  const section = (name: string) =>
    previous.match(new RegExp(`## ${name}\\n([\\s\\S]*?)(?=\\n## |$)`))?.[1].trim() ?? "";
  const bullets = (text: string) => text.split("\n").map((l) => l.replace(/^- /, "").trim()).filter(Boolean);
  const keywords = section("Search Keywords").split(",").map((k) => k.replace(/`/g, "").trim());
  const links = bullets(section("Important Links")).map((l) => l.replace("https://winapps.io", site.baseUrl));
  return doc({
    title,
    route,
    category,
    notes: [...new Set([...bullets(section("Winny Notes")), PRESERVED_NOTE])],
    keywords,
    links,
    snapshot: section("Page Content Snapshot") || title,
  });
}

/** Facts block for the system prompt (internal/content/facts.md, a non-route doc). */
export function factsMarkdown(): string {
  const current = experience.filter((e) => e.end === null);
  const ended = experience.filter((e) => e.end !== null);
  const flagship = projects.filter((p) => p.tier === "hero" || p.tier === "flagship");
  return [
    "# Facts about Mitch",
    "",
    `- Name: ${profile.name} (goes by ${profile.shortName}). ${profile.title}. Location: ${profile.location}.`,
    `- Email: ${profile.email}. Site: ${site.baseUrl}.`,
    ...current.map((e) => `- Current role: ${e.title} at ${e.company} since ${formatYearMonth(e.start)}. ${e.summary}`),
    ...ended.map((e) => `- Past role (ended ${formatYearMonth(e.end!)}): ${e.title} at ${e.company}, ${formatDateRange(e.start, e.end, present)}.`),
    ...flagship.map((p) => `- Project: ${p.displayName ?? p.name} (${p.status}): ${p.tagline}`),
    `- Languages he is learning: ${profile.languages.map((l) => `${l.name} (${l.level.replace(/^[A-Z](?=[a-z])/, (c) => c.toLowerCase())})`).join(", ")}.`,
    "- Mirror Inc.: the contract ended in Aug 2025. Mirror is a past role only.",
    `- Education: ${profile.education.map((e) => `${e.school}, ${e.credential}`).join("; ")}. Mitch does not hold a college degree; never say or imply that he does.`,
    "- Double Raven Solutions: Mitch is the founding engineer and sole engineer, part-time alongside People Inc. He is not a co-founder; the founder runs the business side.",
    "- Mitch’s current focus is Sicilia. He also builds Media Manipulator, Сумрак and Сумрак Hotel. CreaTV is on hold.",
    "- Mitch's ElevenLabs voices (public, anyone can use them): \"Mr. Wintrow\" for narration https://elevenlabs.io/app/voice-lab/share/437b6c647ef328e2535d05d610a2cc1f1813a37ba51d58b502d655f8e1ed97f7/HQ4Xi3gPf8Q6bJUlao6z and \"Obsidian\" for characters https://elevenlabs.io/app/voice-lab/share/98f56dc987320f0d940cd99d45980b44a5b07a67a621c0f0cc4f091d2087b97a/QjEdRoRdZC2i3ncmFpNy",
    "- Never give dollar figures or percentages for People Inc revenue impact; describe it qualitatively.",
    "",
  ].join("\n");
}

/**
 * Every Winny doc keyed by its path relative to internal/content.
 * `previous(file)` returns the old file body (used to keep preserved snapshots).
 */
export function buildWinnyDocs(previous: (file: string) => string | undefined): Record<string, string> {
  const { pages } = site.copy;
  const docs: Record<string, string> = {};
  const add = (route: string, body: string) => (docs[fileFor(route)] = body);
  const withPages = projects.filter((p) => p.tier !== "archive");
  const archive = projects.filter((p) => p.tier === "archive");

  add(
    "/",
    doc({
      title: pages.home.title,
      route: "/",
      category: "home",
      notes: [
        "Home page: hero, the Media Manipulator feature with its launch film, flagship projects, work history, more projects, writing, skills.",
        "Mitch is focused on Sicilia and also builds Сумрак Hotel and Media Manipulator. Flagships: Сумрак, MM Admin (Media Manipulator's web dashboards, Android app and monitor), and CreaTV (on hold).",
      ],
      keywords: [profile.name, profile.shortName, "WinApps", "home", ...withPages.map((p) => p.name)],
      links: [abs("/projects/sicilia"), abs("/projects/sumrak-hotel"), abs("/projects/media-manipulator"), abs("/projects"), abs("/portfolio"), abs("/contact")],
      snapshot: [profile.positioning, ...profile.bio].join("\n\n"),
    })
  );
  add(
    "/about",
    doc({
      title: pages.about.title,
      route: "/about",
      category: "about",
      notes: ["Biography, education, languages and life outside work."],
      keywords: ["about", "bio", "education", "Hack Reactor", ...profile.languages.map((l) => l.name)],
      links: [abs("/contact"), abs("/portfolio")],
      snapshot: profileToMarkdown(),
    })
  );
  add(
    "/contact",
    doc({
      title: pages.contact.title,
      route: "/contact",
      category: "contact",
      notes: [`Email is the fastest way to reach Mitch: ${profile.email}. Resume downloads are on this page.`],
      keywords: ["contact", "email", "resume", "hire", ...profile.socials.map((s) => s.label)],
      links: [`mailto:${profile.email}`, abs(profile.resume.pdf), ...profile.socials.map((s) => s.href)],
      snapshot: [pages.contact.intro, `Email: ${profile.email}`, ...profile.socials.map((s) => `${s.label}: ${s.href}`)].join("\n"),
    })
  );
  add(
    "/blog",
    doc({
      title: pages.blog.title,
      route: "/blog",
      category: "blog",
      notes: [
        "Newest first. In-repo posts have their own page on winapps.io; the older Medium and JavaScript in Plain English posts link out.",
        ...internalPosts.map((b) => `In-repo post: "${b.title}" at ${abs(b.href)} (first published on ${b.publisher}, ${formatLongDate(b.publishedOn)}).`),
      ],
      keywords: ["blog", "articles", "writing", "Medium", ...blog.map((b) => b.title)],
      links: blog.map((b) => (b.href.startsWith("/") ? abs(b.href) : b.href)),
      snapshot: blog
        .map((b) => `- ${b.title} (${b.publisher}, ${formatYearMonth(b.date)}): ${b.summary} ${b.href.startsWith("/") ? abs(b.href) : b.href}`)
        .join("\n"),
    })
  );
  add(
    "/portfolio",
    doc({
      title: pages.portfolio.title,
      route: "/portfolio",
      category: "portfolio",
      notes: ["Work history in order, newest first. Hack Reactor is education, not work history."],
      keywords: ["work history", "experience", "jobs", "resume", ...experience.map((e) => e.company)],
      links: experience.map((e) => abs(`/portfolio/${e.slug}`)),
      snapshot: experience
        .map((e) => `- ${e.title}, ${e.company} (${formatDateRange(e.start, e.end, present)}): ${e.summary}`)
        .join("\n"),
    })
  );
  for (const e of experience) {
    add(
      `/portfolio/${e.slug}`,
      doc({
        title: `${e.title}, ${e.company}`,
        route: `/portfolio/${e.slug}`,
        category: "portfolio",
        notes: experienceNotes(e),
        keywords: [e.company, e.shortName, e.title, ...e.tech, ...(ALIASES[e.slug] ?? [])],
        links: e.links.map((l) => l.href),
        snapshot: experienceToMarkdown(e),
      })
    );
  }
  add(
    "/projects",
    doc({
      title: pages.projects.title,
      route: "/projects",
      category: "projects",
      notes: [
        "Hero: Media Manipulator. Flagships: Сумрак, and CreaTV (on hold). Archived projects have no page of their own.",
        "Only the projects listed here exist; if asked about any other project, say it is not on the site.",
      ],
      keywords: ["projects", "apps", ...projects.map((p) => p.name)],
      links: withPages.map((p) => abs(`/projects/${p.slug}`)),
      snapshot: [
        ...withPages.map((p) => `- ${p.displayName ?? p.name} (${p.tier}, ${p.status}): ${p.tagline}`),
        "",
        "Archived:",
        ...archive.map((p) => `- ${p.name} (${formatDateRange(p.start, p.end, present)}): ${p.summary[0]} ${p.links.map((l) => l.href).join(" ")}`),
      ].join("\n"),
    })
  );
  for (const p of withPages) {
    add(
      `/projects/${p.slug}`,
      doc({
        title: p.displayName ?? p.name,
        route: `/projects/${p.slug}`,
        category: "projects",
        notes: projectNotes(p),
        keywords: [p.name, p.displayName ?? "", ...p.tech, ...(ALIASES[p.slug] ?? [])],
        links: p.links.map((l) => (l.href.startsWith("/") ? abs(l.href) : l.href)),
        snapshot: projectToMarkdown(p),
      })
    );
  }
  for (const b of internalPosts) {
    add(
      b.href,
      doc({
        title: b.title,
        route: b.href,
        category: "blog",
        notes: [
          `Article by Mitch, first published on ${b.publisher} on ${formatLongDate(b.publishedOn)}${b.original ? ` (${b.original.href})` : ""}; the full text is on that page; this doc is its outline.`,
          ...(b.project ? [`It is the long-form story of the ${b.project} project: ${abs(`/projects/${b.project}`)}.`] : []),
        ],
        keywords: ["blog", "article", b.slug, ...(b.project ? ALIASES[b.project] ?? [] : [])],
        links: [abs(b.href), ...(b.original ? [b.original.href] : []), ...(b.project ? [abs(`/projects/${b.project}`)] : [])],
        snapshot: blogPostOutline(b),
      })
    );
  }
  for (const route of PRESERVED_ROUTES) {
    const old = previous(fileFor(route));
    if (old) add(route, refreshPreserved(route, old));
  }

  docs["facts.md"] = factsMarkdown();

  const routes = Object.keys(docs)
    .filter((f) => f.endsWith("page.md"))
    .map((f) => (f === "page.md" ? "/" : `/${f.replace(/\/page\.md$/, "")}`))
    .sort();
  const titleOf = (route: string) => docs[fileFor(route)].match(/^# (.+)$/m)?.[1] ?? route;
  docs["sitemap.txt"] = routes.map((r) => `${r} | ${titleOf(r)} | internal/content/${fileFor(r)}`).join("\n") + "\n";
  docs["sitemap.md"] =
    [
      "# Winny Content Sitemap",
      "",
      "Maps each live winapps.io route to its markdown doc under `internal/content/**`. Generated by `npm run export:winny`.",
      "",
      ...routes.map((r) => `- \`${r}\` -> \`internal/content/${fileFor(r)}\` (${titleOf(r)})`),
    ].join("\n") + "\n";
  return docs;
}
