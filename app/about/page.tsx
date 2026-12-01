import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import Layout from "@/components/layout";
import { Portrait } from "@/components/about/portrait";
import { SocialDock } from "@/components/home/social-dock";
import { LightRays } from "@/components/magicui/light-rays";
import { MagicCard } from "@/components/magicui/magic-card";
import { ScrollProgress } from "@/components/magicui/scroll-progress";
import { WordRotate } from "@/components/magicui/word-rotate";
import { InteractiveHoverContent, interactiveHoverClass } from "@/components/magicui/interactive-hover-button";
import { AnalyticsPageView, DateRange, JsonLd, PageHeader, Prose, TrackedLink } from "@/components/site";
import { experience } from "@/content/experience";
import { profile } from "@/content/profile";
import { site } from "@/content/site";
import { generateMetadata as createMetadata } from "@/lib/metadata";
import { breadcrumbLd, personLd } from "@/lib/structured-data";
import { cn } from "@/lib/utils";

const { labels, pages, home } = site.copy;

export const metadata = createMetadata({
  title: pages.about.title,
  description: pages.about.description,
  path: "about",
});

/** The disciplines the bio names ("works across mobile, web, and backend systems"). */
const ACROSS = ["mobile apps", "the web", "backend systems"];

function Panel({ id, title, children, className }: { id: string; title: string; children: React.ReactNode; className?: string }) {
  return (
    <MagicCard data-section={id} className={cn("rounded-xl border bg-card p-5 sm:p-6", className)} color="var(--show-accent)" wash="8%" gradientSize={360}>
      <h2 className="mb-4 text-xl font-semibold tracking-[-0.01em]">{title}</h2>
      {children}
    </MagicCard>
  );
}

/**
 * /about in the WinApps showcase language: a dark stage with the backlit portrait (the page's
 * focal moment), the bio beside it, then experience as a dated timeline and the smaller facts
 * under quiet spotlights. Same content, links and structured data as before.
 */
export default function AboutPage() {
  return (
    <Layout>
      <AnalyticsPageView pageName="About" />
      <JsonLd
        data={[
          personLd(profile),
          breadcrumbLd([
            { name: labels.home, path: "/" },
            { name: pages.about.title, path: "/about" },
          ]),
        ]}
      />
      <div className="wa-show-winapps wa-motion-always">
        <ScrollProgress />
        <div className="container mx-auto space-y-12 px-4 py-8">
          <PageHeader crumbs={[{ label: pages.about.title }]} />
          <section data-section="hero" aria-labelledby="about-title" className="dark wa-stage wa-stage-hero -mt-6 px-5 py-10 sm:px-10 sm:py-14">
            <LightRays count={5} color="rgb(251 146 60 / 0.14)" speed={18} blur={44} length="75%" seed={9} />
            <div className="grid items-center gap-10 md:grid-cols-[auto_minmax(0,1fr)]">
              <div className="mx-auto">
                <Portrait alt={profile.name} />
              </div>
              <div className="space-y-4 text-center md:text-left">
                <h1 id="about-title" className="text-4xl font-bold tracking-[-0.025em] text-(--show-text) sm:text-5xl">
                  {pages.about.title}
                </h1>
                <p className="text-xl text-(--show-text)/85">{pages.about.intro}</p>
                <p className="text-lg text-(--show-muted)">
                  <span className="sr-only">Working across mobile apps, the web and backend systems.</span>
                  <span aria-hidden="true">
                    Working across <WordRotate words={ACROSS} duration={2400} align="start" className="font-semibold text-(--show-accent-2)" />
                  </span>
                </p>
                <ul className="flex flex-wrap justify-center gap-3 pt-2 md:justify-start">
                  <li>
                    <TrackedLink href={`mailto:${profile.email}`} trackLabel="about_email" track="cta.about:email" className={interactiveHoverClass(undefined, true)}>
                      <InteractiveHoverContent filled>{home.ctaEmail}</InteractiveHoverContent>
                    </TrackedLink>
                  </li>
                  <li>
                    <TrackedLink href={profile.resume.pdf} kind="resume" track="cta.about:resume" download className={interactiveHoverClass()}>
                      <InteractiveHoverContent>{home.ctaResume}</InteractiveHoverContent>
                    </TrackedLink>
                  </li>
                </ul>
                <div className="flex justify-center pt-2 md:justify-start">
                  <SocialDock links={profile.socials} className="md:mx-0" />
                </div>
              </div>
            </div>
          </section>

          <div data-section="bio" className="mx-auto max-w-[68ch] space-y-5">
            {profile.bio.map((p, i) => (
              <p key={i} className={cn("leading-relaxed", i === 0 ? "text-xl" : "text-lg text-muted-foreground")}>
                <Prose text={p} />
              </p>
            ))}
          </div>

          <div className="grid gap-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
            <Panel id="experience" title={labels.experience}>
              <ol className="relative space-y-1 border-l border-border pl-5">
                {experience.map((e) => (
                  <li key={e.slug} className="relative">
                    <span
                      aria-hidden="true"
                      className={cn(
                        "absolute top-4 -left-[25px] size-2.5 rounded-full border-2 border-card",
                        e.end === null ? "bg-(--show-accent) shadow-[0_0_0_4px_rgb(var(--show-accent-rgb)/0.2)]" : "bg-muted-foreground/50"
                      )}
                    />
                    <Link href={`/portfolio/${e.slug}`} data-track={`card.role:${e.slug}`} className="group flex items-start justify-between gap-3 rounded-lg px-2 py-2 hover:bg-muted/60 focus-visible:outline-2 focus-visible:outline-(--show-accent)">
                      <span>
                        <span className="block font-semibold group-hover:text-(--show-ink)">
                          {e.title}, {e.company}
                        </span>
                        <span className="block text-sm text-muted-foreground tabular-nums">
                          <DateRange start={e.start} end={e.end} />, {labels.employment[e.employment].toLowerCase()}
                        </span>
                      </span>
                      <ArrowUpRight aria-hidden className="mt-1 size-4 shrink-0 text-muted-foreground transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-(--show-ink)" />
                    </Link>
                  </li>
                ))}
              </ol>
            </Panel>
            <div className="space-y-6">
              <Panel id="education" title={labels.education}>
                <ul className="space-y-3">
                  {profile.education.map((ed) => (
                    <li key={ed.school}>
                      <p className="font-semibold">
                        {ed.school}, {ed.credential}
                      </p>
                      {(ed.dates || ed.note) && (
                        <p className="text-sm text-muted-foreground">
                          {ed.dates && <DateRange start={ed.dates.start} end={ed.dates.end} />}
                          {ed.dates && ed.note && ". "}
                          {ed.note}
                        </p>
                      )}
                    </li>
                  ))}
                </ul>
              </Panel>
              <Panel id="languages" title={labels.languages}>
                <ul className="flex flex-wrap gap-2">
                  {profile.languages.map((l) => (
                    <li key={l.name} className="rounded-full border bg-background px-3 py-1.5 text-sm">
                      <span className="font-semibold">{l.name}</span> <span className="text-muted-foreground">{l.level}</span>
                    </li>
                  ))}
                </ul>
              </Panel>
              <Panel id="personal" title={labels.personal}>
                <ul className="space-y-2 text-muted-foreground">
                  {profile.personal.map((p, i) => (
                    <li key={i} className="flex gap-3">
                      <span aria-hidden="true" className="mt-[0.6em] size-1.5 shrink-0 rounded-full bg-(--show-accent)" />
                      <span>{p}</span>
                    </li>
                  ))}
                </ul>
              </Panel>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
