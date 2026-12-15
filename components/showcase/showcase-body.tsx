import Link from "next/link";
import { MagicCard } from "@/components/magicui/magic-card";
import { ScrollProgress } from "@/components/magicui/scroll-progress";
import { ArticleCallout, EmbedOnClick, PageHeader, Prose } from "@/components/site";
import type { InternalBlogPost, Project } from "@/content/schema";
import type { Showcase } from "@/content/showcase";
import { site } from "@/content/site";
import { sumrakWordmark } from "@/lib/showcase-fonts";
import { cn } from "@/lib/utils";
import { ShowcaseHero } from "./showcase-hero";
import { ShowcaseMarquee, ShowcaseShot, ShowcaseStrip } from "./showcase-media";
import { ShowcaseNumbers } from "./showcase-numbers";
import { ShowcaseSections } from "./showcase-sections";
import { ShowcaseTech } from "./showcase-tech";
import { ShowcaseLinks } from "./showcase-links";

const { labels, pages } = site.copy;

/**
 * MM162: the Сумрак and Media Manipulator project pages. Same content, links, analytics and
 * structured data as every project page (app/projects/[slug]/page.tsx renders those), laid out
 * as a showcase in the product's own brand. The root carries `.wa-motion-always`: these
 * animations run with the OS "Reduce motion" setting on (Mitch, 2026-11-28).
 */
export function ShowcaseBody({
  project,
  showcase,
  title,
  article,
  belowTagline,
}: {
  project: Project;
  showcase: Showcase;
  title: string;
  article?: InternalBlogPost;
  belowTagline?: React.ReactNode;
}) {
  const sumrak = showcase.brand === "sumrak";
  const { hero } = project.media;
  // Section media renders in place; the gallery shows only what no section shows.
  const inSections = new Set(project.sections.flatMap((sec) => sec.media ?? []).map((m) => m.src));
  const gallery = project.media.gallery.filter((m) => !inSections.has(m.src) && m.src !== hero?.src);
  return (
    <div className={cn("wa-motion-always", sumrak ? `wa-show-sumrak ${sumrakWordmark.variable}` : `wa-show-${showcase.brand}`)}>
      <ScrollProgress />
      <div className="container mx-auto space-y-12 px-4 py-8 sm:space-y-16">
        <PageHeader crumbs={[{ label: pages.projects.title, href: "/projects" }, { label: title }]} />
        <div className="-mt-6 sm:-mt-10">
          <ShowcaseHero project={project} showcase={showcase} title={title} below={belowTagline} />
        </div>

        <div data-section="summary" className={cn("grid items-center gap-10", hero && "md:grid-cols-[minmax(0,1fr)_auto]")}>
          <div className="max-w-[68ch] space-y-5">
            {project.summary.map((p, i) => (
              <p key={i} className={cn("leading-relaxed", i === 0 ? "text-xl text-foreground" : "text-lg text-muted-foreground")}>
                <Prose text={p} />
              </p>
            ))}
            {sumrak && (
              <Link href="/projects/sumrak-hotel" data-track="card.project:sumrak-hotel" className="inline-block font-medium underline underline-offset-4">
                Explore Сумрак Hotel, my companion horror game
              </Link>
            )}
            {project.links.length > 0 && <ShowcaseLinks links={project.links} place="summary" className="flex flex-wrap gap-3 pt-2" />}
          </div>
          {hero && (
            <MagicCard className="mx-auto rounded-[34px] p-3" color="var(--show-accent)" wash="16%" gradientSize={300}>
              <ShowcaseShot item={hero} showcase={showcase} eager />
            </MagicCard>
          )}
        </div>

        {article && (
          <div data-section="article">
            <ArticleCallout post={article} source={`project_${project.slug}_article`} />
          </div>
        )}
        {project.numbers.length > 0 && (
          <div data-section="numbers">
            <ShowcaseNumbers numbers={project.numbers} />
          </div>
        )}
        {project.embed && (
          <div data-section="embed">
            <EmbedOnClick embed={project.embed} />
          </div>
        )}
        <ShowcaseSections sections={project.sections} showcase={showcase} />
        {gallery.length > 0 && (
          <section data-section="gallery" aria-labelledby="showcase-gallery" className="space-y-5">
            <h2 id="showcase-gallery" className="text-2xl font-bold tracking-[-0.02em] sm:text-3xl">
              {labels.gallery}
            </h2>
            {gallery.length > 4 ? <ShowcaseMarquee items={gallery} showcase={showcase} /> : <ShowcaseStrip items={gallery} showcase={showcase} />}
          </section>
        )}
        <ShowcaseTech tech={project.tech} heading={labels.tech} />
        {project.links.length > 0 && (
          <div data-section="links">
            <ShowcaseLinks links={project.links} place="links" />
          </div>
        )}
      </div>
    </div>
  );
}
