import type { ReactNode } from "react";
import { Backlight } from "@/components/magicui/backlight";
import { BorderBeam } from "@/components/magicui/border-beam";
import { LaunchFilm } from "@/components/site";
import type { Media } from "@/content/schema";

type Lighting = {
  glow: string;
  beamFrom?: string;
  beamTo?: string;
  duration?: number;
};

/** Use the same poster backlight and border on launch films and click-to-play game trailers. */
export function FilmFrame({ glow, beamFrom, beamTo, duration = 12, card, children }: Lighting & {
  card?: boolean;
  children: ReactNode;
}) {
  return (
    <div className={card ? "relative flex flex-1" : "relative"}>
      <Backlight blur={card ? 26 : 40} saturate={2.4} className="pointer-events-none absolute inset-0 opacity-70" contentClassName="absolute inset-[4%]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={glow} alt="" className="size-full object-cover" />
      </Backlight>
      <div className={card ? "dark wa-stage flex min-w-0 flex-1 flex-col" : "relative rounded-lg"}>
        {children}
        <BorderBeam size={130} duration={duration} borderWidth={2} colorFrom={beamFrom} colorTo={beamTo} />
      </div>
    </div>
  );
}

export function GlowFilm({ film, name, priority, ...lighting }: Lighting & {
  film: Media;
  name: string;
  priority?: boolean;
}) {
  return (
    <FilmFrame {...lighting}>
      <LaunchFilm film={film} name={name} priority={priority} />
    </FilmFrame>
  );
}
