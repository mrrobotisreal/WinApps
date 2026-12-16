import { notFound } from "next/navigation";
import Layout from "@/components/layout";
import {
  AnalyticsPageView,
  ArticleCallout,
  DateRange,
  EmbedOnClick,
  JsonLd,
  LaunchFilm,
  LinkRow,
  MediaGallery,
  MediaItem,
  NumberStrip,
  PageHeader,
  Prose,
  ProseSections,
  TechBadges,
} from "@/components/site";
import { MmJobsCounter } from "@/components/site/mm-jobs-counter";
import { ShowcaseBody } from "@/components/showcase/showcase-body";
import { ScrollProgress } from "@/components/magicui/scroll-progress";
import { SiciliaShowcase } from "@/components/showcase/sicilia";
import { isGame } from "@/content/games";
import { HotelShowcase } from "@/components/showcase/sumrak-hotel";
import { showcaseFor } from "@/content/showcase";
import { Card, CardContent } from "@/components/ui/card";
import { internalPosts } from "@/content/blog";
import { projects } from "@/content/projects";
import { site } from "@/content/site";
import { profile } from "@/content/profile";
import { generateMetadata as createMetadata } from "@/lib/metadata";
import { breadcrumbLd, gameLd, organizationLd, softwareApplicationLd } from "@/lib/structured-data";


const { labels, pages } = site.copy;

type Params = { params: Promise<{ slug: string }> };

/** The only project page with a live jobs line (MM161). */
const MM_SLUG = "media-manipulator";

/** Archive-tier projects are tiles only; they have no page. */
const withPages = projects.filter((p) => p.tier !== "archive");

export const dynamicParams = false;

export function generateStaticParams() {
  return withPages.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Params) {
  const { slug } = await params;
  const project = withPages.find((p) => p.slug === slug);
  if (!project) return {};
  return createMetadata({
    title: project.seo.title,
    description: project.seo.description,
    path: `projects/${project.slug}`,
    generatedImage: true,
  });
}

export default async function ProjectPage({ params }: Params) {
  const { slug } = await params;
  const project = withPages.find((p) => p.slug === slug);
  if (!project) notFound();
  const { hero, banner, film } = project.media;
  // Section media renders in place; the gallery shows only what no section shows.
  const inSections = new Set(project.sections.flatMap((sec) => sec.media ?? []).map((m) => m.src));
  const gallery = project.media.gallery.filter((m) => !inSections.has(m.src));
  const title = project.displayName ?? project.name;
  const article = internalPosts.find((p) => p.project === project.slug);
  // MM162 and after: every project page is a showcase (Сумрак, MM and CreaTV in their own
  // brands, the rest in WinApps' palette via showcaseFor).
  const showcase = showcaseFor(project);
  const jobsLine =
    project.slug === MM_SLUG && (
      // MM161: the live jobs line sits under the tagline, in the first viewport at 1440 and 390.
      // The slot keeps the pill's height, so its arrival after idle shifts nothing; if the
      // count is unavailable the pill renders nothing and the slot stays an empty gap.
      <div className="mt-4 flex min-h-[30px] justify-center">
        <MmJobsCounter />
      </div>
    );

  return (
    <Layout>
      <AnalyticsPageView pageName={`project_${project.slug}`} project={{ slug: project.slug, tier: project.tier }} />
      <JsonLd
        data={[
          breadcrumbLd([
            { name: labels.home, path: "/" },
            { name: pages.projects.title, path: "/projects" },
            { name: title, path: `/projects/${project.slug}` },
          ]),
          ...(project.tier === "hero" || project.tier === "flagship" ? [softwareApplicationLd(project, profile)] : []),
          ...(isGame(project.slug) ? [gameLd(project, profile)] : []),
          ...(project.slug === "creatv" ? [organizationLd("CreaTV Ltd", "https://www.creatv.io", profile)] : []),
        ]}
      />
      {isGame(project.slug) && (
        <ScrollProgress className={project.slug === "sicilia" ? "bg-[#8de4d0]" : "bg-[#edbf7d]"} />
      )}
      {project.slug === "sicilia" ? (
        <SiciliaShowcase />
      ) : project.slug === "sumrak-hotel" ? (
        <HotelShowcase />
      ) : showcase ? (
        <ShowcaseBody project={project} showcase={showcase} title={title} article={article} belowTagline={jobsLine} />
      ) : (
      <div className="container mx-auto space-y-8 px-4 py-8">
        <PageHeader
          title={title}
          crumbs={[{ label: pages.projects.title, href: "/projects" }, { label: title }]}
          intro={project.tagline}
        />
        <Card data-section="summary">
          <CardContent className="space-y-8 p-6">
            {film ? (
              // A portrait film (Сумрак's is a phone screen) stays phone-width instead of filling the column.
              <div className={`mx-auto w-full ${film.height > film.width ? "max-w-sm" : "max-w-5xl"}`}>
                <LaunchFilm film={film} name={project.name} priority />
              </div>
            ) : (
              banner && (
                <MediaItem
                  item={banner}
                  priority
                  sizes="(min-width: 1280px) 1200px, 100vw"
                  className="mx-auto h-auto w-full max-w-5xl rounded-lg"
                />
              )
            )}
            <p className="text-sm text-muted-foreground">
              {project.role} · <DateRange start={project.start} end={project.end} />
            </p>
            <div className={hero ? "grid items-start gap-8 md:grid-cols-[1fr_auto]" : ""}>
              <div className="space-y-4">
                {project.summary.map((p, i) => (
                  <p key={i} className="text-lg leading-relaxed">
                    <Prose text={p} />
                  </p>
                ))}
              </div>
              {hero && (
                <MediaItem
                  item={hero}
                  priority={!banner && !film}
                  className="mx-auto h-auto max-h-[540px] w-auto rounded-lg border"
                />
              )}
            </div>
            {article && <ArticleCallout post={article} source={`project_${project.slug}_article`} />}
            <NumberStrip numbers={project.numbers} />
            {project.embed && <EmbedOnClick embed={project.embed} />}
            <ProseSections sections={project.sections} />
            {gallery.length > 0 && (
              <div className="space-y-3">
                <h2 className="text-2xl font-bold">{labels.gallery}</h2>
                <MediaGallery items={gallery} />
              </div>
            )}
            <TechBadges tech={project.tech} heading={labels.tech} />
            <LinkRow links={project.links} />
          </CardContent>
        </Card>
      </div>
      )}
    </Layout>
  );
}
