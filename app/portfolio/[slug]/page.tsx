import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import Layout from "@/components/layout";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Backlight } from "@/components/magicui/backlight";
import { BorderBeam } from "@/components/magicui/border-beam";
import { LightRays } from "@/components/magicui/light-rays";
import { MagicCard } from "@/components/magicui/magic-card";
import { ScrollProgress } from "@/components/magicui/scroll-progress";
import { ShowcaseLinks } from "@/components/showcase/showcase-links";
import { ShowcaseSections } from "@/components/showcase/showcase-sections";
import { ShowcaseTech } from "@/components/showcase/showcase-tech";
import { AnalyticsPageView, DateRange, JsonLd, PageHeader } from "@/components/site";
import type { Showcase } from "@/content/showcase";
import { cn } from "@/lib/utils";
import { experience } from "@/content/experience";
import type { Experience } from "@/content/schema";
import { site } from "@/content/site";
import { generateMetadata as createMetadata } from "@/lib/metadata";
import { experienceBreadcrumb } from "@/lib/structured-data";

const { labels, pages } = site.copy;

/** Role pages use the showcase body (sections, links, tech) in WinApps' palette; their media has no lens. */
const ROLE_SHOWCASE: Showcase = {
  brand: "mm",
  filmGlow: "",
  rotate: { lead: "", words: [], srText: "" },
  frame: "browser",
  zoomSrc: () => null,
};

type Params = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return experience.map((e) => ({ slug: e.slug }));
}

export async function generateMetadata({ params }: Params) {
  const { slug } = await params;
  const entry = experience.find((e) => e.slug === slug);
  if (!entry) return {};
  return createMetadata({
    title: `${entry.title}, ${entry.company}`,
    description: entry.summary.slice(0, 160),
    path: `portfolio/${entry.slug}`,
    generatedImage: true,
  });
}

export default async function ExperiencePage({ params }: Params) {
  const { slug } = await params;
  const index = experience.findIndex((e) => e.slug === slug);
  if (index < 0) notFound();
  const entry = experience[index];
  const prev = experience[index - 1];
  const next = experience[index + 1];

  return (
    <Layout>
      <AnalyticsPageView pageName={`portfolio_${entry.slug}`} />
      <JsonLd data={experienceBreadcrumb(entry, pages.portfolio.title, labels.home)} />
      <div className="wa-show-winapps wa-motion-always">
        <ScrollProgress />
        <div className="container mx-auto space-y-12 px-4 py-8">
          <PageHeader crumbs={[{ label: pages.portfolio.title, href: "/portfolio" }, { label: entry.company }]} />
          <RoleHero entry={entry} />
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_16rem]">
            <div className="min-w-0 space-y-12">
              <section data-section="highlights" aria-labelledby="role-highlights" className="space-y-5">
                <h2 id="role-highlights" className="text-2xl font-bold tracking-[-0.02em] sm:text-3xl">
                  {labels.highlights}
                </h2>
                <ul className="grid gap-4 md:grid-cols-2">
                  {entry.highlights.map((h, i) => (
                    <li key={i}>
                      <MagicCard className="h-full rounded-xl border bg-card p-4 sm:p-5" color="var(--show-accent)" wash="8%">
                        <p className="flex gap-3 leading-relaxed">
                          <span aria-hidden="true" className="mt-[0.55em] size-1.5 shrink-0 rounded-full bg-(--show-accent)" />
                          <span>{h}</span>
                        </p>
                      </MagicCard>
                    </li>
                  ))}
                </ul>
              </section>
              <ShowcaseSections sections={entry.sections} showcase={ROLE_SHOWCASE} />
              <ShowcaseTech tech={entry.tech} heading={labels.tech} />
              {entry.links.length > 0 && (
                <div data-section="links">
                  <ShowcaseLinks links={entry.links} />
                </div>
              )}
            </div>
            {entry.sections.length > 1 && (
              <nav aria-label={entry.company} data-section="toc" className="hidden lg:block">
                <ol className="sticky top-28 space-y-1 border-l border-border pl-4 text-sm">
                  <li>
                    <a href="#role-highlights" data-track="toc:highlights" className="block py-1 text-muted-foreground hover:text-(--show-ink)">
                      {labels.highlights}
                    </a>
                  </li>
                  {entry.sections.map((sec) => (
                    <li key={sec.id}>
                      <a href={`#${sec.id}`} data-track={`toc:${sec.id}`} className="block py-1 text-muted-foreground hover:text-(--show-ink)">
                        {sec.heading}
                      </a>
                    </li>
                  ))}
                </ol>
              </nav>
            )}
          </div>
          <nav aria-label={pages.portfolio.title} data-section="neighbours" className="grid gap-4 sm:grid-cols-2">
            {prev ? <NeighbourLink entry={prev} direction="prev" /> : <span />}
            {next && <NeighbourLink entry={next} direction="next" />}
          </nav>
        </div>
      </div>
    </Layout>
  );
}

/** Prev/next link as a spotlight card; the start year tells two roles at the same company apart. */
function NeighbourLink({ entry, direction }: { entry: Experience; direction: "prev" | "next" }) {
  const label = `${entry.shortName} (${entry.start.slice(0, 4)})`;
  const Icon = direction === "prev" ? ArrowLeft : ArrowRight;
  return (
    <MagicCard className={cn("rounded-xl border bg-card", direction === "next" && "sm:col-start-2")} color="var(--show-accent)" wash="8%">
      <Link
        href={`/portfolio/${entry.slug}`}
        data-track={`nav.role_${direction}:${entry.slug}`}
        className={cn(
          "group flex items-center gap-3 p-4 font-semibold outline-none focus-visible:ring-2 focus-visible:ring-(--show-accent)",
          direction === "next" && "justify-end text-right"
        )}
      >
        {direction === "prev" && <Icon aria-hidden className="size-4 shrink-0 transition-transform duration-300 group-hover:-translate-x-1" />}
        <span>
          <span className="block text-xs font-normal text-muted-foreground">{entry.title}</span>
          {label}
        </span>
        {direction === "next" && <Icon aria-hidden className="size-4 shrink-0 transition-transform duration-300 group-hover:translate-x-1" />}
      </Link>
    </MagicCard>
  );
}

/** The role's banner under its own Backlight with a Border Beam, then logo, title, dates and summary. */
function RoleHero({ entry }: { entry: Experience }) {
  return (
    <section data-section="hero" aria-labelledby="role-title" className="dark wa-stage wa-stage-hero -mt-6 space-y-8 px-5 py-8 sm:px-10 sm:py-12">
      <LightRays count={5} color="rgb(167 139 250 / 0.14)" speed={17} blur={44} length="75%" seed={entry.order * 7} />
      {entry.banner && (
        <div className="relative mx-auto max-w-5xl">
          <Backlight blur={34} saturate={2} className="pointer-events-none absolute inset-0 opacity-60" contentClassName="absolute inset-[6%]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={entry.banner.src} alt="" className="size-full object-cover" />
          </Backlight>
          <div className="relative overflow-hidden rounded-xl">
            <Image
              src={entry.banner.src}
              alt={entry.banner.alt}
              width={entry.banner.width}
              height={entry.banner.height}
              priority
              sizes="(min-width: 1280px) 1024px, 100vw"
              className="w-full"
            />
            <BorderBeam size={130} duration={12} borderWidth={2} colorFrom="var(--show-accent)" colorTo="var(--show-lamp)" />
          </div>
        </div>
      )}
      <div className="mx-auto flex max-w-4xl flex-col items-center gap-5 text-center sm:flex-row sm:text-left">
        {entry.logo && (
          <Image src={entry.logo.src} alt={entry.logo.alt} width={72} height={72} className="size-16 shrink-0 rounded-full bg-white object-contain sm:size-18" />
        )}
        <div className="min-w-0 flex-1 space-y-1">
          <h1 id="role-title" className="text-3xl font-bold tracking-[-0.025em] text-(--show-text) sm:text-4xl">
            {entry.company}
          </h1>
          <p className="text-lg text-(--show-text)/85">{entry.title}</p>
          <p className="text-(--show-muted) tabular-nums">
            <DateRange start={entry.start} end={entry.end} />, {labels.employment[entry.employment].toLowerCase()}
          </p>
        </div>
      </div>
      <p className="mx-auto max-w-4xl text-lg leading-relaxed text-(--show-text)/85">{entry.summary}</p>
    </section>
  );
}
