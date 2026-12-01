import { Marquee } from "@/components/magicui/marquee";

/**
 * MM162: the tech list as two Magic UI Marquee rows running in opposite directions. The first
 * copy of each row is the real list (half the items each), so a screen reader hears every
 * technology once; the repeats are aria-hidden. Pauses under the pointer.
 */
export function ShowcaseTech({ tech, heading }: { tech: string[]; heading: string }) {
  if (tech.length === 0) return null;
  const half = Math.ceil(tech.length / 2);
  const rows = [tech.slice(0, half), tech.slice(half)];
  const chip = "shrink-0 rounded-full border bg-card px-3.5 py-1.5 text-sm font-medium whitespace-nowrap";
  return (
    <section data-section="tech" aria-labelledby="showcase-tech" className="space-y-4">
      <h2 id="showcase-tech" className="text-2xl font-bold tracking-[-0.02em]">
        {heading}
      </h2>
      <div className="wa-marquee-fade -mx-2 space-y-3">
        {rows.map((row, i) => (
          <Marquee key={i} as="ul" pauseOnHover track="marquee.tech" reverse={i === 1} repeat={3} duration={`${row.length * 2.6}s`} gap="0.625rem">
            {row.map((t) => (
              <li key={t} className={chip}>
                {t}
              </li>
            ))}
          </Marquee>
        ))}
      </div>
    </section>
  );
}
