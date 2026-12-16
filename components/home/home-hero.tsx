import Image from "next/image";
import { Mail, Play } from "lucide-react";
import { LightRays } from "@/components/magicui/light-rays";
import { OrbitingCircles } from "@/components/magicui/orbiting-circles";
import { WordRotate } from "@/components/magicui/word-rotate";
import { InteractiveHoverContent, interactiveHoverClass } from "@/components/magicui/interactive-hover-button";
import { ResumeButtons } from "@/components/resume-buttons";
import { GradientHeading, TrackedLink } from "@/components/site";
import { profile } from "@/content/profile";
import { site } from "@/content/site";
import { SocialDock } from "./social-dock";

const { home, labels } = site.copy;

/** The disciplines the bio names ("works across mobile, web, and backend systems"). */
const ACROSS = ["mobile apps", "the web", "backend systems"];

/** Skill logos for the two orbits: one of each, no repeats. */
function orbitSkills() {
  const seen = new Set<string>();
  const all = profile.skills.flatMap((g) => g.items).filter((s) => !seen.has(s.name) && seen.add(s.name));
  return { inner: all.slice(0, 7), outer: all.slice(7, 19) };
}

function Logo({ src }: { src: string }) {
  return (
    <span className="grid size-full place-items-center rounded-full border border-white/15 bg-white p-1.5 shadow-[0_4px_12px_-4px_rgb(0_0_0/0.6)]">
      <Image src={src} alt="" width={28} height={28} className="size-full object-contain" />
    </span>
  );
}

/**
 * The home hero: a dark stage in WinApps' own ribbon colours. The copy is left-aligned beside
 * the one moving thing on the page, the WinApps mark with the real skill logos orbiting it
 * (Magic UI Orbiting Circles), under slow Light Rays. Same CTAs, links and tracking as before;
 * the social links are a Magic UI Dock.
 */
export function HomeHero({ buildingHref }: { buildingHref: string }) {
  const { inner, outer } = orbitSkills();
  return (
    <section data-section="hero" aria-labelledby="home-name" className="dark wa-stage wa-stage-hero px-5 py-10 sm:px-10 sm:py-14 lg:px-14">
      <LightRays count={6} color="rgb(167 139 250 / 0.16)" speed={18} blur={44} length="80%" seed={3} />
      <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)]">
        <div className="space-y-6 text-center lg:text-left">
          <div className="space-y-3">
            <p className="text-xl text-(--show-muted)">{home.greeting}</p>
            <div id="home-name">
              <GradientHeading text={profile.name} className="tracking-[-0.025em] md:text-7xl" />
            </div>
            <p className="text-2xl font-semibold text-(--show-text)">{profile.title}</p>
            <p className="text-lg text-(--show-muted)">
              <span className="sr-only">Working across mobile apps, the web and backend systems.</span>
              <span aria-hidden="true">
                Working across <WordRotate words={ACROSS} duration={2400} align="start" className="font-semibold text-(--show-accent-2)" />
              </span>
            </p>
          </div>
          <p className="mx-auto max-w-[60ch] text-lg leading-relaxed text-(--show-text)/80 lg:mx-0">{profile.positioning}</p>
          <ul className="flex flex-wrap justify-center gap-3 lg:justify-start">
            <li>
              <TrackedLink href={`mailto:${profile.email}`} trackLabel="hero_email" track="cta.hero:email" className={interactiveHoverClass(undefined, true)}>
                <InteractiveHoverContent filled icon={<Mail className="size-4 shrink-0" />}>
                  {home.ctaEmail}
                </InteractiveHoverContent>
              </TrackedLink>
            </li>
            <li>
              <TrackedLink href={profile.resume.pdf} kind="resume" track="cta.hero:resume" download className={interactiveHoverClass()}>
                <InteractiveHoverContent>{home.ctaResume}</InteractiveHoverContent>
              </TrackedLink>
            </li>
            <li>
              <a href={buildingHref} data-track="cta.hero:building" className={interactiveHoverClass()}>
                <InteractiveHoverContent>{home.ctaBuilding}</InteractiveHoverContent>
              </a>
            </li>
          </ul>
          <div className="flex flex-col items-center gap-4 lg:items-start">
            <SocialDock links={profile.socials} className="lg:mx-0" />
            <ResumeButtons pdfLabel={labels.resumePdf} docxLabel={labels.resumeDocx} />
          </div>
        </div>

        <div className="flex min-w-0 flex-col items-center gap-5">
          <div className="flex flex-wrap items-center justify-center gap-x-3 text-[13px] font-semibold sm:gap-x-5 sm:text-sm underline-offset-4">
            <a href="#sicilia" data-track="cta.hero:sicilia" className="inline-flex min-h-11 items-center gap-1.5 text-[#89e3d2] hover:underline">
              <Play aria-hidden className="size-3.5 fill-current" /> Sicilia trailer
            </a>
            <a href="#sumrak-hotel" data-track="cta.hero:sumrak-hotel" className="inline-flex min-h-11 items-center gap-1.5 text-[#edbf7d] hover:underline">
              <Play aria-hidden className="size-3.5 fill-current" /> Sumrak Hotel trailer
            </a>
          </div>
          <div aria-hidden="true" className="wa-orbit-stage relative mx-auto grid h-[300px] w-full max-w-[460px] place-items-center sm:h-[440px]">
            <span className="absolute size-40 rounded-full bg-[radial-gradient(circle,rgb(251_146_60/0.35),rgb(167_139_250/0.18)_45%,transparent_70%)] blur-2xl" />
            <Image src="/winapps-icon-320.webp" alt="" width={160} height={160} priority className="relative size-28 sm:size-40" />
            <OrbitingCircles radius={120} duration={28} iconSize={42}>
              {inner.map((s) => (
                <Logo key={s.name} src={s.icon} />
              ))}
            </OrbitingCircles>
            <OrbitingCircles radius={200} duration={46} iconSize={38} reverse>
              {outer.map((s) => (
                <Logo key={s.name} src={s.icon} />
              ))}
            </OrbitingCircles>
          </div>
        </div>
      </div>
    </section>
  );
}
