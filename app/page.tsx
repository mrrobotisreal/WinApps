import { GameFilms } from "@/components/home/game-films";
import { isGame } from "@/content/games";
import Layout from "@/components/layout";
import { HomeHero } from "@/components/home/home-hero";
import { GlowFilm } from "@/components/home/home-film";
import { HomeBuilding, HomeFlagships, HomeMoreProjects, HomeSkills, HomeWork, HomeWriting } from "@/components/home/home-sections";
import { ScrollProgress } from "@/components/magicui/scroll-progress";
import { AnalyticsPageView, JsonLd, PromoSlot } from "@/components/site";
import { blog } from "@/content/blog";
import { experience } from "@/content/experience";
import { profile } from "@/content/profile";
import { projects, projectsByTier } from "@/content/projects";
import { site } from "@/content/site";
import { personLd } from "@/lib/structured-data";
import { generateMetadata as createMetadata } from "@/lib/metadata";

const { home, pages } = site.copy;

export const metadata = createMetadata({
  title: pages.home.title,
  description: pages.home.description,
  absoluteTitle: true,
});

/**
 * The home page in WinApps' own showcase language (`.wa-show-winapps`: the icon's orange, teal
 * and purple). One orchestrated moment, the hero's orbit; everything else answers the pointer.
 * Animations run regardless of OS Reduce Motion (`.wa-motion-always`; Mitch, 2026-11-28).
 */
export default function Home() {
  const hero = projectsByTier("hero")[0];
  const flagships = projectsByTier("flagship");
  const more = projects.filter((p) => (p.tier === "standard" || p.tier === "archive") && !isGame(p.slug));

  return (
    <Layout>
      <AnalyticsPageView pageName="Home" />
      <JsonLd data={personLd(profile)} />
      <div className="wa-show-winapps wa-motion-always">
        <ScrollProgress />
        <div className="container mx-auto space-y-16 px-4 py-8 sm:space-y-20">
          <div className="space-y-8">
            <HomeHero buildingHref="#sicilia" />
            {/* The WinApps promo leads; Media Manipulator's own film plays once, in its section below. */}
            <div data-section="film" className="mx-auto max-w-4xl">
              <GlowFilm film={home.promoFilm} name="WinApps" glow="/winapps-promo-glow.webp" priority beamFrom="var(--show-accent-2)" beamTo="var(--show-lamp)" duration={13} />
            </div>
          </div>
          <GameFilms />
          <div data-section="promo-top">
            <PromoSlot id="home-top" page="home" />
          </div>
          <HomeBuilding project={hero} />
          <HomeFlagships projects={flagships} />
          <HomeWork entries={experience} />
          <HomeMoreProjects projects={more} />
          <HomeWriting posts={blog} />
          <HomeSkills skills={profile.skills} />
          <div data-section="promo-bottom">
            <PromoSlot id="home-bottom" page="home" />
          </div>
        </div>
      </div>
    </Layout>
  );
}
