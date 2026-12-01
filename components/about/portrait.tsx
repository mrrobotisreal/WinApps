import Image from "next/image";
import { Backlight } from "@/components/magicui/backlight";
import { BorderBeam } from "@/components/magicui/border-beam";

/**
 * Mitch's portrait on /about, the page's one focal moment, made the same way as Media
 * Manipulator's /about founder avatar (MM156) with the same photo (`/ProfilePic.webp`, copied
 * from media-manipulator-ui/public):
 *  - Backlight: the photo's own colours, blurred and saturated, glow behind it.
 *  - Border Beam: a slow segment of WinApps orange travelling the round frame (CSS only here,
 *    so there is nothing to lazy-load), clipped to the circle so the glow outside is not.
 */
export function Portrait({ alt }: { alt: string }) {
  return (
    <div className="relative w-fit rounded-full" data-testid="about-portrait">
      <Backlight blur={22} saturate={1.7} className="rounded-full" contentClassName="rounded-full">
        <Image
          src="/ProfilePic.webp"
          alt={alt}
          width={192}
          height={192}
          priority
          className="block size-36 rounded-full border border-white/15 object-cover sm:size-48"
        />
      </Backlight>
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden rounded-full">
        <BorderBeam size={110} duration={14} borderWidth={2} colorFrom="var(--show-accent)" colorTo="color-mix(in oklab, var(--show-lamp) 60%, transparent)" />
      </div>
    </div>
  );
}
