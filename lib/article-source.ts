import { readFileSync } from "node:fs";
import { join } from "node:path";
import { parseArticle, type ParsedArticle } from "./article";

/** The raw Markdown of an in-repo post (content/blog/<slug>.md). Server and build time only. */
export function readArticleSource(slug: string): string {
  return readFileSync(join(process.cwd(), "content", "blog", `${slug}.md`), "utf8");
}

/** The parsed body of an in-repo post. */
export const loadArticle = (slug: string): ParsedArticle => parseArticle(readArticleSource(slug));
