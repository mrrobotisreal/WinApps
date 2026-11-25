/**
 * In-repo blog posts (content/blog/<slug>.md). The Markdown is the author's text
 * verbatim, with three extensions:
 *   [[ M4 | media/final/m04-tap-word.jpg | caption ]]  a media insert (one line)
 *   [[ COVER | media/cover-b.jpg ]]                     the cover (rendered by the page, not the body)
 *   $$ … $$                                             a display formula (one line)
 * `parseArticle` is pure, so the page, the .md twin and the Winny export share it.
 */
export type ArticleSegment =
  | { kind: "markdown"; text: string }
  | { kind: "media"; id: string; caption: string }
  | { kind: "formula"; tex: string };

export interface ParsedArticle {
  /** The first "# " heading; the page renders it as the h1. */
  title: string;
  segments: ArticleSegment[];
}

const MEDIA = /^\[\[\s*([A-Z0-9]+)\s*\|\s*[^|\]]+?\s*(?:\|\s*(.*?)\s*)?\]\]$/;
const FORMULA = /^\$\$(.+)\$\$$/;

export function parseArticle(source: string): ParsedArticle {
  const lines = source.replace(/<!--[\s\S]*?-->/g, "").split("\n");
  let title = "";
  const segments: ArticleSegment[] = [];
  let buffer: string[] = [];
  const flush = () => {
    const text = buffer.join("\n").trim();
    if (text) segments.push({ kind: "markdown", text });
    buffer = [];
  };
  for (const line of lines) {
    const trimmed = line.trim();
    if (!title && trimmed.startsWith("# ")) {
      title = trimmed.slice(2).trim();
      continue;
    }
    const media = trimmed.match(MEDIA);
    if (media) {
      flush();
      if (media[1] !== "COVER") segments.push({ kind: "media", id: media[1], caption: media[2] ?? "" });
      continue;
    }
    const formula = trimmed.match(FORMULA);
    if (formula) {
      flush();
      segments.push({ kind: "formula", tex: formula[1].trim() });
      continue;
    }
    buffer.push(line);
  }
  flush();
  return { title, segments };
}

/** A one-line fraction formula, `lhs = \frac{num}{den}`, with `\text{…}` unwrapped. */
export interface Fraction {
  lhs: string;
  numerator: string;
  denominator: string;
}

export function parseFraction(tex: string): Fraction | null {
  const plain = tex.replace(/\\text\{([^}]*)\}/g, "$1").trim();
  const m = plain.match(/^(.+?)\s*=\s*\\frac\{([^{}]+)\}\{([^{}]+)\}$/);
  return m ? { lhs: m[1].trim(), numerator: m[2].trim(), denominator: m[3].trim() } : null;
}

/** The fraction as one line of plain text: "readiness = (correct + 15) / (answered + 30)". */
export const fractionText = ({ lhs, numerator, denominator }: Fraction) => `${lhs} = (${numerator}) / (${denominator})`;

/** "## Two goals, one rule" → "two-goals-one-rule" (Cyrillic kept). */
export function headingId(text: string): string {
  return text
    .toLowerCase()
    .replace(/[«»"“”'’…!?.,:;()&*~`]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}
