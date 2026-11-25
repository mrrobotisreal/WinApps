import Image from "next/image";
import { Children, isValidElement, type ReactNode } from "react";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import type { Media } from "@/content/schema";
import { type ArticleSegment, fractionText, headingId, parseFraction } from "@/lib/article";
import { ArticleVideo } from "./article-video";
import { LaunchFilm } from "./launch-film";
import { linkClass } from "./page-header";
import { TrackedLink } from "./tracked-link";

/** Plain text of rendered children (for heading anchors). */
function textOf(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(textOf).join("");
  if (isValidElement<{ children?: ReactNode }>(node)) return textOf(node.props.children);
  return "";
}

const components: Components = {
  h2: ({ children }) => (
    <h2 id={headingId(textOf(children))} className="scroll-mt-24 pt-6 text-2xl font-bold md:text-3xl">
      {children}
    </h2>
  ),
  h3: ({ children }) => (
    <h3 id={headingId(textOf(children))} className="scroll-mt-24 pt-2 text-xl font-semibold">
      {children}
    </h3>
  ),
  p: ({ children }) => <p className="text-lg leading-relaxed text-foreground/90">{children}</p>,
  strong: ({ children }) => <strong className="font-semibold text-foreground">{children}</strong>,
  ul: ({ children }) => <ul className="list-disc space-y-2 pl-6 text-lg leading-relaxed text-foreground/90">{children}</ul>,
  ol: ({ children }) => <ol className="list-decimal space-y-2 pl-6 text-lg leading-relaxed text-foreground/90">{children}</ol>,
  li: ({ children }) => <li className="pl-1">{children}</li>,
  hr: () => <hr className="my-4 border-border" />,
  blockquote: ({ children }) => (
    <blockquote className="space-y-4 rounded-r-lg border-l-4 border-orange-500/70 bg-muted/50 py-4 pl-5 pr-4 [&_p]:text-base">
      {children}
    </blockquote>
  ),
  a: ({ href = "", children }) =>
    href.startsWith("http") ? (
      <TrackedLink href={href} target="_blank" rel="noopener noreferrer" className={`${linkClass} underline underline-offset-4`}>
        {children}
      </TrackedLink>
    ) : (
      <a href={href} className={`${linkClass} underline underline-offset-4`}>
        {children}
      </a>
    ),
  table: ({ children }) => (
    <div className="overflow-x-auto rounded-lg border">
      <table className="w-full border-collapse text-left text-sm md:text-base">{children}</table>
    </div>
  ),
  thead: ({ children }) => <thead className="bg-muted">{children}</thead>,
  th: ({ children }) => <th className="border-b px-3 py-2 font-semibold">{children}</th>,
  td: ({ children }) => <td className="border-t px-3 py-2 align-top">{children}</td>,
  pre: ({ children }) => (
    <pre className="overflow-x-auto rounded-lg border bg-muted p-4 text-xs leading-relaxed md:text-sm [&>code]:bg-transparent [&>code]:p-0">
      {children}
    </pre>
  ),
  code: ({ children, className }) => (
    <code className={`rounded bg-muted px-1 py-0.5 font-mono text-[0.9em] ${className ?? ""}`}>{children}</code>
  ),
};

function Figure({ item, caption, name }: { item: Media; caption: string; name: string }) {
  const portrait = item.height > item.width;
  return (
    <figure className="space-y-3">
      {item.kind === "video" && item.width >= 1280 ? (
        <LaunchFilm film={item} name={name} />
      ) : item.kind === "video" ? (
        <ArticleVideo item={item} name={`${name}: ${caption}`} className={portrait ? "mx-auto max-w-sm" : undefined} />
      ) : (
        <Image
          src={item.src}
          alt={item.alt}
          width={item.width}
          height={item.height}
          sizes="(min-width: 800px) 768px, 100vw"
          className="h-auto w-full rounded-lg border"
        />
      )}
      {caption && <figcaption className="text-center text-sm text-muted-foreground">{caption}</figcaption>}
    </figure>
  );
}

function Formula({ tex }: { tex: string }) {
  const f = parseFraction(tex);
  if (!f) return <pre className="overflow-x-auto rounded-lg border bg-muted p-4 text-sm">{tex}</pre>;
  return (
    <div role="math" aria-label={fractionText(f)} className="flex justify-center overflow-x-auto py-2">
      <div aria-hidden className="inline-flex items-center gap-3 font-serif text-xl italic md:text-2xl">
        <span>{f.lhs}</span>
        <span className="not-italic">=</span>
        <span className="inline-flex flex-col items-center">
          <span className="px-2 pb-1">{f.numerator}</span>
          <span className="w-full border-t-2 border-current px-2 pt-1 text-center">{f.denominator}</span>
        </span>
      </div>
    </div>
  );
}

/**
 * The body of an in-repo post: Markdown (GFM tables, strikethrough, code), media
 * inserts as figures, and display formulas. Rendered on the server.
 */
export function ArticleBody({ segments, media, name }: { segments: ArticleSegment[]; media: Record<string, Media>; name: string }) {
  return (
    <div className="space-y-6">
      {Children.toArray(
        segments.map((segment) => {
          if (segment.kind === "media") {
            const item = media[segment.id];
            return item ? <Figure item={item} caption={segment.caption} name={name} /> : null;
          }
          if (segment.kind === "formula") return <Formula tex={segment.tex} />;
          return (
            <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
              {segment.text}
            </ReactMarkdown>
          );
        })
      )}
    </div>
  );
}
