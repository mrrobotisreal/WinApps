import { Lens } from "@/components/magicui/lens";
import { Marquee } from "@/components/magicui/marquee";
import { MediaItem } from "@/components/site/media-gallery";
import type { Media } from "@/content/schema";
import type { Showcase } from "@/content/showcase";
import { cn } from "@/lib/utils";
import { framed } from "./device-frame";

/** Display heights: phones show the 540 px captures at 460; browser captures at 380. */
const PHONE_H = "h-[400px] sm:h-[460px]";
const BROWSER_H = "h-[230px] sm:h-[380px]";

/** One screenshot or video in its device frame, with a Lens over still images. */
export function ShowcaseShot({ item, showcase, eager }: { item: Media; showcase: Showcase; eager?: boolean }) {
  const shot = <FramedShot item={item} showcase={showcase} eager={eager} />;
  if (!item.caption) return shot;
  return (
    <figure className="space-y-2">
      {shot}
      <figcaption className="text-center text-xs text-muted-foreground">{item.caption}</figcaption>
    </figure>
  );
}

function FramedShot({ item, showcase, eager }: { item: Media; showcase: Showcase; eager?: boolean }) {
  const phone = showcase.frame === "phone";
  const media = (
    <MediaItem
      item={item}
      priority={eager}
      className={cn("block w-auto max-w-none", phone ? PHONE_H : BROWSER_H, item.kind === "image" && "object-contain")}
    />
  );
  const zoom = item.kind === "image" ? showcase.zoomSrc(item.src) : null;
  return framed(
    showcase.frame,
    item,
    showcase.url?.(item.src),
    <Lens zoomSrc={zoom ?? undefined} zoomFactor={phone ? 2.4 : 2} lensSize={phone ? 150 : 190} className="rounded-[inherit]" track="lens">
      {media}
    </Lens>
  );
}

/** A section's media as a scroll-snap strip of framed shots. */
export function ShowcaseStrip({ items, showcase }: { items: Media[]; showcase: Showcase }) {
  if (items.length === 0) return null;
  return (
    <ul className="-mx-2 flex snap-x snap-mandatory gap-5 overflow-x-auto px-2 pt-1 pb-4 [scrollbar-width:thin]">
      {items.map((item) => (
        <li key={item.src} className="shrink-0 snap-start">
          <ShowcaseShot item={item} showcase={showcase} />
        </li>
      ))}
    </ul>
  );
}

/**
 * Magic UI Marquee of framed shots, for the one section the showcase names. It stops while the
 * pointer is over it (so the Lens can be used) or anything inside has focus. Each shot is in
 * the first copy once; the repeats are aria-hidden.
 */
export function ShowcaseMarquee({ items, showcase }: { items: Media[]; showcase: Showcase }) {
  if (items.length === 0) return null;
  return (
    <Marquee as="ul" pauseOnHover repeat={3} duration="70s" gap="1.25rem" className="wa-marquee-fade -mx-4 py-1" track="marquee.screens">
      {items.map((item) => (
        <li key={item.src} className="shrink-0">
          <ShowcaseShot item={item} showcase={showcase} />
        </li>
      ))}
    </Marquee>
  );
}
