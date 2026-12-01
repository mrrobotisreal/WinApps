import { BorderBeam } from "@/components/magicui/border-beam";
import { LightRays } from "@/components/magicui/light-rays";

/**
 * The WinApps showcase frame for the full-screen download and photo-album redirect pages:
 * Light Rays behind a centred panel with a Border Beam travelling its edge. The pages keep
 * their own content, timers and redirects.
 */
export function StageShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="wa-show-winapps wa-motion-always dark relative isolate flex min-h-screen items-center justify-center overflow-hidden bg-[#0B0B10] px-4 py-10">
      <LightRays count={6} color="rgb(167 139 250 / 0.18)" speed={16} blur={48} length="90%" seed={61} />
      <div data-section="stage" className="relative w-full max-w-3xl rounded-2xl border border-white/10 bg-white/[0.03] px-5 py-10 backdrop-blur-sm sm:px-10">
        <BorderBeam size={140} duration={10} borderWidth={1.5} colorFrom="var(--show-accent)" colorTo="var(--show-lamp)" />
        {children}
      </div>
    </div>
  );
}
