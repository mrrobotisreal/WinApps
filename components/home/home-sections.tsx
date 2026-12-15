import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { MagicCard } from "@/components/magicui/magic-card";
import { Marquee } from "@/components/magicui/marquee";
import { InteractiveHoverContent, interactiveHoverClass } from "@/components/magicui/interactive-hover-button";
import { DateRange, linkClass, Prose, TrackedLink, TrackedNavLink } from "@/components/site";
import { ArticleVideo } from "@/components/site/article-video";
import { ShowcaseNumbers } from "@/components/showcase/showcase-numbers";
import { ShowcaseShot } from "@/components/showcase/showcase-media";
import { MmJobsCounter } from "@/components/site/mm-jobs-counter";
import type { BlogPost, Experience, Profile, Project } from "@/content/schema";
import { showcases } from "@/content/showcase";
import { sumrakHotel } from "@/content/projects/sumrak-hotel";
import { site } from "@/content/site";
import { formatYearMonth } from "@/lib/prose";
import { slug } from "@/lib/analytics/first-party/shared";
import { cn } from "@/lib/utils";
import { GlowFilm } from "./home-film";

const { home, labels } = site.copy;

/** 160 px copies of the non-showcase films' posters, for their Backlight. */
const FILM_GLOW: Record<string, string> = { creatv: "/creatv/promo-glow.webp" };

/** A section heading, left-aligned on the page grid. */
export function HomeHeading({ id, children }: { id?: string; children: React.ReactNode }) {
  return (
    <h2 id={id} className="text-3xl font-bold tracking-[-0.02em] sm:text-4xl">
      {children}
    </h2>
  );
}

/**
 * "What I'm building now": the hero project in its own brand (Media Manipulator's coral stage),
 * with its launch film, live jobs line, summary, numbers and a framed screenshot under a Lens.
 */
export function HomeBuilding({ project }: { project: Project }) {
  const showcase = showcases[project.slug];
  const shot = project.media.gallery[0];
  return (
    <section id={project.slug} data-section="building" aria-labelledby="home-building" className="scroll-mt-24 space-y-6">
      <HomeHeading id="home-building">{home.buildingHeading}</HomeHeading>
      <div className={cn("wa-show-mm dark wa-stage wa-stage-hero space-y-8 px-5 py-8 sm:px-8 sm:py-10")}>
        <div className="flex flex-col items-center gap-3 text-center">
          {showcase?.icon && <Image src={showcase.icon.src} alt="" width={56} height={56} className="rounded-[22%]" />}
          <h3 className="text-3xl font-bold tracking-[-0.02em] text-(--show-text) sm:text-4xl">{project.displayName ?? project.name}</h3>
          <p className="max-w-2xl text-lg text-(--show-text)/80">{project.tagline}</p>
          <div className="flex min-h-[30px] justify-center">
            <MmJobsCounter />
          </div>
        </div>
        {project.media.film && showcase && (
          <div className="mx-auto w-full max-w-5xl">
            <GlowFilm film={project.media.film} name={project.name} glow={showcase.filmGlow ?? ""} beamFrom="var(--show-accent-2)" beamTo="var(--show-accent)" duration={9} />
          </div>
        )}
        <div className="grid items-center gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
          <div className="space-y-4">
            {project.summary.map((p, i) => (
              <p key={i} className="leading-relaxed text-(--show-text)/85">
                <Prose text={p} />
              </p>
            ))}
            <Link href={`/projects/${project.slug}`} data-track={`cta.building:${project.slug}`} className={interactiveHoverClass(undefined, true)}>
              <InteractiveHoverContent filled>{home.readCaseStudy}</InteractiveHoverContent>
            </Link>
          </div>
          {shot && showcase && (
            <div className="overflow-x-auto pb-1">
              <ShowcaseShot item={shot} showcase={showcase} />
            </div>
          )}
        </div>
        <div data-section="numbers">
          <ShowcaseNumbers numbers={project.numbers.slice(0, 8)} />
        </div>
      </div>
    </section>
  );
}

/** Keep the horror trailer on demand. The other portfolio films autoplay muted. */
export function HotelFeature() {
  const { slug, name, media } = sumrakHotel;
  const film = media.film!;
  return (
    <section
      id={slug}
      data-section="sumrak-hotel"
      aria-labelledby="hotel-feature-title"
      className="dark wa-stage grid scroll-mt-24 items-center gap-6 p-4 sm:gap-8 sm:p-8 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]"
    >
      <div className="min-w-0">
        <ArticleVideo item={film} name={name} className="aspect-video border-[#735437]">
          <track kind="captions" src="/sumrak-hotel/trailer.en.vtt" srcLang="en" label="English" />
          <track kind="captions" src="/sumrak-hotel/trailer.ru.vtt" srcLang="ru" label="Русский" />
          <track kind="chapters" src="/sumrak-hotel/chapters.vtt" srcLang="en" label="Floors" />
        </ArticleVideo>
      </div>
      <div className="space-y-4">
        <p className="text-sm font-semibold tracking-wide text-[#edbf7d]">Gameplay trailer · 2:18</p>
        <h2 id="hotel-feature-title" className="text-3xl font-bold tracking-tight text-[#fff3dc] sm:text-4xl">
          <Link href={`/projects/${slug}`} data-track="card.project:sumrak-hotel" className="hover:underline">{name}</Link>
        </h2>
        <p className="max-w-lg text-pretty leading-relaxed text-(--show-text)/85">
          I turned my Russian practice into a horror FPS. The lift hasn’t worked in thirty years. Listen to the guests, find the keys and climb 15 floors to the helicopter.
        </p>
        <Link href={`/projects/${slug}`} data-track="cta.game:sumrak-hotel" className="inline-flex min-h-11 items-center gap-2 font-semibold text-[#edbf7d] underline-offset-4 hover:underline">
          Explore the hotel <ArrowUpRight aria-hidden className="size-5" />
        </Link>
        <p className="text-sm text-(--show-text)/70">Game coming soon. The trailer contains sudden scares, flashing lights and loud sounds.</p>
      </div>
    </section>
  );
}

/** One flagship: its film (or still), name, tagline and link, under a spotlight in its own colour. */
export function FlagshipCard({ project }: { project: Project }) {
  const showcase = showcases[project.slug];
  const brand = showcase ? `wa-show-${showcase.brand}` : "wa-show-winapps";
  const film = project.media.film;
  return (
    <MagicCard className={cn(brand, "dark wa-stage flex h-full flex-col gap-5 p-5 sm:p-6")} color="var(--show-accent)" wash="14%">
      {film && (
        <div className={cn("mx-auto w-full", film.height > film.width && "max-w-[280px]")}>
          {showcase ? (
            <GlowFilm film={film} name={project.name} glow={showcase.filmGlow ?? ""} beamFrom="var(--show-lamp)" beamTo="var(--show-accent)" duration={14} />
          ) : (
            <GlowFilm film={film} name={project.name} glow={FILM_GLOW[project.slug] ?? film.poster ?? ""} beamFrom="var(--show-lamp)" beamTo="var(--show-accent-2)" duration={14} />
          )}
        </div>
      )}
      <div className="flex flex-1 flex-col gap-3">
        <h3 className="text-2xl font-bold tracking-[-0.02em] text-(--show-text)">{project.displayName ?? project.name}</h3>
        <p className="flex-1 text-(--show-text)/80">{project.tagline}</p>
        <Link href={`/projects/${project.slug}`} data-track={`cta.flagship:${project.slug}`} className={cn(interactiveHoverClass("self-start"), "dark")}>
          <InteractiveHoverContent>{labels.viewProject}</InteractiveHoverContent>
        </Link>
      </div>
    </MagicCard>
  );
}

export function HomeFlagships({ projects }: { projects: Project[] }) {
  return (
    <section data-section="flagships" aria-labelledby="home-flagships" className="space-y-6">
      <HomeHeading id="home-flagships">{home.flagshipHeading}</HomeHeading>
      <ul className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {projects.map((p) => (
          <li key={p.slug}>
            <FlagshipCard project={p} />
          </li>
        ))}
      </ul>
    </section>
  );
}

/**
 * Work history as a timeline: a dated rail on the left, each role a row with its logo,
 * company, title, dates and one-line summary. The rail's dot glows for the current roles.
 */
export function HomeWork({ entries }: { entries: Experience[] }) {
  return (
    <section id="work" data-section="work" aria-labelledby="home-work" className="scroll-mt-24 space-y-6">
      <HomeHeading id="home-work">{home.workHeading}</HomeHeading>
      <ol className="relative space-y-3 border-l border-border pl-6 sm:pl-8">
        {entries.map((e) => (
          <li key={e.slug} className="relative">
            <span
              aria-hidden="true"
              className={cn(
                "absolute top-7 -left-[29px] size-2.5 rounded-full border-2 border-background sm:-left-[37px]",
                e.end === null ? "bg-(--show-accent) shadow-[0_0_0_4px_rgb(var(--show-accent-rgb)/0.2)]" : "bg-muted-foreground/50"
              )}
            />
            <MagicCard className="rounded-xl border bg-card" color="var(--show-accent)" wash="8%" gradientSize={380}>
              <Link href={`/portfolio/${e.slug}`} data-track={`card.role:${e.slug}`} className="group flex items-start gap-4 p-4 outline-none focus-visible:ring-2 focus-visible:ring-(--show-accent) sm:p-5">
                {e.logo ? (
                  <Image src={e.logo.src} alt="" width={48} height={48} className="size-12 shrink-0 rounded-full bg-white object-contain" />
                ) : (
                  <span className="size-12 shrink-0" />
                )}
                <span className="min-w-0 flex-1 space-y-1">
                  <span className="flex flex-wrap items-baseline justify-between gap-x-4">
                    <span className="text-lg font-semibold">{e.company}</span>
                    <span className="text-sm text-muted-foreground tabular-nums">
                      <DateRange start={e.start} end={e.end} />
                    </span>
                  </span>
                  <span className="block text-sm text-muted-foreground">
                    {e.title}, {labels.employment[e.employment].toLowerCase()}
                  </span>
                  <span className="block pt-1">{e.summary}</span>
                </span>
                <ArrowUpRight aria-hidden className="size-5 shrink-0 text-muted-foreground transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-(--show-ink)" />
                <span className="sr-only">{labels.viewRole}</span>
              </Link>
            </MagicCard>
          </li>
        ))}
      </ol>
    </section>
  );
}

/** Standard and archive projects: a dense grid of quiet spotlight cards. */
export function HomeMoreProjects({ projects, headingId = "home-more" }: { projects: Project[]; headingId?: string }) {
  return (
    <section data-section="more-projects" aria-labelledby={headingId} className="space-y-6">
      <HomeHeading id={headingId}>{home.moreProjectsHeading}</HomeHeading>
      <MoreProjectsGrid projects={projects} />
    </section>
  );
}

export function MoreProjectsGrid({ projects }: { projects: Project[] }) {
  return (
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {projects.map((p) => {
          const archive = p.tier === "archive";
          const external = p.links.find((l) => l.external);
          const banner = p.media.banner ?? p.media.hero;
          const body = (
            <>
              {banner && banner.width > banner.height && !archive && (
                <Image src={banner.src} alt="" width={banner.width} height={banner.height} sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" className="mb-1 w-full rounded-md border" />
              )}
              <span className="flex items-start justify-between gap-3">
                <span className="text-lg font-semibold">{p.displayName ?? p.name}</span>
                <ArrowUpRight aria-hidden className="mt-1 size-4 shrink-0 text-muted-foreground transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-(--show-ink)" />
              </span>
              <span className="block flex-1 text-sm text-muted-foreground">{p.tagline}</span>
              <span className="text-sm font-semibold text-(--show-ink)">
                {archive ? (external?.href.includes("github.com") ? labels.source : labels.liveSite) : labels.viewProject}
                {p.status === "archived" && <span className="ml-2 font-normal text-muted-foreground">({labels.archived})</span>}
              </span>
            </>
          );
          const cls = "group flex h-full flex-col gap-2 p-4 outline-none focus-visible:ring-2 focus-visible:ring-(--show-accent)";
          return (
            <li key={p.slug}>
              <MagicCard className="h-full rounded-xl border bg-card" color="var(--show-accent)" wash="8%">
                {archive ? (
                  external ? (
                    <TrackedLink href={external.href} trackLabel={`${p.name}: ${external.label}`} track={`card.project:${p.slug}`} target="_blank" rel="noopener noreferrer" className={cls}>
                      {body}
                    </TrackedLink>
                  ) : (
                    <div className={cls}>{body}</div>
                  )
                ) : (
                  <Link href={`/projects/${p.slug}`} data-track={`card.project:${p.slug}`} className={cls}>
                    {body}
                  </Link>
                )}
              </MagicCard>
            </li>
          );
        })}
      </ul>
  );
}

/** Writing: a ruled list, newest first as content orders it, with the publisher and month. */
export function HomeWriting({ posts }: { posts: BlogPost[] }) {
  return (
    <section data-section="writing" aria-labelledby="home-writing" className="space-y-6">
      <HomeHeading id="home-writing">{home.blogHeading}</HomeHeading>
      <ul className="divide-y divide-border border-y border-border">
        {posts.map((post) => {
          const cls = `${linkClass} font-semibold group-hover:underline`;
          return (
            <li key={post.href} className="group flex flex-col gap-1 py-3 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
              {post.kind === "internal" ? (
                <TrackedNavLink href={post.href} source="home_writing" className={cls}>
                  {post.title}
                </TrackedNavLink>
              ) : (
                <TrackedLink href={post.href} track={`post:${slug(post.title)}`} target="_blank" rel="noopener noreferrer" className={cls}>
                  {post.title}
                </TrackedLink>
              )}
              <span className="shrink-0 text-sm text-muted-foreground tabular-nums">
                {post.publisher}, {formatYearMonth(post.date)}
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/** Skills: one Marquee row per group (Backend, Frontend, Mobile), alternating direction. */
export function HomeSkills({ skills }: { skills: Profile["skills"] }) {
  return (
    <section data-section="skills" aria-labelledby="home-skills" className="space-y-6">
      <HomeHeading id="home-skills">{home.skillsHeading}</HomeHeading>
      <div className="space-y-5">
        {skills.map((group, i) => (
          <div key={group.group} className="grid items-center gap-3 sm:grid-cols-[7rem_minmax(0,1fr)]">
            <h3 className="text-lg font-semibold">{group.group}</h3>
            <Marquee as="ul" pauseOnHover track={`marquee.skills:${group.group.toLowerCase()}`} reverse={i % 2 === 1} repeat={3} duration={`${group.items.length * 3.2}s`} gap="0.75rem" className="wa-marquee-fade">
              {group.items.map((item) => (
                <li key={item.name} className="flex shrink-0 items-center gap-2 rounded-full border bg-card py-1.5 pr-4 pl-1.5 text-sm font-medium">
                  <span className="relative size-7 overflow-hidden rounded-full bg-white">
                    <Image src={item.icon} alt="" fill sizes="28px" className="object-contain p-0.5" />
                  </span>
                  {item.name}
                </li>
              ))}
            </Marquee>
          </div>
        ))}
      </div>
    </section>
  );
}
