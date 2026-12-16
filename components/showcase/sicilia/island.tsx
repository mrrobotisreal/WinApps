"use client";

import Image from "next/image";
import { LightRays } from "@/components/magicui/light-rays";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { ArrowLeft, ArrowRight, Pause, Play } from "lucide-react";
import { filmTime } from "@/content/games";
import { island, places } from "@/content/sicilia";
import { FilmLink, useGameMedia } from "../game-cinema";
import { GameStill } from "../game-still";
import styles from "./sicilia.module.css";

/** Keep the first frame visible until the drive really starts, even if autoplay is blocked. */
export function Coast() {
  const video = useRef<HTMLVideoElement>(null);
  const { screenOpen } = useGameMedia();
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const requested = useRef<boolean>(undefined);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    const player = video.current!;
    const lessMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const { connection } = navigator as Navigator & { connection?: { saveData?: boolean } };
    let inView = false;
    const sync = () => {
      const enabled = requested.current ?? !(lessMotion.matches || connection?.saveData);
      if (enabled && inView && !document.hidden && !screenOpen) {
        if (!player.getAttribute("src")) player.src = "/sicilia/coast.mp4";
        void player.play().catch(() => { /* A browser can require an explicit tap. */ });
      } else {
        player.pause();
      }
    };
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      sync();
    });
    observer.observe(player.parentElement!);
    lessMotion.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      observer.disconnect();
      lessMotion.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
      player.pause();
    };
  }, [screenOpen]);

  function toggle() {
    const player = video.current!;
    requested.current = player.paused;
    if (!player.paused) return player.pause();
    // Keep the explicit play call inside the user gesture for mobile browsers.
    if (!player.getAttribute("src")) player.src = "/sicilia/coast.mp4";
    void player.play().catch(() => { /* The poster and trailer remain available. */ });
  }

  return (
    <>
      <div className={styles.coast} aria-hidden="true">
        <Image src="/sicilia/coast.jpg" alt="" fill priority unoptimized />
        <video
          ref={video}
          preload="none"
          width={1920}
          height={1080}
          loop
          muted
          playsInline
          disablePictureInPicture
          onPlaying={() => { setStarted(true); setPlaying(true); }}
          onPause={() => setPlaying(false)}
          onError={() => setFailed(true)}
          hidden={!started || failed}
        />
        {playing && (
          <LightRays count={4} color="rgb(255 215 141 / 0.19)" speed={17} blur={36} length="64%" seed={7} className="z-0 motion-reduce:hidden" />
        )}
      </div>
      {!failed && (
        <button type="button" className={styles.motion} onClick={toggle} aria-label={playing ? "Pause coastal drive" : "Play coastal drive"}>
          {playing ? <Pause aria-hidden size={18} fill="currentColor" /> : <Play aria-hidden size={18} fill="currentColor" />}
        </button>
      )}
    </>
  );
}

// Coordinates in the cropped in-game chart. Nearby scenes share their destination pin.
const pins = [
  { label: "Nazaré", x: 10.7, y: 78.2, scenes: ["norte", "swing"] },
  { label: "Balestrate", x: 24.7, y: 78.4, scenes: ["balestrate"] },
  { label: "Terrasini", x: 42.9, y: 73.6, scenes: ["terrasini"] },
  { label: "Segesta", x: 42.1, y: 57.4, scenes: ["segesta"] },
  { label: "Etna", x: 21.8, y: 19.2, scenes: ["etna"] },
  { label: "Airport", x: 62.8, y: 74.6, scenes: ["airfield", "dive"] },
  { label: "Palermo", x: 91.9, y: 74.5, scenes: ["palermo", "streets"] },
];

export function Atlas() {
  const [index, setIndex] = useState(0);
  const controls = useRef<HTMLDivElement>(null);
  const place = places[index];

  function visit(id: string) {
    setIndex(places.findIndex((scene) => scene.id === id));
    const bar = controls.current;
    if (!bar) return;
    // Keep the map on screen when it fits. Reveal the new scene if it's below the fold.
    const room = window.innerHeight - bar.getBoundingClientRect().bottom;
    if (room < Math.min(380, window.innerHeight / 2)) {
      bar.scrollIntoView({ block: "start", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
    }
  }

  return (
    <section className={styles.atlas} id="island" data-section="island" aria-labelledby="island-title">
      <div className={styles.shell}>
        <div className={styles.mapHeading}>
          <h2 id="island-title">Around the island</h2>
          <p>Pick a place on the game map or choose one of ten scenes from the trailer.</p>
        </div>
        <div className={styles.map} role="group" aria-label="Game map destinations">
          <Image src="/sicilia/isola.jpg" width={2400} height={914} unoptimized alt="The game’s fictional coast from Nazaré in the west to Palermo in the east, with a winding road up Etna." />
          {pins.map(({ x, y, label, scenes }) => (
            <button
              type="button"
              key={label}
              style={{ "--x": x + "%", "--y": y + "%" } as CSSProperties}
              className={styles.pin}
              aria-pressed={scenes.includes(place.id)}
              aria-controls="island-scene"
              onClick={() => visit(scenes[0])}
            >
              <span>{label}</span>
            </button>
          ))}
        </div>
        <div className={styles.navigator} ref={controls}>
          <button type="button" aria-label="Previous scene" onClick={() => setIndex((index + places.length - 1) % places.length)}>
            <ArrowLeft size={21} aria-hidden />
          </button>
          <select aria-label="Choose a scene" value={index} onChange={(event) => setIndex(Number(event.target.value))}>
            {places.map(({ name, id }, i) => <option value={i} key={id}>{name}</option>)}
          </select>
          <span>{index + 1} / {places.length}</span>
          <button type="button" aria-label="Next scene" onClick={() => setIndex((index + 1) % places.length)}>
            <ArrowRight size={21} aria-hidden />
          </button>
        </div>
        <div className={styles.scene} id="island-scene">
          <GameStill
            key={place.id}
            className={styles.frame}
            src={`/sicilia/places/${place.id}.jpg`}
            width={1536}
            height={864}
            alt={place.alt}
          />
          <div>
            <div aria-live="polite" aria-atomic="true">
              <h3>{place.name}</h3>
              <p className={styles.region}>{place.region}</p>
              <p>{place.story}</p>
              <p className={styles.hint}>{place.tip}</p>
            </div>
            <FilmLink className={styles.link} track="sicilia.chapter" src={island.film.src} at={place.time}>
              <Play aria-hidden size={16} fill="currentColor" /> Watch this scene <span>{filmTime(place.time)}</span>
            </FilmLink>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Soundtrack() {
  const { focusMedia } = useGameMedia();
  return (
    <audio
      controls
      src="/sicilia/theme.m4a"
      aria-label={`Listen to ${island.score}, the Sicilia trailer score`}
      preload="none"
      onPlay={(event) => focusMedia(event.currentTarget)}
    />
  );
}
