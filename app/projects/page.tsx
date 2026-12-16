import Image from "next/image";
import Link from "next/link";
import { GameFilms } from "@/components/home/game-films";
import { isGame } from "@/content/games";
import Layout from "@/components/layout";
import { FlagshipCard, HomeHeading, MoreProjectsGrid } from "@/components/home/home-sections";
import { GlowFilm } from "@/components/home/home-film";
import { LightRays } from "@/components/magicui/light-rays";
import { InteractiveHoverContent, interactiveHoverClass } from "@/components/magicui/interactive-hover-button";
import { ScrollProgress } from "@/components/magicui/scroll-progress";
import { Marquee } from "@/components/magicui/marquee";
import { AnalyticsPageView, PageHeader } from "@/components/site";
import { MmJobsCounter } from "@/components/site/mm-jobs-counter";
import { projects, projectsByTier } from "@/content/projects";
import { showcases } from "@/content/showcase";
import { site } from "@/content/site";
import { generateMetadata as createMetadata } from "@/lib/metadata";

const { home, labels, pages } = site.copy;

/**
 * Each project's round avatar in the header marquee: the mark at the centre of its banner,
 * cropped to a circle (public/projects/avatars, 144 px for 2x), or its real app icon. A project
 * whose banner has no mark in the middle (Quantum River's is a word) shows the WinApps icon.
 */
const AVATARS: Record<string, string> = {
  "media-manipulator": "/media-manipulator/mm-icon-192.webp",
  sicilia: "/sicilia/cala.svg",
  sumrak: "/sumrak/icon-256.webp",
  "sumrak-hotel": "/sumrak-hotel/seal.svg",
  creatv: "/projects/avatars/creatv.webp",
  "mm-admin": "/media-manipulator/mm-icon-192.webp",
  "finance-flow": "/projects/avatars/finance-flow.webp",
  "mp3-drive-player": "/projects/avatars/mp3-drive-player.webp",
  "journey-app": "/projects/avatars/journey-app.webp",
  voizy: "/projects/avatars/voizy.webp",
  "text-formatter": "/projects/avatars/text-formatter.webp",
  "aspire-to-expand": "/projects/avatars/aspire-to-expand.webp",
};
const avatarFor = (slug: string) => AVATARS[slug] ?? "/winapps-icon-320.webp";

export const metadata = createMetadata({
  title: pages.projects.title,
  description: pages.projects.description,
  path: "projects",
});

/**
 * /projects in the WinApps showcase language: a dark title stage with every project drifting past
 * in a Marquee, each with its round avatar (as /portfolio does with employer logos), the hero project in its own coral stage (film, live jobs line, link),
 * the flagships under brand spotlights, and the rest as a dense spotlight grid. Same projects,
 * order and links as before.
 */
export default function ProjectsPage() {
  const hero = projectsByTier("hero")[0];
  const flagships = projectsByTier("flagship");
  const more = [...projectsByTier("standard"), ...projectsByTier("archive")].filter((p) => !isGame(p.slug));
  const mm = showcases[hero.slug];
  return (
    <Layout>
      <AnalyticsPageView pageName="Projects" />
      <div className="wa-show-winapps wa-motion-always">
        <ScrollProgress />
        <div className="container mx-auto space-y-16 px-4 py-8">
          <PageHeader crumbs={[{ label: pages.projects.title }]} />
          <section data-section="hero" aria-labelledby="projects-title" className="dark wa-stage wa-stage-hero -mt-8 px-5 py-12 text-center sm:px-10 sm:py-16">
            <LightRays count={6} color="rgb(251 146 60 / 0.14)" speed={16} blur={44} length="80%" seed={14} />
            <h1 id="projects-title" className="text-4xl font-bold tracking-[-0.025em] text-(--show-text) sm:text-6xl">
              {pages.projects.title}
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-lg text-(--show-text)/80">{pages.projects.intro}</p>
            <Marquee as="ul" repeat={4} duration="38s" gap="2.5rem" className="wa-marquee-fade mt-8">
              {projects.map((p) => (
                <li key={p.slug} className="flex shrink-0 items-center gap-3 text-(--show-text)/85">
                  <Image src={avatarFor(p.slug)} alt="" width={36} height={36} className="size-9 rounded-full bg-white object-cover" />
                  <span className="font-semibold whitespace-nowrap">{p.displayName ?? p.name}</span>
                </li>
              ))}
            </Marquee>
          </section>

          <GameFilms />

          <section data-section="building" aria-labelledby="projects-building" className="space-y-6">
            <HomeHeading id="projects-building">{home.buildingHeading}</HomeHeading>
            <div className="wa-show-mm dark wa-stage wa-stage-hero grid items-center gap-8 px-5 py-8 sm:px-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
              <div className="space-y-4 text-center lg:text-left">
                {mm?.icon && <Image src={mm.icon.src} alt="" width={56} height={56} className="mx-auto rounded-[22%] lg:mx-0" />}
                <h3 className="text-3xl font-bold tracking-[-0.02em] text-(--show-text)">{hero.name}</h3>
                <p className="text-lg text-(--show-text)/80">{hero.tagline}</p>
                <div className="flex min-h-[30px] justify-center lg:justify-start">
                  <MmJobsCounter />
                </div>
                <Link href={`/projects/${hero.slug}`} data-track={`cta.building:${hero.slug}`} className={interactiveHoverClass(undefined, true)}>
                  <InteractiveHoverContent filled>{labels.viewProject}</InteractiveHoverContent>
                </Link>
              </div>
              {hero.media.film && mm && (
                <GlowFilm film={hero.media.film} name={hero.name} glow={mm.filmGlow ?? ""} beamFrom="var(--show-accent-2)" beamTo="var(--show-accent)" duration={9} />
              )}
            </div>
          </section>

          <section data-section="flagships" aria-labelledby="projects-flagships" className="space-y-6">
            <HomeHeading id="projects-flagships">{home.flagshipHeading}</HomeHeading>
            <ul className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {flagships.map((p) => (
                <li key={p.slug}>
                  <FlagshipCard project={p} />
                </li>
              ))}
            </ul>
          </section>

          <section data-section="more-projects" aria-labelledby="projects-more" className="space-y-6">
            <HomeHeading id="projects-more">{home.moreProjectsHeading}</HomeHeading>
            <MoreProjectsGrid projects={more} />
          </section>
        </div>
      </div>
    </Layout>
  );
}
