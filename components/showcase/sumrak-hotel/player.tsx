"use client";

import { createContext, useContext, useEffect, useRef, useState, type ReactNode, type SyntheticEvent } from "react";
import { Download, Pause, Play, RotateCcw, X } from "lucide-react";
import { hotel } from "@/content/sumrak-hotel";
import { filmDialogue, hotelStops } from "@/content/sumrak-hotel-guide";
import styles from "./hotel.module.css";

const chapters = [
  { time: 0, name: "Arrival" },
  ...hotelStops.map(({ name, time }, index) => ({ time, name: index < 15 ? `${index + 1}. ${name}` : name })),
  { time: 130.5, name: "Coming soon" },
];
const movies = {
  trailer: {
    ...hotel.film,
    label: "Sumrak Hotel gameplay trailer",
    download: "Sumrak-Hotel.mp4",
    chapters,
  },
  graphics: {
    ...hotel.reel,
    label: "Sumrak Hotel graphics reel",
    download: "Stone-and-Brass.mp4",
    chapters: [
      { time: 0, name: "The lobby" },
      { time: 4, name: "Reception" },
      { time: 6, name: "The register" },
      { time: 8, name: "Wall lights" },
      { time: 10, name: "The stairs" },
      { time: 13.5, name: "The chandelier" },
      { time: 16, name: "The clock" },
      { time: 20, name: "The gallery" },
      { time: 24, name: "The lyre" },
      { time: 26, name: "The bells" },
      { time: 28, name: "The eclipse" },
      { time: 32, name: "Coming soon" },
    ],
  },
};

type Movie = keyof typeof movies;

function clock(seconds: number) {
  return `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;
}

type Playback = {
  watch: (seconds: number, kind: Movie) => void;
  focusMedia: (media?: HTMLMediaElement) => void;
};

const MediaContext = createContext<Playback | null>(null);

export function useHotelMedia() {
  const media = useContext(MediaContext);
  if (!media) throw new Error("Hotel playback needs the shared player.");
  return media;
}

/** Keep the trailer, spoken lines and creature sounds on a single audio channel. */
export function HotelPlayer({ children }: { children: ReactNode }) {
  const playing = useRef<HTMLMediaElement | undefined>(undefined);
  const dialog = useRef<HTMLDialogElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const captionLanguage = useRef<string | undefined>(undefined);
  const [kind, setKind] = useState<Movie>("trailer");
  const film = movies[kind];
  const [chapter, setChapter] = useState(0);
  const [line, setLine] = useState<(typeof filmDialogue)[number]>();
  const [failed, setFailed] = useState(false);

  function focusMedia(media?: HTMLMediaElement) {
    if (media !== playing.current) playing.current?.pause();
    playing.current = media;
  }

  useEffect(() => () => focusMedia(), []);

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
    // Clear the previous film's visible cue before replacing its tracks.
    if (kind !== target) {
      const selected = Array.from(player.textTracks).find((track) => track.kind === "captions" && track.mode === "showing");
      captionLanguage.current = selected?.language ?? "";
      if (selected) selected.mode = "disabled";
    }
    // Start from the user gesture, including on iOS. Neither film loads on page arrival.
    const movie = movies[target];
    if (player.getAttribute("src") !== movie.src || player.error) {
      player.poster = movie.poster;
      player.src = movie.src;
    }
    setKind(target);
    setFailed(false);
    setChapter(seconds);
    setLine(undefined);
    player.currentTime = seconds;
    void player.play().catch(() => {
      // Native controls remain usable if the browser requires a second gesture.
      if (player.error) setFailed(true);
    });
  }

  function updateChapter({ currentTarget }: SyntheticEvent<HTMLVideoElement>) {
    const seconds = currentTarget.currentTime;
    const item = film.chapters.findLast(({ time }) => time <= seconds + 0.01);
    setChapter(item?.time ?? 0);
    if (kind === "trailer") {
      setLine(filmDialogue.find(({ start, end }) => seconds >= start && seconds < end));
    }
  }

  function close() {
    video.current?.pause();
    dialog.current?.close();
  }

  return (
    <MediaContext.Provider value={{ watch, focusMedia }}>
      {children}
      <dialog
        aria-labelledby="hotel-film-title"
        className={styles.screen}
        ref={dialog}
        onCancel={() => video.current?.pause()}
        onClose={(event) => {
          if (!event.currentTarget.open) video.current?.pause();
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) close();
        }}
      >
        <div className={styles.cinema}>
          <header>
            <h2 id="hotel-film-title">{film.title}</h2>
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
            onError={() => setFailed(true)}
          >
            <track key={`${kind}-en`} kind="captions" src={`/sumrak-hotel/${kind}.en.vtt`} srcLang="en" label="English" />
            <track key={`${kind}-ru`} kind="captions" src={`/sumrak-hotel/${kind}.ru.vtt`} srcLang="ru" label="Русский" />
            {kind === "trailer" && <track kind="chapters" src="/sumrak-hotel/chapters.vtt" srcLang="en" label="Floors" />}
          </video>
          {failed && (
            <p role="alert">The film couldn’t play here. Try the MP4 download or reopen the film to try again.</p>
          )}
          <footer>
            <select aria-label="Jump to a chapter" value={chapter} onChange={(event) => watch(Number(event.target.value), kind)}>
              {film.chapters.map(({ time, name }) => (
                <option value={time} key={time}>{clock(time)} · {name}</option>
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
        {kind === "trailer" && (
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

export function Watch({ at, label = "Watch trailer", reel = false }: { at?: number; label?: string; reel?: boolean }) {
  const { watch } = useHotelMedia();
  const kind = reel ? "graphics" : "trailer";
  const film = movies[kind];
  return (
    <a
      href={at === undefined ? film.src : `${film.src}#t=${at}`}
      aria-haspopup="dialog"
      data-track={at === undefined ? `hotel.${kind}` : "hotel.chapter"}
      className={reel ? styles.reel : at === undefined ? styles.watch : styles.cue}
      onClick={(event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        if (typeof HTMLDialogElement === "undefined" || !HTMLDialogElement.prototype.showModal) return;
        event.preventDefault();
        watch(at ?? 0, kind);
      }}
    >
      <Play size={at === undefined ? 19 : 15} fill="currentColor" aria-hidden />
      <span>{label}</span>
      <span className={styles.clock}>{clock(at ?? film.seconds)}</span>
    </a>
  );
}

type SampleProps = {
  src: string;
  label: string;
  className: string;
  children?: ReactNode;
  onStart?: () => void;
  onProgress?: (ms: number) => void;
};

export function Sample({ src, label, className, children, onStart, onProgress }: SampleProps) {
  const { focusMedia } = useHotelMedia();
  const audio = useRef<HTMLAudioElement>(null);
  const frame = useRef<number>(0);
  const [active, setActive] = useState(false);
  const [failed, setFailed] = useState(false);

  function progress() {
    const player = audio.current;
    if (!player || !onProgress || player.paused) return;
    onProgress(player.currentTime * 1000);
    frame.current = requestAnimationFrame(progress);
  }

  function stop() {
    cancelAnimationFrame(frame.current);
    setActive(false);
    onProgress?.(-1);
  }

  function toggle() {
    const player = audio.current;
    if (!player) return;
    if (!player.paused) {
      player.pause();
      return;
    }
    focusMedia(player);
    onStart?.();
    // Some mobile browsers fetch audio even with preload="none".
    if (player.getAttribute("src") !== src || player.error) player.src = src;
    setFailed(false);
    void player.play().catch((error: Error) => {
      if (error.name !== "AbortError") setFailed(true);
    });
  }

  return (
    <>
      <button
        className={className}
        data-track="hotel.audio"
        type="button"
        aria-label={`${label}, ${active ? "pause" : "play"}`}
        onClick={toggle}
      >
        {children}
        <span className={styles.soundIcon}>
          {active ? <Pause size={17} fill="currentColor" aria-hidden /> : <Play size={17} fill="currentColor" aria-hidden />}
        </span>
      </button>
      <audio
        ref={audio}
        preload="none"
        onPlaying={() => {
          setActive(true);
          cancelAnimationFrame(frame.current);
          progress();
        }}
        onPause={stop}
        onEnded={stop}
      />
      {failed && <span role="alert" className={styles.error}>Audio unavailable. <a href={src}>Open clip</a></span>}
    </>
  );
}
