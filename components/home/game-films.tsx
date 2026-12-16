import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { filmTime, type GameSlug } from "@/content/games";
import { island } from "@/content/sicilia";
import { hotel } from "@/content/sumrak-hotel";
import { getProject } from "@/content/projects";
import { ArticleVideo } from "@/components/site/article-video";
import { FilmTracks } from "@/components/showcase/film-tracks";
import { InteractiveHoverContent, interactiveHoverClass } from "@/components/magicui/interactive-hover-button";
import { FilmFrame } from "./home-film";
import { HomeHeading } from "./home-sections";

const features = [
  {
    slug: "sicilia", game: island,
    story: "I built an island from the places Alina and I love. Drive across Sicily, skydive together and take a jet ski out at Nazaré, where we got engaged.",
    action: "Explore Sicilia",
    color: "text-[#89e3d2]",
    palette: "[--show-bg:#081d22] [--show-fill:#8de4d0] [--show-accent-2:#ffdf9e]",
  },
  {
    slug: "sumrak-hotel", game: hotel,
    story: "My Russian practice turned into a horror FPS. Listen to the guests, find the keys and climb 15 floors to the helicopter.",
    action: "Explore the hotel",
    color: "text-[#edbf7d]",
    palette: "[--show-bg:#160f0f] [--show-fill:#edbf7d] [--show-accent-2:#fff3dc]",
  },
] satisfies { slug: GameSlug; game: typeof island | typeof hotel; story: string; action: string; color: string; palette: string }[];

/** Real players in the initial HTML. Only the posters load before a visitor chooses a film. */
export function GameFilms() {
  return (
    <section id="game-trailers" data-game-films="" aria-labelledby="game-films" className="scroll-mt-24 space-y-6">
      <HomeHeading id="game-films">Game trailers</HomeHeading>
      <div className="grid gap-6 lg:grid-cols-2">
        {features.map(({ slug, game, story, action, color, palette }) => {
          const project = getProject(slug)!;
          const film = project.media.film!;
          const href = `/projects/${slug}`;
          return (
            <article
              key={slug}
              id={slug}
              data-section={slug}
              aria-labelledby={`${slug}-feature-title`}
              className={`flex min-w-0 scroll-mt-24 flex-col [--show-on-fill:#0b1114] ${palette}`}
            >
              <FilmFrame
                card
                glow={`/${slug}/glow.webp`}
                beamFrom={slug === "sicilia" ? "#ffe1a4" : "#e04b34"}
                beamTo="var(--show-fill)"
                duration={slug === "sicilia" ? 11 : 15}
              >
                <ArticleVideo item={film} name={project.name} exclusive className="aspect-video rounded-none border-0">
                  <FilmTracks game={slug} />
                </ArticleVideo>
                <div className="flex flex-1 flex-col gap-3 px-5 pt-5 pb-4 sm:px-7 sm:pt-6 sm:pb-5">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                    <h3 id={`${slug}-feature-title`} className="text-3xl font-bold tracking-tight">
                      <Link href={href} data-track={`card.project:${slug}`} className="hover:underline">{project.name}</Link>
                    </h3>
                    <p className={`text-sm font-medium tabular-nums ${color}`}>{game.film.title} · {filmTime(game.film.seconds)}</p>
                  </div>
                  <p className="max-w-[64ch] text-pretty leading-relaxed text-(--show-text)/90">{story}</p>
                  {slug === "sumrak-hotel" && (
                    <p className="text-sm text-(--show-text)/75">Contains sudden scares, flashing lights and loud sounds.</p>
                  )}
                  <div className={`mt-auto flex flex-wrap items-center justify-between gap-x-3 pt-2 text-sm font-semibold underline-offset-4 sm:text-base ${color}`}>
                    <Link href={href} data-track={`cta.game:${slug}`} className="inline-flex min-h-11 items-center gap-1.5 hover:underline">
                      {action} <ArrowRight size={18} aria-hidden />
                    </Link>
                    <a href={game.url} data-track={`game.play:${slug}`} className={interactiveHoverClass("px-3.5 sm:px-5", true)} aria-label={`Play ${project.name} now`}>
                      <InteractiveHoverContent filled icon={<ArrowUpRight size={16} aria-hidden />}>Play now</InteractiveHoverContent>
                    </a>
                  </div>
                </div>
              </FilmFrame>
            </article>
          );
        })}
      </div>
    </section>
  );
}
