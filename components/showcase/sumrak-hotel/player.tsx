"use client";

import { useRef, useState, type ReactNode } from "react";
import { Pause, Play } from "lucide-react";
import { hotel } from "@/content/sumrak-hotel";
import { filmDialogue, hotelStops } from "@/content/sumrak-hotel-guide";
import { filmTime } from "@/content/games";
import { FilmLink, GameCinema, useGameMedia } from "../game-cinema";
import styles from "./hotel.module.css";

const chapters = [
  { time: 0, name: "If the bell rings" },
  ...hotelStops.map(({ name, time }, index) => ({ time, name: index < 15 ? `${index + 1}. ${name}` : name })),
  { time: 130.5, name: "Play now" },
];
const movies = {
  trailer: {
    ...hotel.film,
    label: "Sumrak Hotel gameplay trailer",
    download: "Sumrak-Hotel-The-Fourteenth-Bell.mp4",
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
      { time: 32, name: "Play now" },
    ],
  },
};

export function HotelPlayer({ children }: { children: ReactNode }) {
  return (
    <GameCinema game="sumrak-hotel" trailer={movies.trailer} graphics={movies.graphics} dialogue={filmDialogue}>
      {children}
    </GameCinema>
  );
}

export function Watch({ at, label = "Watch trailer", reel = false }: { at?: number; label?: string; reel?: boolean }) {
  const kind = reel ? "graphics" : "trailer";
  const film = movies[kind];
  return (
    <FilmLink
      src={film.src}
      at={at}
      reel={reel}
      track={at === undefined ? `hotel.${kind}` : "hotel.chapter"}
      className={reel ? styles.reel : at === undefined ? styles.watch : styles.cue}
    >
      <Play size={at === undefined ? 19 : 15} fill="currentColor" aria-hidden />
      <span>{label}</span>
      <span className={styles.clock}>{filmTime(at ?? film.seconds)}</span>
    </FilmLink>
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
  const { focusMedia } = useGameMedia();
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
