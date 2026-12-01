import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import Layout from "@/components/layout";
import { BorderBeam } from "@/components/magicui/border-beam";
import { LightRays } from "@/components/magicui/light-rays";
import { MagicCard } from "@/components/magicui/magic-card";
import { InteractiveHoverContent, interactiveHoverClass } from "@/components/magicui/interactive-hover-button";
import { AnalyticsPageView, PageHeader, TrackedLink, TrackedNavLink } from "@/components/site";
import { blog, isInternal } from "@/content/blog";
import type { BlogPost } from "@/content/schema";
import { site } from "@/content/site";
import { slug } from "@/lib/analytics/first-party/shared";
import { formatYearMonth } from "@/lib/prose";
import { generateMetadata as createMetadata } from "@/lib/metadata";

const { labels, pages } = site.copy;

export const metadata = createMetadata({
  title: pages.blog.title,
  description: pages.blog.description,
  path: "blog",
});

/** Internal posts open their page here (tracked as navigation); external ones open a new tab. */
function PostLink({ post, className, children }: { post: BlogPost; className: string; children: React.ReactNode }) {
  if (isInternal(post)) {
    return (
      <TrackedNavLink href={post.href} source="blog_index" className={className}>
        {children}
      </TrackedNavLink>
    );
  }
  return (
    <TrackedLink href={post.href} trackLabel={post.title} track={`post:${slug(post.title)}`} target="_blank" rel="noopener noreferrer" className={className}>
      {children}
    </TrackedLink>
  );
}

const meta = (post: BlogPost) => `${post.publisher}, ${formatYearMonth(post.date)}`;
const cta = (post: BlogPost) => (isInternal(post) ? labels.readArticle : labels.readPost);

/** The newest post, large, on the dark stage, with a Border Beam on its banner. */
function Lead({ post }: { post: BlogPost }) {
  return (
    <article data-section="lead" className="dark wa-stage wa-stage-hero grid items-center gap-8 p-5 sm:p-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
      <LightRays count={5} color="rgb(251 146 60 / 0.14)" speed={18} blur={44} length="75%" seed={33} />
      {post.image && (
        <div className="relative overflow-hidden rounded-lg">
          <Image src={post.image.src} alt={post.image.alt} width={post.image.width} height={post.image.height} priority sizes="(min-width: 1024px) 700px, 100vw" className="w-full" />
          <BorderBeam size={120} duration={10} borderWidth={2} colorFrom="var(--show-accent)" colorTo="var(--show-lamp)" />
        </div>
      )}
      <div className="space-y-4">
        <p className="text-sm text-(--show-muted)">{meta(post)}</p>
        <h2 className="text-2xl font-bold tracking-[-0.02em] text-(--show-text) sm:text-3xl">
          <PostLink post={post} className="hover:underline">
            {post.title}
          </PostLink>
        </h2>
        <p className="text-lg text-(--show-text)/80">{post.summary}</p>
        <PostLink post={post} className={interactiveHoverClass(undefined, true)}>
          <InteractiveHoverContent filled>{cta(post)}</InteractiveHoverContent>
        </PostLink>
      </div>
    </article>
  );
}

/** Every other post: the whole card is the link, under a spotlight. */
function PostCard({ post }: { post: BlogPost }) {
  return (
    <MagicCard className="h-full rounded-xl border bg-card" color="var(--show-accent)" wash="9%">
      <PostLink post={post} className="group flex h-full flex-col gap-3 p-4 outline-none focus-visible:ring-2 focus-visible:ring-(--show-accent) sm:p-5">
        {post.image && (
          <span className="block overflow-hidden rounded-md border">
            <Image
              src={post.image.src}
              alt={post.image.alt}
              width={post.image.width}
              height={post.image.height}
              sizes="(min-width: 768px) 50vw, 100vw"
              className="w-full transition-transform duration-500 ease-out group-hover:scale-[1.03]"
            />
          </span>
        )}
        <span className="text-sm text-muted-foreground">{meta(post)}</span>
        <span className="flex items-start justify-between gap-3">
          <span className="text-lg font-semibold group-hover:text-(--show-ink)">{post.title}</span>
          <ArrowUpRight aria-hidden className="mt-1 size-5 shrink-0 text-muted-foreground transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-(--show-ink)" />
        </span>
        <span className="flex-1 text-muted-foreground">{post.summary}</span>
        <span className="text-sm font-semibold text-(--show-ink)">{cta(post)}</span>
      </PostLink>
    </MagicCard>
  );
}

/**
 * /blog in the WinApps showcase language: a title stage, the newest post as the lead on the
 * dark stage, and the rest as spotlight cards whose whole surface is the link. Same posts,
 * order, links and tracking as before.
 */
export default function BlogPage() {
  const [lead, ...rest] = blog;
  return (
    <Layout>
      <AnalyticsPageView pageName="Blog" />
      <div className="wa-show-winapps wa-motion-always">
        <div className="container mx-auto space-y-10 px-4 py-8">
          <PageHeader crumbs={[{ label: pages.blog.title }]} />
          <header data-section="hero" className="relative -mt-4 space-y-3 overflow-hidden text-center">
            <h1 className="text-4xl font-bold tracking-[-0.025em] sm:text-6xl">{pages.blog.title}</h1>
            <p className="mx-auto max-w-2xl text-lg text-muted-foreground">{pages.blog.intro}</p>
          </header>
          {lead && <Lead post={lead} />}
          <ul data-section="posts" className="grid gap-6 md:grid-cols-2">
            {rest.map((post) => (
              <li key={post.href}>
                <PostCard post={post} />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Layout>
  );
}
