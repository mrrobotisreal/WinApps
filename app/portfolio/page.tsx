import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import Layout from "@/components/layout";
import { LightRays } from "@/components/magicui/light-rays";
import { MagicCard } from "@/components/magicui/magic-card";
import { Marquee } from "@/components/magicui/marquee";
import { ScrollProgress } from "@/components/magicui/scroll-progress";
import { AnalyticsPageView, DateRange, PageHeader } from "@/components/site";
import { experience } from "@/content/experience";
import { site } from "@/content/site";
import { generateMetadata as createMetadata } from "@/lib/metadata";
import { cn } from "@/lib/utils";

const { pages, labels } = site.copy;

export const metadata = createMetadata({
  title: pages.portfolio.title,
  description: pages.portfolio.description,
  path: "portfolio",
});

/** One stop on the timeline: the role's banner, company, title, dates and summary, under a spotlight. */
function Role({ e, featured }: { e: (typeof experience)[number]; featured: boolean }) {
  return (
    <MagicCard className={cn("rounded-xl border bg-card", featured && "border-(--show-accent)/50")} color="var(--show-accent)" wash={featured ? "12%" : "8%"} gradientSize={420}>
      <Link href={`/portfolio/${e.slug}`} data-track={`card.role:${e.slug}`} className="group block outline-none focus-visible:ring-2 focus-visible:ring-(--show-accent)">
        {e.banner && (
          <Image
            src={e.banner.src}
            alt=""
            width={e.banner.width}
            height={e.banner.height}
            sizes="(min-width: 1024px) 800px, 100vw"
            className="aspect-[5/1] w-full rounded-t-xl border-b object-cover"
          />
        )}
        <div className="flex items-start gap-4 p-4 sm:p-5">
          {e.logo && <Image src={e.logo.src} alt="" width={48} height={48} className="size-12 shrink-0 rounded-full bg-white object-contain" />}
          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4">
              <h2 className="text-xl font-semibold">{e.company}</h2>
              <span className="text-sm text-muted-foreground tabular-nums">
                <DateRange start={e.start} end={e.end} />
              </span>
            </div>
            <p className="text-sm text-muted-foreground">
              {e.title}, {labels.employment[e.employment].toLowerCase()}
            </p>
            <p className="pt-1">{e.summary}</p>
            <ul className="flex flex-wrap gap-1.5 pt-2">
              {e.tech.slice(0, 6).map((t) => (
                <li key={t} className="rounded-full border px-2.5 py-0.5 text-xs text-muted-foreground">
                  {t}
                </li>
              ))}
            </ul>
          </div>
          <ArrowUpRight aria-hidden className="size-5 shrink-0 text-muted-foreground transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-(--show-ink)" />
          <span className="sr-only">{labels.viewRole}</span>
        </div>
      </Link>
    </MagicCard>
  );
}

/**
 * /portfolio (work history) in the WinApps showcase language: a dark title stage with every
 * employer's logo drifting past in a Marquee, then the roles as a timeline (featured first,
 * as before) whose rail dot glows for current roles.
 */
export default function PortfolioPage() {
  const ordered = [...experience].sort((a, b) => Number(b.featured) - Number(a.featured) || a.order - b.order);
  const logos = experience.filter((e, i, all) => e.logo && all.findIndex((x) => x.company === e.company) === i);
  return (
    <Layout>
      <AnalyticsPageView pageName="Portfolio" />
      <div className="wa-show-winapps wa-motion-always">
        <ScrollProgress />
        <div className="container mx-auto space-y-12 px-4 py-8">
          <PageHeader crumbs={[{ label: pages.portfolio.title }]} />
          <section data-section="hero" aria-labelledby="portfolio-title" className="dark wa-stage wa-stage-hero -mt-6 space-y-8 px-5 py-12 text-center sm:px-10 sm:py-14">
            <LightRays count={5} color="rgb(167 139 250 / 0.16)" speed={17} blur={44} length="80%" seed={27} />
            <div>
              <h1 id="portfolio-title" className="text-4xl font-bold tracking-[-0.025em] text-(--show-text) sm:text-6xl">
                {pages.portfolio.title}
              </h1>
              <p className="mx-auto mt-4 max-w-xl text-lg text-(--show-text)/80">{pages.portfolio.intro}</p>
            </div>
            <Marquee as="ul" repeat={4} duration="30s" gap="2.5rem" className="wa-marquee-fade">
              {logos.map((e) => (
                <li key={e.company} className="flex shrink-0 items-center gap-3 text-(--show-text)/85">
                  <Image src={e.logo!.src} alt="" width={36} height={36} className="size-9 rounded-full bg-white object-contain" />
                  <span className="font-semibold whitespace-nowrap">{e.company}</span>
                </li>
              ))}
            </Marquee>
          </section>

          <ol data-section="roles" className="relative mx-auto max-w-4xl space-y-5 border-l border-border pl-6 sm:pl-8">
            {ordered.map((e) => (
              <li key={e.slug} className="relative">
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute top-8 -left-[29px] size-2.5 rounded-full border-2 border-background sm:-left-[37px]",
                    e.end === null ? "bg-(--show-accent) shadow-[0_0_0_4px_rgb(var(--show-accent-rgb)/0.2)]" : "bg-muted-foreground/50"
                  )}
                />
                <Role e={e} featured={e.featured} />
              </li>
            ))}
          </ol>
        </div>
      </div>
    </Layout>
  );
}
