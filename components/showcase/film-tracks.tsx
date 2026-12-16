import { captionLanguages, type GameSlug } from "@/content/games";

export function FilmTracks({ game, reel = false }: { game: GameSlug; reel?: boolean }) {
  const kind = reel ? "graphics" : "trailer";
  return (
    <>
      {Object.entries(captionLanguages[game]).map(([lang, label]) => (
        <track key={`${kind}-${lang}`} kind="captions" src={`/${game}/${kind}.${lang}.vtt`} srcLang={lang} label={label} />
      ))}
      {!reel && <track kind="chapters" src={`/${game}/chapters.vtt`} srcLang="en" label={game === "sicilia" ? "Scenes" : "Floors"} />}
    </>
  );
}
