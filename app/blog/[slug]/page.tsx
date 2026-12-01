import Image from "next/image";
import { notFound } from "next/navigation";
import Layout from "@/components/layout";
import { AnalyticsPageView, ArticleBody, JsonLd, linkClass, PageHeader, TrackedLink, TrackedNavLink } from "@/components/site";
import { Backlight } from "@/components/magicui/backlight";
import { BorderBeam } from "@/components/magicui/border-beam";
import { LightRays } from "@/components/magicui/light-rays";
import { ScrollProgress } from "@/components/magicui/scroll-progress";
import { cn } from "@/lib/utils";
import { internalPosts } from "@/content/blog";
import { profile } from "@/content/profile";
import { site } from "@/content/site";
import { loadArticle } from "@/lib/article-source";
import { generateMetadata as createMetadata } from "@/lib/metadata";
import { formatLongDate } from "@/lib/prose";
import { blogPostingLd, breadcrumbLd } from "@/lib/structured-data";

const { labels, pages } = site.copy;

type Params = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return internalPosts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Params) {
  const { slug } = await params;
  const post = internalPosts.find((p) => p.slug === slug);
  if (!post) return {};
  return createMetadata({
    title: post.seo.title,
    description: post.seo.description,
    path: `blog/${post.slug}`,
    image: { url: post.cover.src, width: post.cover.width, height: post.cover.height, alt: post.cover.alt },
    article: { publishedTime: post.publishedOn, authors: [profile.name] },
  });
}

export default async function BlogPostPage({ params }: Params) {
  const { slug } = await params;
  const post = internalPosts.find((p) => p.slug === slug);
  if (!post) notFound();
  const article = loadArticle(post.slug);

  return (
    <Layout>
      <AnalyticsPageView pageName={`blog_${post.slug}`} />
      <JsonLd
        data={[
          breadcrumbLd([
            { name: labels.home, path: "/" },
            { name: pages.blog.title, path: "/blog" },
            { name: post.title, path: post.href },
          ]),
          blogPostingLd(post, profile),
        ]}
      />
      <div className={cn("wa-motion-always", post.project === "sumrak" ? "wa-show-sumrak" : "wa-show-winapps")}>
      <ScrollProgress />
      <div className="container mx-auto space-y-8 px-4 py-8">
        <PageHeader crumbs={[{ label: pages.blog.title, href: "/blog" }, { label: post.title }]} />
        <header data-section="hero" className="dark wa-stage wa-stage-hero mx-auto max-w-5xl space-y-6 px-5 py-8 sm:px-10 sm:py-10">
          <LightRays count={5} color="rgb(var(--show-accent-rgb) / 0.18)" speed={18} blur={44} length="75%" seed={41} />
          <div className="relative mx-auto max-w-3xl">
            <Backlight blur={34} saturate={2} className="pointer-events-none absolute inset-0 opacity-60" contentClassName="absolute inset-[6%]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={post.cover.src} alt="" className="size-full object-cover" />
            </Backlight>
            <div className="relative overflow-hidden rounded-lg">
              <Image
                src={post.cover.src}
                alt={post.cover.alt}
                width={post.cover.width}
                height={post.cover.height}
                priority
                sizes="(min-width: 800px) 768px, 100vw"
                className="h-auto w-full"
              />
              <BorderBeam size={130} duration={13} borderWidth={2} colorFrom="var(--show-lamp)" colorTo="var(--show-accent)" />
            </div>
          </div>
          <div className="mx-auto max-w-3xl space-y-3">
                <h1 className="text-3xl font-bold leading-tight tracking-[-0.02em] text-(--show-text) md:text-5xl">{article.title || post.title}</h1>
                <p className="text-sm text-(--show-muted)">
                  {profile.name} · <time dateTime={post.publishedOn}>{formatLongDate(post.publishedOn)}</time>
                  {post.original && (
                    <>
                      {" · "}
                      <TrackedLink
                        href={post.original.href}
                        trackLabel={`${post.original.label} (${post.slug}, top)`}
                        track="post.original:top"
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`${linkClass} hover:underline`}
                      >
                        {post.original.label}
                      </TrackedLink>
                    </>
                  )}
                </p>
          </div>
        </header>
            <article data-section="article" className="mx-auto max-w-3xl space-y-8">
              <ArticleBody segments={article.segments} media={post.media} name={`blog_${post.slug}`} />
              <footer className="flex flex-col gap-3 border-t pt-6 text-sm text-muted-foreground sm:flex-row sm:justify-between">
                {post.original && (
                  <span>
                    {post.original.label} on <time dateTime={post.publishedOn}>{formatLongDate(post.publishedOn)}</time>:{" "}
                    <TrackedLink
                      href={post.original.href}
                      trackLabel={`${post.original.label} (${post.slug}, footer)`}
                      track="post.original:footer"
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`${linkClass} hover:underline`}
                    >
                      {labels.readOnX}
                    </TrackedLink>
                  </span>
                )}
                <TrackedNavLink href="/blog" source={`blog_${post.slug}_footer`} className={`${linkClass} font-semibold hover:underline`}>
                  ← {labels.allPosts}
                </TrackedNavLink>
              </footer>
            </article>
      </div>
      </div>
    </Layout>
  );
}
