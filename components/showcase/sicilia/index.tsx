import Image from "next/image";
import { ArrowDown, ArrowUpRight, ChevronDown, Gamepad2, Images, Play } from "lucide-react";
import { filmTime } from "@/content/games";
import { island, islandChapters, islandKeys } from "@/content/sicilia";
import { FilmLink, GameCinema } from "../game-cinema";
import { Atlas, Coast, Soundtrack } from "./island";
import { GameStill } from "../game-still";
import styles from "./sicilia.module.css";

const trailer = {
  ...island.film,
  label: "Sicilia gameplay trailer",
  download: "Sicilia-The-Long-Way-Home.mp4",
  chapters: islandChapters,
};

function PlayGame() {
  return (
    <a className={styles.play} href={island.url} data-track="game.play:sicilia">
      <Gamepad2 size={23} aria-hidden /> Play Sicilia
    </a>
  );
}

function Opening() {
  return (
    <header className={styles.opening} data-section="hero" aria-labelledby="sicilia-title">
      <Coast />
      <div className={styles.lead}>
        <Image src="/sicilia/cala.svg" width={88} height={77} alt="" priority unoptimized />
        <h1 id="sicilia-title" lang="it">Sicilia</h1>
        <p>An open-world road trip through the places Alina and I love in Sicily and Portugal.</p>
        <div className={styles.actions}>
          <PlayGame />
          <FilmLink src={trailer.src} track="sicilia.trailer" className={styles.watch}>
            <Play size={17} fill="currentColor" aria-hidden /> Watch trailer <span>{filmTime(trailer.seconds)}</span>
          </FilmLink>
        </div>
        <a href={island.archive} className={styles.archive} data-track="game.archive:sicilia">
          <Images size={17} aria-hidden /> Films &amp; photos <ArrowUpRight size={16} aria-hidden />
        </a>
      </div>
      <a className={styles.explore} href="#story"><ArrowDown size={17} aria-hidden /> Explore the island</a>
    </header>
  );
}

function Story() {
  return (
    <section id="story" className={`${styles.shell} ${styles.story}`} data-section="summary" aria-labelledby="story-title">
      <div>
        <h2 id="story-title">A street in Balestrate</h2>
        {island.intro.map((text) => <p key={text}>{text}</p>)}
        <a className={styles.link} href="#island">Open the island guide <ArrowDown size={17} aria-hidden /></a>
      </div>
      <figure>
        <GameStill src="/sicilia/friends.jpg" alt="Mitch and Alina pose on the hillside above the temple at Segesta." width={1512} height={851} />
        <figcaption>Alina and me above Segesta. You can play as either of us.</figcaption>
      </figure>
    </section>
  );
}

function Nazare() {
  return (
    <section className={styles.proposal} id="nazare" data-section="nazare" aria-labelledby="nazare-title">
      <div className={styles.beach}>
        <Image src="/sicilia/sunset.jpg" alt="On the beach at Nazaré, Alina and Mitch make a heart with their hands." fill unoptimized />
      </div>
      <div className={styles.shell}>
        <div>
          <h2 id="nazare-title">Why the road leads to Nazaré</h2>
          <p>{island.engagement}</p>
          <FilmLink src={trailer.src} at={88} className={styles.link} track="sicilia.chapter">
            <span className={styles.rings}>
              <Image src="/sicilia/rings.jpg" alt="" width={160} height={90} unoptimized />
              <Play fill="currentColor" size={32} aria-hidden />
            </span>
            Watch the rings <span>{filmTime(88)}</span>
          </FilmLink>
        </div>
      </div>
    </section>
  );
}

function Travel() {
  return (
    <section className={`${styles.shell} ${styles.travel}`} id="controls" data-section="controls" aria-labelledby="controls-title">
      <div>
        <h2 id="controls-title">Take the wheel</h2>
        <p>Play in a desktop browser with a keyboard and mouse. Use the backtick key to swap places with Alina or choose <strong>Play as</strong> in settings.</p>
        <PlayGame />
        <p className={styles.advisory}>
          The game includes strong language and graphic injury effects. In settings, choose “No swearing” under Dialogue and “Gore off” under Encounters to change them.
        </p>
        <details>
          <summary>Game controls <ChevronDown size={21} aria-hidden /></summary>
          <dl>
            {islandKeys.map(([key, action]) => <div key={key}><dt>{key}</dt><dd>{action}</dd></div>)}
          </dl>
        </details>
      </div>
      <div>
        <GameStill src="/sicilia/ride.jpg" width={1512} height={851} alt="Alina at the wheel of the red convertible with Mitch riding alongside." />
        <h3 id="plans">Where we’re headed</h3>
        <p>{island.next}</p>
      </div>
    </section>
  );
}

function Credits() {
  return (
    <footer className={styles.credits} data-section="production">
      <div className={styles.shell}>
        <div>
          <h2>Making Sicilia</h2>
          <p>I build the island in TypeScript with Three.js, WebGL2 and Rapier. Follow the work in the public archive, from the first steps into the grotto to a camera inside a breaking wave.</p>
          <a className={styles.link} href={island.archive} data-track="game.archive:sicilia">
            <Images size={18} aria-hidden /> Browse the films and photos <ArrowUpRight size={17} aria-hidden />
          </a>
        </div>
        <div>
          <h3 lang="it">{island.score}</h3>
          <p>Listen to the original score for <em>{trailer.title}</em>.</p>
          <Soundtrack />
          <details>
            <summary>Trailer, transcripts and credits <ChevronDown size={21} aria-hidden /></summary>
            <p>
              All footage comes from Sicilia, including the tracking shots made inside the game. My Mr. Wintrow voice clone narrates the film through ElevenLabs.
              The score uses samples from <a href="https://github.com/sgossner/VSCO-2-CE">Versilian Studios’ Community Edition</a>.
            </p>
            <p>
              <a href={trailer.src} download={trailer.download}>Download the trailer (MP4, 49 MB)</a><br />
              <a href={island.url + "credits.txt"}>Game credits</a>
            </p>
            <p>
              WebVTT transcripts in <a href="/sicilia/transcript.en.vtt" download>English</a>,{" "}
              <a href="/sicilia/transcript.it.vtt" lang="it" download>italiano</a>,{" "}
              <a href="/sicilia/transcript.pt.vtt" lang="pt" download>português</a> and{" "}
              <a href="/sicilia/transcript.ru.vtt" lang="ru" download>русский</a>.
            </p>
          </details>
        </div>
      </div>
    </footer>
  );
}

export function SiciliaShowcase() {
  return (
    <article data-game-films="" className={styles.island}>
      <GameCinema game="sicilia" trailer={trailer}>
        <Opening />
        <Story />
        <Atlas />
        <Nazare />
        <Travel />
        <Credits />
      </GameCinema>
    </article>
  );
}
