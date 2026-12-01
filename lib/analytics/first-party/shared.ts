/**
 * MM171: the closed shapes the analytics service enforces (media-manipulator-analytics
 * internal/ingest/engagement.go) and the naming rules for `data-track` / `data-section`.
 * Pure and tiny: the first-load client and the after-idle engagement chunk both import it.
 */

/** A section id: a stable kebab-case slug chosen in code, never text. */
export const SECTION_ID = /^[a-z0-9-]{1,48}$/;
/** A `data-track` name / heatmap label. */
export const LABEL = /^[a-z0-9_.:-]{1,64}$/;
/** A `ui_interaction` value: a closed vocabulary per name. */
export const VALUE = /^[a-z0-9_.:-]{1,32}$/;
/** The closed `ui_interaction.action` vocabulary. */
export const ACTIONS = ["click", "play", "pause", "toggle", "switch", "open", "close", "submit", "hover"] as const;
export type Action = (typeof ACTIONS)[number];

export const isAction = (a: unknown): a is Action => ACTIONS.includes(a as Action);

const CYR = "абвгдеёжзийклмнопрстуфхцчшщъыьэюя";
const LAT = "a b v g d e e zh z i y k l m n o p r s t u f kh ts ch sh sch  y  e yu ya".split(" ");

/** Lower-case kebab slug of code-chosen text (content titles, labels); Cyrillic is transliterated. */
export function slug(text: string, max = 48): string {
  return text
    .toLowerCase()
    .replace(/[а-яё]/g, (c) => LAT[CYR.indexOf(c)] ?? "")
    .replace(/[^a-z0-9]+/g, "-")
    .slice(0, max)
    .replace(/^-+|-+$/g, "");
}

/** A site path as a name part: "/projects/sumrak?x" → "projects.sumrak", "/" → "home". */
export function pathLabel(path: string): string {
  return (
    path
      .split(/[?#]/)[0]
      .split("/")
      .map((s) => slug(s))
      .filter(Boolean)
      .join(".") || "home"
  );
}

/** A `data-track` name built from parts, kept inside the label pattern (≤ 64, closed charset). */
export const fit = (name: string) => {
  const s = name.toLowerCase().replace(/[^a-z0-9_.:-]/g, "").slice(0, 64);
  return s || "other";
};

/** An internal link: `nav.<source>:<path>`, e.g. `nav.top_nav:projects.sumrak`. */
export const navName = (href: string, source: string) =>
  fit(`nav.${source.toLowerCase().replace(/[^a-z0-9_]+/g, "_")}:${pathLabel(href)}`);

/** An outgoing link's default name: `email`, `social:<label>` or `link:<host>`. */
export function linkName(href: string, kind: "external" | "social" | "resume", label: string): string {
  if (kind === "resume") return "resume";
  if (kind === "social") return fit(`social:${slug(label) || "profile"}`);
  if (href.startsWith("mailto:")) return "email";
  let host = "";
  try {
    host = new URL(href, "https://www.winapps.io").hostname;
  } catch {
    // an unparseable href keeps the generic name
  }
  return fit(`link:${host || "other"}`);
}

/** A `ui_interaction` value, or undefined when it is not in the closed shape. */
export const toValue = (v: unknown) => {
  const s = typeof v === "string" ? v.toLowerCase() : "";
  return VALUE.test(s) ? s : undefined;
};

/** Viewport width bucket: sm < 640, md < 1024, lg otherwise. */
export const viewportBucket = (width: number) => (width < 640 ? "sm" : width < 1024 ? "md" : "lg");
