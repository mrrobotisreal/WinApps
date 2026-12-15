"use client";

import Image from "next/image";
import { useState, type CSSProperties } from "react";
import { ChevronsLeftRight } from "lucide-react";
import { cryptids, discoveries, studies } from "@/content/sumrak-hotel";
import { Sample, Watch } from "./player";
import styles from "./hotel.module.css";

export function Cryptids() {
  const [selected, setSelected] = useState(0);
  return (
    <section id="cryptids" aria-labelledby="cryptid-title" data-section="cryptids" className={styles.cast}>
      <div className={styles.shell}>
        <h2 id="cryptid-title">The cryptids</h2>
        <p className={styles.deck}>In a dark hallway, you’ll hear them before you see them. Choose a portrait to hear its call.</p>
        <ul>
          {cryptids.map(({ id, name }, i) => (
            <li key={id} data-selected={selected === i}>
              <Sample
                className={styles.portrait}
                label={`${name}’s call`}
                src={`/sumrak-hotel/creatures/${id}.mp3`}
                onStart={() => setSelected(i)}
              >
                <Image src={`/sumrak-hotel/creatures/${id}.jpg`} width={390} height={439} unoptimized alt="" />
                <span className={styles.name}>{name}</span>
              </Sample>
            </li>
          ))}
        </ul>
        <p aria-live="polite" className={styles.behavior}>
          <strong>{cryptids[selected].name}</strong> {cryptids[selected].story}
        </p>
      </div>
    </section>
  );
}

export function Comparison() {
  const [study, setStudy] = useState(studies[0]);
  const [split, setSplit] = useState(44);
  return (
    <section id="graphics" data-section="graphics" aria-labelledby="graphics-title" className={styles.graphics}>
      <div className={styles.shell}>
        <div className={styles.reelTitle}>
          <h2 id="graphics-title">Stone and brass</h2>
          <Watch reel label="Watch the graphics reel" />
        </div>
        <p className={styles.deck}>
          I’m still working on the hotel’s graphics. Drag the handle to compare two builds, or watch the same camera move through both lobbies.
        </p>
        <div className={styles.scenes} role="group" aria-label="Compare a scene">
          {studies.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={study.id === item.id}
              onClick={() => {
                setStudy(item);
                setSplit(44);
              }}
            >
              {item.name}
            </button>
          ))}
        </div>
        <figure>
          <div className={styles.compare} style={{ "--split": split + "%" } as CSSProperties}>
            <Image
              src={`/sumrak-hotel/studies/${study.id}-${study.version.replaceAll(".", "")}.jpg`}
              width={1440}
              height={810}
              alt={`${study.name} in build ${study.version}`}
              unoptimized
            />
            <Image src={`/sumrak-hotel/studies/${study.id}-080.jpg`} width={1440} height={810} alt={`${study.name} in build 0.8.0`} unoptimized />
            <div className={styles.handle} aria-hidden><ChevronsLeftRight size={23} /></div>
            <input
              type="range"
              aria-label={`Original view of ${study.name}`}
              aria-valuetext={`${split}% original, ${100 - split}% revised`}
              min="0"
              max="100"
              value={split}
              onChange={(event) => setSplit(Number(event.target.value))}
            />
          </div>
          <div className={styles.positions}>
            <button type="button" aria-pressed={split === 100} onClick={() => setSplit(100)}>Original · 0.8.0</button>
            <button type="button" aria-pressed={split > 0 && split < 100} onClick={() => setSplit(50)}>Split</button>
            <button type="button" aria-pressed={split === 0} onClick={() => setSplit(0)}>Revised · {study.version}</button>
          </div>
          <figcaption aria-live="polite">
            {study.change}
            {study.quotation && (
              <blockquote>
                <p lang="ru">{study.quotation.ru}</p>
                <p>{study.quotation.en}</p>
              </blockquote>
            )}
          </figcaption>
        </figure>
      </div>
    </section>
  );
}

export function Rooms() {
  const [scene, setScene] = useState(discoveries[0]);
  return (
    <div className={styles.rooms}>
      <div>
        {discoveries.map((item) => (
          <div key={item.image} className={styles.choice}>
            <h3>
              <button
                type="button"
                onClick={() => setScene(item)}
                aria-expanded={scene === item}
                aria-disabled={scene === item}
                aria-controls={`room-${item.image}`}
              >
                {item.title}
              </button>
            </h3>
            <p id={`room-${item.image}`} hidden={item !== scene}>{item.body}</p>
          </div>
        ))}
      </div>
      <Image src={`/sumrak-hotel/rooms/${scene.image}.jpg`} width={1360} height={765} alt={scene.alt} unoptimized />
    </div>
  );
}
