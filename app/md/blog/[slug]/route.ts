import { internalPosts } from "@/content/blog";
import { blogPostToMarkdown } from "@/lib/markdown-export";

// Served at /blog/<slug>.md via a rewrite in next.config.ts.
export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return internalPosts.map((p) => ({ slug: p.slug }));
}

export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = internalPosts.find((p) => p.slug === slug)!;
  return new Response(blogPostToMarkdown(post), {
    headers: { "Content-Type": "text/markdown; charset=utf-8" },
  });
}
