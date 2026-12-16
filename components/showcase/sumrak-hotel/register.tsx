"use client";

import Image from "next/image";
import { useRef, useState, type KeyboardEvent } from "react";
import { BookOpen, ChevronDown, ChevronLeft, ChevronRight, Languages } from "lucide-react";
import { hotelStops, type HotelStop } from "@/content/sumrak-hotel-guide";
import { Sample, Watch } from "./player";
import { useGameMedia } from "../game-cinema";
import styles from "./hotel.module.css";

function number(index: number) {
  if (index < 15) return String(index + 1).padStart(2, "0");
  return ["R", "I", "II", "III"][index - 15];
}

function VoiceLine({ stop, translate, toggle }: { stop: HotelStop; translate: boolean; toggle: () => void }) {
  const [word, setWord] = useState(-1);
  const { clip, starts, ru, en } = stop.voice;
  return (
    <div className={styles.line}>
      <Sample
        className={styles.listen}
        label={`Russian line from ${stop.name}`}
        src={`/sumrak-hotel/voices/${clip}.mp3`}
        onProgress={(ms) => setWord(starts.findLastIndex((start) => start <= ms))}
      />
      <div>
        <p lang="ru" className={styles.spoken}>
          {ru.split(" ").map((part, i) => (
            <span key={i}>{i > 0 && " "}<span className={word === i ? styles.activeWord : undefined}>{part}</span></span>
          ))}
        </p>
        {translate && <p className={styles.translation}>{en}</p>}
      </div>
      <button
        type="button"
        onClick={toggle}
        className={styles.translate}
        title="Toggle English translation (T)"
        aria-label="English translation"
        aria-pressed={translate}
        aria-keyshortcuts="T"
      >
        <Languages size={21} aria-hidden />
      </button>
    </div>
  );
}

function RegisterPage({ floor }: { floor: NonNullable<HotelStop["floor"]> }) {
  const { page, koalas, mourner } = floor;
  const [english, setEnglish] = useState(false);
  const [title, note] = english ? page.en : page.ru;
  return (
    <details
      className={styles.found}
      onKeyDown={(event) => {
        if (!event.currentTarget.open || event.altKey || event.ctrlKey || event.metaKey || event.repeat) return;
        if (event.key.toLowerCase() === "t") {
          event.stopPropagation();
          setEnglish(!english);
        }
      }}
    >
      <summary>
        <BookOpen size={17} aria-hidden /> Read the found page &amp; room clues
        <ChevronDown size={17} aria-hidden />
      </summary>
      <div className={styles.paper}>
        <button type="button" onClick={() => setEnglish(!english)} aria-keyshortcuts="T" lang={english ? "ru" : "en"}>
          <Languages size={17} aria-hidden /> {english ? "Русский" : "English"}
        </button>
        <blockquote lang={english ? "en" : "ru"}>
          <strong>{title}</strong>
          <p>{note}</p>
        </blockquote>
      </div>
      <p className={styles.clues}>
        {koalas.length > 1 ? "Koalas in rooms " : "Koala in room "}{koalas.join(" and ")}.
        {mourner && ` Listen for weeping in ${mourner}.`}
      </p>
    </details>
  );
}

export function Register() {
  const [index, setIndex] = useState(0);
  const [translate, setTranslate] = useState(true);
  const list = useRef<HTMLDivElement>(null);
  const { focusMedia } = useGameMedia();
  const stop = hotelStops[index];
  const { floor } = stop;

  function turn(to: number) {
    if (index === to) return;
    focusMedia();
    setIndex(to);
  }

  function navigate(event: KeyboardEvent) {
    const last = hotelStops.length - 1;
    const keys: Record<string, number> = {
      ArrowDown: index === last ? 0 : index + 1,
      ArrowUp: index === 0 ? last : index - 1,
      Home: 0,
      End: last,
    };
    const to = keys[event.key];
    if (to === undefined) return;
    event.preventDefault();
    turn(to);
    list.current?.querySelectorAll("button")[to]?.focus();
  }

  return (
    <section
      className={styles.directory}
      id="register"
      data-section="register"
      aria-labelledby="register-title"
      onKeyDown={(event) => {
        if (event.target instanceof HTMLSelectElement || event.altKey || event.ctrlKey || event.metaKey) return;
        if (event.key.toLowerCase() === "t" && !event.repeat) setTranslate(!translate);
      }}
    >
      <div className={styles.shell}>
        <h2 id="register-title">The night register</h2>
        <p className={styles.deck}>
          Pick a floor or a flight checkpoint. Hear Obsidian’s line in Russian, follow the words or jump into the trailer.
        </p>
        <div className={styles.guide}>
          <div
            ref={list}
            className={styles.stops}
            role="tablist"
            aria-label="Hotel floors and flight"
            aria-orientation="vertical"
            onKeyDown={navigate}
          >
            {hotelStops.map((item, i) => (
              <button
                type="button"
                key={item.id}
                id={item.id}
                role="tab"
                aria-selected={index === i}
                aria-controls="register-entry"
                tabIndex={index === i ? 0 : -1}
                onClick={() => turn(i)}
                data-track={`hotel.${item.id}`}
              >
                <span>{number(i)}</span>{item.name}
              </button>
            ))}
          </div>
          <div className={styles.mobilePicker}>
            <button type="button" onClick={() => turn(index - 1)} disabled={index === 0} aria-label="Previous stop">
              <ChevronLeft aria-hidden />
            </button>
            <select aria-label="Hotel floors and flight" value={index} onChange={(event) => turn(Number(event.target.value))}>
              {hotelStops.map((item, i) => (
                <option key={item.id} value={i}>{number(i)} · {item.name}</option>
              ))}
            </select>
            <button type="button" onClick={() => turn(index + 1)} disabled={index === hotelStops.length - 1} aria-label="Next stop">
              <ChevronRight aria-hidden />
            </button>
          </div>
          <div id="register-entry" role="tabpanel" tabIndex={0} aria-label={stop.name} className={styles.entry}>
            <div className={styles.photograph}>
              <Image
                key={stop.id}
                alt={stop.imageAlt}
                src={`/sumrak-hotel/floors/${stop.id}.jpg`}
                width={1232}
                height={693}
                unoptimized
              />
              <Watch at={stop.time} label="Watch from" />
            </div>
            <header aria-live="polite" aria-atomic="true">
              <h3>{stop.name}</h3>
              <span lang="ru">{stop.ru}</span>
            </header>
            {floor && (
              <p className={styles.count}>
                {floor.rooms} rooms <span>·</span> {floor.guests} with guests <span>·</span> {floor.threats} threats
              </p>
            )}
            <p className={styles.story}>{stop.story}</p>
            <VoiceLine key={stop.id} stop={stop} translate={translate} toggle={() => setTranslate(!translate)} />
            {floor && <RegisterPage key={`page-${stop.id}`} floor={floor} />}
          </div>
        </div>
      </div>
    </section>
  );
}
