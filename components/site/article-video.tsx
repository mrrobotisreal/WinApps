"use client";

import { useRef, type ReactNode } from "react";
import type { Media } from "@/content/schema";
import { filmName, trackVideoInteraction } from "@/lib/analytics";
import { cn } from "@/lib/utils";

/**
 * A clip inside an article: poster first, nothing downloads until play, sound on
 * (the captions ask for it), native controls. Reports the first play, pauses and completion.
 */
export function ArticleVideo({ item, name, className, children, exclusive = false }: { item: Media; exclusive?: boolean; name: string; className?: string; children?: ReactNode }) {
  const played = useRef(false);
  return (
    <video
      src={item.src}
      poster={item.poster}
      width={item.width}
      height={item.height}
      controls
      playsInline
      preload="none"
      aria-label={item.alt}
      data-track={filmName(name)}
      data-game-film={exclusive || undefined}
      onPlay={(event) => {
        if (exclusive) {
          for (const other of document.querySelectorAll<HTMLVideoElement>("video[data-game-film]")) {
            if (other !== event.currentTarget && !other.paused) other.pause();
          }
        }
        if (played.current) return;
        played.current = true;
        trackVideoInteraction(name, "play");
      }}
      onPause={(e) => {
        if (!e.currentTarget.ended) trackVideoInteraction(name, "pause");
      }}
      onEnded={() => trackVideoInteraction(name, "complete")}
      className={cn("h-auto w-full rounded-lg border bg-black", className)}
    >
      {children}
    </video>
  );
}
