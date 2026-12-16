import Image from "next/image";
import { LightRays } from "@/components/magicui/light-rays";
import Link from "next/link";
import { ArrowDown, ArrowUpRight, ChevronDown, Images } from "lucide-react";
import { sumrakHotel } from "@/content/projects/sumrak-hotel";
import { controls, hotel, secrets } from "@/content/sumrak-hotel";
import { Comparison, Cryptids, Rooms } from "./gallery";
import { HotelPlayer, Sample, Watch } from "./player";
import { Register } from "./register";
import styles from "./hotel.module.css";

function EnterGame() {
  return (
    <a href={hotel.url} className={styles.enter} data-track="game.play:sumrak-hotel">
      Play now <ArrowUpRight size={18} aria-hidden />
    </a>
  );
}

function Arrival() {
  return (
    <header className={styles.arrival} data-section="hero" aria-labelledby="hotel-title">
      <Image className={styles.shore} src="/sumrak-hotel/arrival.webp" alt="" fill unoptimized priority />
      <LightRays count={5} color="rgb(173 213 232 / 0.14)" speed={19} blur={52} length="69%" seed={15} className="-z-2 motion-reduce:hidden" />
      <div className={styles.marquee}>
        <div className={styles.mark}>
          <Image src="/sumrak-hotel/eclipse.webp" alt="" width={880} height={495} priority unoptimized />
          <h1 id="hotel-title">
            <span lang="ru">Сумрак</span>
            <span>Hotel</span>
            <span className="sr-only"> (Sumrak Hotel)</span>
          </h1>
        </div>
        <p className={styles.hook}>The lift hasn’t worked in thirty years.<br />You need the fifteenth floor.</p>
        <p className={styles.genre}>A single-player horror FPS in Russian</p>
        <div className={styles.actions}>
          <Watch />
          <EnterGame />
        </div>
        <div className={styles.release}>
          <a href="#register">Explore the hotel <ArrowDown size={16} aria-hidden /></a>
          <a href={hotel.archive} data-track="game.archive:sumrak-hotel">
            <Images size={17} aria-hidden /> Films &amp; screenshots
          </a>
        </div>
        <p className={styles.warning}>The trailer contains sudden scares, flashing lights and loud sounds.</p>
      </div>
    </header>
  );
}

function CheckIn() {
  return (
    <section className={`${styles.shell} ${styles.intro}`} id="game" data-section="summary" aria-labelledby="game-title">
      <div>
        <h2 id="game-title">Russian after dark</h2>
        {hotel.intro.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
        <Link className={styles.backlink} href="/projects/sumrak" data-track="card.project:sumrak">
          Explore the Сумрак language app <ArrowUpRight size={17} aria-hidden />
        </Link>
      </div>
      <div>
        <Sample className={styles.desk} src="/sumrak-hotel/bell.mp3" label="Ring the desk bell">
          <Image src="/sumrak-hotel/check-in.jpg" alt="The open register and the brass bell on the reception desk." width={1240} height={698} unoptimized />
          <span>Ring the desk bell</span>
        </Sample>
        <p className={styles.instructions}>
          Each floor has a brass key. Clear the cryptids, find the key and follow <span lang="ru">Лестница</span> to the stairs.
          On floor 15, look for <span lang="ru">Крыша</span>. That’s the roof.
        </p>
      </div>
    </section>
  );
}

function Details() {
  return (
    <section className={`${styles.shell} ${styles.more}`} id="rooms" data-section="rooms" aria-labelledby="rooms-title">
      <h2 id="rooms-title">Behind the doors</h2>
      <p className={styles.deck}>
        There are 256 guest-room doors and 319 creatures to clear. The wide stairs on floors 1, 5, 10 and 15 lead to galleries on the same floor.
      </p>
      <Rooms />
      <details className={styles.disclosure}>
        <summary>Hidden routes and endings <span>Story spoilers</span><ChevronDown aria-hidden size={20} /></summary>
        <div className={styles.secrets}>
          {secrets.map(({ title, body }) => (
            <div key={title}><h3>{title}</h3><p>{body}</p></div>
          ))}
        </div>
      </details>
    </section>
  );
}

function Notes() {
  return (
    <section className={`${styles.shell} ${styles.notes}`} id="production" data-section="production" aria-labelledby="notes-title">
      <div>
        <h2 id="notes-title">Making the game</h2>
        <p>
          I build the hotel in TypeScript with Three.js, WebGL2 and Rapier. Blender handles the films that take you through
          the front door and onto the helicopter. Once the rotors turn, you fly the final leg yourself.
        </p>
        <p>
          I used two clones of my voice. Obsidian speaks Russian in the game. Mr. Wintrow reads the night clerk’s account
          in the trailer, drawing on pages you can collect as you climb.
        </p>
        <Sample className={styles.theme} src="/sumrak-hotel/theme.m4a" label="Listen to the score The Night Register">
          <span>Listen to the score <strong>{hotel.score}</strong></span>
        </Sample>
      </div>
      <div className={styles.reference}>
        <h3>Playing on desktop</h3>
        <p>
          Sign in at <a href={hotel.url}>{hotel.host}</a> with a desktop browser, keyboard and mouse.
          Continue from a floor, the roof or one of three flight checkpoints.
          For listening practice, turn on “Show Russian above English” in Settings.
        </p>
        <details className={styles.disclosure}>
          <summary>Game controls <ChevronDown aria-hidden size={20} /></summary>
          {controls.map(({ title, keys }) => (
            <div key={title}>
              <h4>{title}</h4>
              <dl>
                {keys.map(([key, action]) => <div key={key}><dt>{key}</dt><dd>{action}</dd></div>)}
              </dl>
            </div>
          ))}
        </details>
        <details className={styles.disclosure}>
          <summary>Film, audio and credits <ChevronDown aria-hidden size={20} /></summary>
          <p>
            {sumrakHotel.role} · Mitch Wintrow. {hotel.film.title} was captured entirely in build 0.12.9, with gameplay and camera moves inside the game.
          </p>
          <p>
            <a href={hotel.film.src} download="Sumrak-Hotel-The-Fourteenth-Bell.mp4">Download the trailer (MP4, 49 MB)</a><br />
            Transcripts in <a href="/sumrak-hotel/transcript.en.vtt" download>English</a> and <a href="/sumrak-hotel/transcript.ru.vtt" lang="ru" download>русский</a> (WebVTT)
          </p>
          <p>
            The original score uses samples from <a href="https://github.com/sgossner/VSCO-2-CE">Versilian Studios’ Community Edition</a>.
            Voices and sound effects use <a href="https://elevenlabs.io/">ElevenLabs</a>.
          </p>
          <p>
            Six walk and run performances from the <a href="https://accad.osu.edu/research/motion-lab/mocap-system-and-data">Open Motion Project, ACCAD, The Ohio State University</a> were
            trimmed, looped, rescaled and retargeted to the cast under <a href="https://creativecommons.org/licenses/by/3.0/">CC BY 3.0</a>.
          </p>
          <p>
            The game uses <a href="https://www.blender.org/download/demo-files/">Blender Studio</a> base meshes, a <a href="https://www.si.edu/object/white-tailed-deer:nmnheducation_15006160">Smithsonian deer skull</a> (USNM EO404749)
            and materials from <a href="https://polyhaven.com/license">Poly Haven</a> and <a href="https://ambientcg.com/view?id=Marble026">ambientCG</a>.
            Typefaces are <a href="/sumrak-hotel/fonts/Cormorant-OFL.txt">Cormorant Garamond</a> and <a href="/sumrak-hotel/fonts/Barlow-OFL.txt">Barlow Condensed</a>.
          </p>
        </details>
      </div>
    </section>
  );
}

export function HotelShowcase() {
  return (
    <article data-game-films="" className={styles.hotel}>
      <HotelPlayer>
        <Arrival />
        <CheckIn />
        <Register />
        <Cryptids />
        <Details />
        <Comparison />
        <Notes />
        <footer className={styles.roof} data-section="release">
          <Image src="/sumrak-hotel/landing.jpg" alt="" fill unoptimized />
          <div className={styles.shell}>
            <h2>Check in after dark</h2>
            <p>Play in a desktop browser at {hotel.host}.</p>
            <a className={styles.watch} href={hotel.url} data-track="game.play:sumrak-hotel">
              Play Sumrak Hotel <ArrowUpRight size={19} aria-hidden />
            </a>
          </div>
        </footer>
      </HotelPlayer>
    </article>
  );
}
