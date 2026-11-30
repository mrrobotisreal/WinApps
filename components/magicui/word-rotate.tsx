"use client";

import { useEffect, useState } from "react";

import { cn } from "@/lib/utils";

/**
 * Magic UI `word-rotate` (https://magicui.design/r/word-rotate.json), MM162: the hero's
 * rotating word on the showcase pages.
 *
 * Adapted:
 *  - No `motion`: every word is in the server HTML, stacked in one grid cell (`.wa-rotate` in
 *    app/globals.css), so the slot is as wide as the longest word and nothing shifts. A timer
 *    moves `data-state`, and CSS transitions do the rest in the page's own personality
 *    (`--show-ease`, `--show-enter`): Сумрак's words burn in from a blur (`burn`), Media
 *    Manipulator's land on a damped spring.
 *  - Screen readers get one sentence with every word (`srText`) instead of a word that changes
 *    under them every few seconds; the rotating slot is aria-hidden.
 *  - Runs regardless of reduced motion (the page root carries `.wa-motion-always`).
 */
export interface WordRotateProps {
  words: readonly string[];
  /** Milliseconds each word stays. */
  duration?: number;
  burn?: boolean;
  /** Where a shorter word sits in the slot: against the text after it (`end`), before it (`start`), or centred. */
  align?: "start" | "center" | "end";
  className?: string;
}

export function WordRotate({ words, duration = 2600, burn = false, align = "center", className }: WordRotateProps) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (words.length < 2) return;
    const id = window.setInterval(() => setIndex((i) => (i + 1) % words.length), duration);
    return () => window.clearInterval(id);
  }, [words, duration]);

  const prev = (index - 1 + words.length) % words.length;
  return (
    <span
      className={cn("wa-rotate", className)}
      style={{ justifyItems: align }}
      data-burn={burn ? "" : undefined}
      aria-hidden="true"
    >
      {words.map((w, i) => (
        <span key={w} data-state={i === index ? "active" : i === prev ? "past" : "next"} className="whitespace-nowrap">
          {w}
        </span>
      ))}
    </span>
  );
}

export default WordRotate;
