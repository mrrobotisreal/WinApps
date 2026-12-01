"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { promoHref, promos } from "@/content/promos";
import type { PromoSlot as PromoSlotData } from "@/content/schema";
import { site } from "@/content/site";
import { trackPromoClick, trackPromoImpression } from "@/lib/analytics";

const reducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Config-driven self-promo banner (content/promos.ts). Shows the poster first;
 * a video creative starts (muted, looping) once half of it is in view, unless the
 * visitor prefers reduced motion. That same moment sends one promo_impression.
 */
export function PromoSlot({ id, page = "home" }: { id: PromoSlotData["id"]; page?: string }) {
  const slot = promos.find((p) => p.id === id && p.enabled);
  const ref = useRef<HTMLAnchorElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!slot || !el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          trackPromoImpression(slot.id, slot.product);
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.5 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [slot]);

  if (!slot) return null;
  const { creative } = slot;

  const href = promoHref(slot, page);

  const still = creative.kind === "video" ? creative.poster ?? creative.src : creative.src;
  const playVideo = creative.kind === "video" && visible && !reducedMotion();

  return (
    <aside aria-label={site.copy.labels.sponsored} className="flex justify-center">
      <a
        ref={ref}
        href={href}
        target="_blank"
        rel="noopener noreferrer sponsored"
        data-track={`promo.${slot.id}`}
        data-track-value={slot.product}
        onClick={() => trackPromoClick(slot.id, slot.product)}
        className="relative block w-full max-w-[728px] overflow-hidden rounded-md outline-offset-4 transition-[box-shadow,transform] duration-300 ease-out hover:-translate-y-0.5 hover:shadow-[0_10px_30px_-12px_rgb(255_107_74/0.55)] focus-visible:outline-2 focus-visible:outline-[#FF6B4A]"
        style={{ aspectRatio: `${creative.width} / ${creative.height}` }}
      >
        <Image
          src={still}
          alt={creative.alt}
          fill
          sizes="(min-width: 768px) 728px, 100vw"
          priority={id === "home-top"}
          className="object-cover"
        />
        {playVideo && (
          <video
            src={creative.src}
            autoPlay
            muted
            loop
            playsInline
            preload="none"
            aria-hidden
            className="absolute inset-0 h-full w-full object-cover"
          />
        )}
      </a>
    </aside>
  );
}
