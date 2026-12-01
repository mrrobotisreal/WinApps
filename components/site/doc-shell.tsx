import { ScrollProgress } from "@/components/magicui/scroll-progress";
import { LightRays } from "@/components/magicui/light-rays";

/**
 * The WinApps showcase frame for long reading pages (privacy policies, terms, support,
 * documentation, the contact form): the palette, Scroll Progress, and soft Light Rays over
 * the top of the page. The page's own content is unchanged inside it. MM171: the content is one
 * analytics section (`doc`) unless the page marks its own (`section={false}`).
 */
export function DocShell({ children, section = "doc" }: { children: React.ReactNode; section?: string | false }) {
  return (
    <div data-section={section || undefined} className="wa-show-winapps wa-motion-always relative isolate">
      <ScrollProgress />
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[520px] overflow-hidden">
        <LightRays count={5} color="rgb(167 139 250 / 0.10)" speed={18} blur={48} length="90%" seed={51} />
      </div>
      {children}
    </div>
  );
}
