import { Backlight } from "@/components/magicui/backlight";
import { BorderBeam } from "@/components/magicui/border-beam";
import { LaunchFilm } from "@/components/site";
import type { Media } from "@/content/schema";

/**
 * A launch film in its own glow (Magic UI Backlight of a tiny copy of its poster) with a Border
 * Beam on its edge, in the surrounding showcase's colours.
 */
export function GlowFilm({ film, name, glow, priority, beamFrom, beamTo, duration = 12 }: {
  film: Media;
  name: string;
  glow: string;
  priority?: boolean;
  beamFrom?: string;
  beamTo?: string;
  duration?: number;
}) {
  return (
    <div className="relative">
      <Backlight blur={40} saturate={2.4} className="pointer-events-none absolute inset-0 opacity-70" contentClassName="absolute inset-[4%]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={glow} alt="" className="size-full object-cover" />
      </Backlight>
      <div className="relative rounded-lg">
        <LaunchFilm film={film} name={name} priority={priority} />
        <BorderBeam size={130} duration={duration} borderWidth={2} colorFrom={beamFrom} colorTo={beamTo} />
      </div>
    </div>
  );
}
