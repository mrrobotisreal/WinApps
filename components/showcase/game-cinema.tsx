"use client";

import { createContext, useContext, useEffect, useRef, useState, type ReactNode, type SyntheticEvent } from "react";
import { Download, RotateCcw, X } from "lucide-react";
import { filmTime, type GameSlug } from "@/content/games";
import { FilmTracks } from "./film-tracks";
import styles from "./game-cinema.module.css";

type Film = {
  title: string;
  src: string;
  poster: string;
  label: string;
  download: string;
  chapters: { time: number; name: string }[];
};

type Line = { start: number; end: number; voice: { ru: string; en: string } };
type Movie = "trailer" | "graphics";
type CinemaProps = {
  game: GameSlug;
  trailer: Film;
  graphics?: Film;
  dialogue?: Line[];
  children: ReactNode;
};

type Playback = {
  screenOpen: boolean;
  watch: (seconds: number, kind: Movie) => void;
  focusMedia: (media?: HTMLMediaElement) => void;
};

const MediaContext = createContext<Playback | null>(null);

export function useGameMedia() {
  const media = useContext(MediaContext);
  if (!media) throw new Error("Film controls need a GameCinema.");
  return media;
}

// On an initial chapter jump WebKit can present a frame from the opening before
// the requested scene. Keep the screen dark until that scene reaches the display.
function revealAtCue(video: HTMLVideoElement, seconds: number) {
  if (!seconds || !video.requestVideoFrameCallback) return;
  video.dataset.cuePending = "";
  let frame = video.requestVideoFrameCallback(check);
  const timeout = window.setTimeout(reveal, 1800);
  function check(_: number, { mediaTime }: VideoFrameCallbackMetadata) {
    if (mediaTime >= seconds - 0.08) reveal();
    else frame = video.requestVideoFrameCallback(check);
  }
  function reveal() {
    window.clearTimeout(timeout);
    video.cancelVideoFrameCallback(frame);
    delete video.dataset.cuePending;
  }
  return reveal;
}

/** A single screen and audio channel for each game’s films and samples. */
export function GameCinema({ game, trailer, graphics, dialogue, children }: CinemaProps) {
  const playing = useRef<HTMLMediaElement | undefined>(undefined);
  const dialog = useRef<HTMLDialogElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const releaseCue = useRef<(() => void) | undefined>(undefined);
  const captionLanguage = useRef<string | undefined>(undefined);
  const [screenOpen, setScreenOpen] = useState(false);
  const [kind, setKind] = useState<Movie>("trailer");
  const film = kind === "graphics" && graphics ? graphics : trailer;
  const titleId = `${game}-film-title`;
  const [chapter, setChapter] = useState(0);
  const [line, setLine] = useState<Line>();
  const [failed, setFailed] = useState(false);

  function focusMedia(media?: HTMLMediaElement) {
    if (media !== playing.current) playing.current?.pause();
    playing.current = media;
  }

  useEffect(() => () => {
    releaseCue.current?.();
    focusMedia();
  }, []);

  // Some browsers select a default track after the new sources are mounted.
  function restoreCaptions({ currentTarget }: SyntheticEvent<HTMLVideoElement>) {
    if (captionLanguage.current === undefined) return;
    for (const track of Array.from(currentTarget.textTracks)) {
      if (track.kind === "captions") {
        track.mode = track.language === captionLanguage.current ? "showing" : "disabled";
      }
    }
    captionLanguage.current = undefined;
  }

  function watch(seconds: number, target: Movie) {
    const player = video.current;
    if (!player || !dialog.current) return;
    focusMedia(player);
    if (!dialog.current.open) dialog.current.showModal();
    setScreenOpen(true);
    // Clear the previous film's visible cue before replacing its tracks.
    if (kind !== target) {
      const selected = Array.from(player.textTracks).find((track) => track.kind === "captions" && track.mode === "showing");
      captionLanguage.current = selected?.language ?? "";
      if (selected) selected.mode = "disabled";
    }
    // Start from the user gesture, including on iOS. Neither film loads on page arrival.
    const movie = target === "graphics" && graphics ? graphics : trailer;
    releaseCue.current?.();
    if (player.getAttribute("src") !== movie.src || player.error) {
      player.poster = movie.poster;
      player.src = movie.src;
      releaseCue.current = revealAtCue(player, seconds);
    }
    setKind(target);
    setFailed(false);
    setChapter(movie.chapters.findLast(({ time }) => time <= seconds + 0.01)?.time ?? 0);
    setLine(undefined);
    player.currentTime = seconds;
    void player.play().catch(() => {
      // Native controls remain usable if the browser requires a second gesture.
      if (player.paused) releaseCue.current?.();
      if (player.error) setFailed(true);
    });
  }

  function updateChapter({ currentTarget }: SyntheticEvent<HTMLVideoElement>) {
    const seconds = currentTarget.currentTime;
    const item = film.chapters.findLast(({ time }) => time <= seconds + 0.01);
    setChapter(item?.time ?? 0);
    if (kind === "trailer") {
      setLine(dialogue?.find(({ start, end }) => seconds >= start && seconds < end));
    }
  }

  function close() {
    video.current?.pause();
    dialog.current?.close();
  }

  return (
    <MediaContext.Provider value={{ watch, focusMedia, screenOpen }}>
      {children}
      <dialog
        aria-labelledby={titleId}
        className={styles.screen}
        ref={dialog}
        onCancel={() => video.current?.pause()}
        onClose={(event) => {
          if (!event.currentTarget.open) {
            video.current?.pause();
            setScreenOpen(false);
          }
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) close();
        }}
      >
        <div className={styles.cinema}>
          <header>
            <h2 id={titleId}>{film.title}</h2>
            <button type="button" aria-label={kind === "trailer" ? "Close trailer" : "Close graphics reel"} onClick={close}>
              <X aria-hidden />
            </button>
          </header>
          <video
            ref={video}
            aria-label={film.label}
            playsInline
            controls
            width={1920}
            height={1080}
            preload="none"
            onLoadedMetadata={restoreCaptions}
            onTimeUpdate={updateChapter}
            onSeeked={updateChapter}
            onPause={() => releaseCue.current?.()}
            onError={() => { releaseCue.current?.(); setFailed(true); }}
          >
            <FilmTracks game={game} reel={kind === "graphics"} />
          </video>
          {failed && (
            <p role="alert">The film couldn’t play here. Try the MP4 download or reopen the film to try again.</p>
          )}
          <footer>
            <select aria-label="Jump to a chapter" value={chapter} onChange={(event) => watch(Number(event.target.value), kind)}>
              {film.chapters.map(({ time, name }) => (
                <option value={time} key={time}>{filmTime(time)} · {name}</option>
              ))}
            </select>
            <button type="button" aria-label={kind === "trailer" ? "Restart trailer" : "Restart graphics reel"} title="Restart" onClick={() => watch(0, kind)}>
              <RotateCcw aria-hidden size={19} />
            </button>
            <a download={film.download} href={film.src} aria-label={`Download ${film.title} MP4`} title="Download MP4">
              <Download aria-hidden size={20} />
            </a>
          </footer>
        </div>
        {kind === "trailer" && dialogue && (
          <div className={styles.radioCaption}>
            {line && !failed && (
              <>
                <p lang="ru">{line.voice.ru}</p>
                <p>{line.voice.en}</p>
              </>
            )}
          </div>
        )}
      </dialog>
    </MediaContext.Provider>
  );
}

/** Links also work without scripts, in a new tab and on browsers without native dialogs. */
export function FilmLink({ src, at, reel = false, track, className, children }: {
  src: string;
  at?: number;
  reel?: boolean;
  track: string;
  className: string;
  children: ReactNode;
}) {
  const { watch } = useGameMedia();
  return (
    <a
      href={at === undefined ? src : `${src}#t=${at}`}
      aria-haspopup="dialog"
      data-track={track}
      className={className}
      onClick={(event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        if (typeof HTMLDialogElement === "undefined" || !HTMLDialogElement.prototype.showModal) return;
        event.preventDefault();
        watch(at ?? 0, reel ? "graphics" : "trailer");
      }}
    >
      {children}
    </a>
  );
}
