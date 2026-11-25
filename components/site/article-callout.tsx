import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { InternalBlogPost } from "@/content/schema";
import { site } from "@/content/site";
import { TrackedNavLink } from "./tracked-nav-link";

const { projectArticle } = site.copy.labels;

/** A project page's pointer to its long-form article on /blog (banner, title, one line, button). */
export function ArticleCallout({ post, source }: { post: InternalBlogPost; source: string }) {
  return (
    <aside aria-labelledby="article-callout-title" className="overflow-hidden rounded-lg border bg-muted/40">
      {post.image && (
        <TrackedNavLink href={post.href} source={`${source}_banner`} tabIndex={-1} aria-hidden>
          <Image
            src={post.image.src}
            alt=""
            width={post.image.width}
            height={post.image.height}
            sizes="(min-width: 1280px) 1200px, 100vw"
            className="h-auto w-full"
          />
        </TrackedNavLink>
      )}
      <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <p className="text-xs font-semibold uppercase tracking-wider text-orange-600 dark:text-orange-400">{projectArticle.eyebrow}</p>
          <p id="article-callout-title" className="text-lg font-semibold leading-snug">
            {post.title}
          </p>
          <p className="text-muted-foreground">{projectArticle.body}</p>
        </div>
        <Button variant="secondary" asChild className="shrink-0">
          <TrackedNavLink href={post.href} source={source}>
            {projectArticle.cta}
            <ArrowRight className="ml-2 h-4 w-4" aria-hidden />
          </TrackedNavLink>
        </Button>
      </div>
    </aside>
  );
}
