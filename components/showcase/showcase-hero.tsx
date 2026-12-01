import Image from "next/image";
import type { CSSProperties, ReactNode } from "react";
import { Backlight } from "@/components/magicui/backlight";
import { BorderBeam } from "@/components/magicui/border-beam";
import { LightRays } from "@/components/magicui/light-rays";
import { WordRotate } from "@/components/magicui/word-rotate";
import { DateRange, LaunchFilm } from "@/components/site";
import type { Project } from "@/content/schema";
import type { Showcase } from "@/content/showcase";
import { cn } from "@/lib/utils";

const rise = (ms: number) => ({ "--rise-delay": `${ms}ms` }) as CSSProperties;

/**
 * MM162: the showcase hero, a dark stage in the product's own brand. The one authored moment of
 * each page lives here:
 *  - Сумрак: the icon's glow breathes in moonlit mist (Light Rays), the «Сумрак» wordmark in
 *    Rubik Wet Paint rises like the app's splash, a line of what it teaches burns in word by
 *    word (Word Rotate), and the launch film sits in its own backlight with a slow ember beam.
 *  - Media Manipulator: the title is revealed by the compare slider's teal wipe, left to right,
 *    the verbs of its first sentence rotate on a damped spring, and the launch film glows with
 *    a coral-to-teal Border Beam.
 */
export function ShowcaseHero({
  project,
  showcase,
  title,
  below,
}: {
  project: Project;
  showcase: Showcase;
  title: string;
  /** Rendered under the tagline (the MM jobs counter). */
  below?: ReactNode;
}) {
  const sumrak = showcase.brand === "sumrak";
  const creatv = showcase.brand === "creatv";
  const film = project.media.film;
  const banner = !film ? project.media.banner : undefined;
  const { rotate } = showcase;

  return (
    <section data-section="hero" className="dark wa-stage wa-stage-hero px-4 pt-10 pb-6 sm:px-8 sm:pt-14 sm:pb-10" aria-labelledby="showcase-title">
      <LightRays
        count={sumrak ? 6 : 7}
        color={
          sumrak
            ? "rgb(232 69 47 / 0.22)"
            : creatv
              ? "rgb(130 54 236 / 0.22)"
              : showcase.brand === "winapps"
                ? "rgb(167 139 250 / 0.18)"
                : "rgb(255 107 74 / 0.16)"
        }
        speed={sumrak ? 16 : 11}
        blur={sumrak ? 42 : 34}
        length="70%"
        seed={sumrak ? 11 : 5}
      />

      <div className="relative mx-auto flex max-w-3xl flex-col items-center text-center">
        {showcase.icon && (
        <div className="relative mb-5">
          <span
            aria-hidden="true"
            className={cn("absolute -inset-6 rounded-full blur-2xl", sumrak && "wa-breathe")}
            style={{ background: "radial-gradient(circle, rgb(var(--show-accent-rgb) / 0.55), transparent 70%)" }}
          />
          <Image
            src={showcase.icon.src}
            alt=""
            width={showcase.icon.size}
            height={showcase.icon.size}
            priority
            className={cn("relative rounded-[22%]", sumrak ? "wa-rise" : "")}
            style={sumrak ? rise(0) : undefined}
          />
        </div>
        )}
        {sumrak ? (
          <h1 id="showcase-title" className="wa-rise flex flex-col items-center gap-1" style={rise(120)}>
            <span lang="ru" className="wa-wordmark text-6xl leading-none sm:text-8xl">
              Сумрак
            </span>
            <span className="text-lg font-medium tracking-wide text-(--show-muted)">(Sumrak)</span>
          </h1>
        ) : (
          <h1 id="showcase-title" className="relative text-4xl font-bold tracking-[-0.025em] text-(--show-text) sm:text-6xl">
            <span className="wa-wipe inline-block">{title}</span>
            <span className="wa-wipe-line" aria-hidden="true" />
          </h1>
        )}

        <p className={cn("mt-5 max-w-2xl text-lg text-(--show-text)/85 sm:text-xl", sumrak && "wa-rise")} style={sumrak ? rise(320) : undefined}>
          {project.tagline}
        </p>

        {below}

        {rotate && (
        <p className={cn("mt-5 text-base text-(--show-muted) sm:text-lg", sumrak && "wa-rise")} style={sumrak ? rise(480) : undefined}>
          <span className="sr-only">{rotate.srText}</span>
          <span aria-hidden="true">
            {rotate.lead && <>{rotate.lead} </>}
            {/* Сумрак's phrase gets its own line, centred; MM's verb hugs the words after it. */}
            {sumrak && <br />}
            <WordRotate
              words={rotate.words}
              burn={sumrak}
              align={sumrak ? "center" : "end"}
              duration={sumrak ? 3200 : 1800}
              className={cn("font-semibold", sumrak ? "text-(--show-text)" : "text-(--show-accent)")}
            />
            {rotate.tail && <> {rotate.tail}</>}
          </span>
        </p>
        )}

        <p className="mt-3 text-sm text-(--show-muted)">
          {project.role} · <DateRange start={project.start} end={project.end} />
        </p>
      </div>

      {banner && (
        <div className="relative mx-auto mt-8 w-full max-w-5xl sm:mt-10">
          <Backlight blur={34} saturate={2} className="pointer-events-none absolute inset-0 opacity-60" contentClassName="absolute inset-[6%]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={banner.src} alt="" className="size-full object-cover" />
          </Backlight>
          <div className="relative overflow-hidden rounded-xl">
            <Image src={banner.src} alt={banner.alt} width={banner.width} height={banner.height} priority sizes="(min-width: 1280px) 1024px, 100vw" className="w-full" />
            <BorderBeam size={130} duration={12} borderWidth={2} colorFrom="var(--show-accent)" colorTo="var(--show-lamp)" />
          </div>
        </div>
      )}

      {film && showcase.filmGlow && (
        <div className={cn("relative mx-auto mt-8 w-full sm:mt-10", film.height > film.width ? "max-w-sm" : "max-w-5xl")}>
          <Backlight
            blur={sumrak ? 46 : 38}
            saturate={sumrak ? 2.2 : 2.6}
            className="pointer-events-none absolute inset-0 opacity-70"
            contentClassName="absolute inset-[4%]"
          >
            {/* A 160 px copy of the poster: the glow is the film's own colour, for under 2 KB. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={showcase.filmGlow} alt="" className="size-full object-cover" />
          </Backlight>
          <div className="relative rounded-lg">
            <LaunchFilm film={film} name={project.name} priority />
            <BorderBeam
              size={sumrak ? 140 : 120}
              duration={sumrak ? 14 : 8}
              colorFrom={sumrak ? "var(--show-lamp)" : "var(--show-accent-2)"}
              colorTo="var(--show-accent)"
              borderWidth={2}
            />
          </div>
        </div>
      )}
    </section>
  );
}
