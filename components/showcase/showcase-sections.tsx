import { AudioGroup, Prose } from "@/components/site";
import type { Section as SectionData } from "@/content/schema";
import type { Showcase } from "@/content/showcase";
import { site } from "@/content/site";
import { ShowcaseFlow } from "./showcase-flow";
import { ShowcaseLinks } from "./showcase-links";
import { ShowcaseMarquee, ShowcaseStrip } from "./showcase-media";

/**
 * MM162: the long-form body of a showcase page. The same sections, text, media and audio as
 * ProseSections, with the media in device frames under a Lens, one section's media as a
 * Marquee, the flow diagram after its section's text, and the voice demos (and their links)
 * unchanged apart from the hover buttons.
 */
export function ShowcaseSections({ sections, showcase }: { sections: SectionData[]; showcase: Showcase }) {
  if (sections.length === 0) return null;
  return (
    <div className="space-y-16">
      {sections.map((section) => (
        <section key={section.id} id={section.id} data-section={section.id} className="scroll-mt-24 space-y-5">
          <h2 className="text-2xl font-bold tracking-[-0.02em] sm:text-3xl">{section.heading}</h2>
          <div className="max-w-[72ch] space-y-4">
            {section.paragraphs.map((p, i) => (
              <p key={i} className="leading-relaxed text-muted-foreground">
                <Prose text={p} />
              </p>
            ))}
            {section.bullets && (
              <ul className="space-y-2 text-muted-foreground">
                {section.bullets.map((b, i) => (
                  <li key={i} className="flex gap-3">
                    <span aria-hidden="true" className="mt-[0.6em] size-1.5 shrink-0 rounded-full bg-(--show-accent)" />
                    <span>
                      <Prose text={b} />
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
          {showcase.flow?.section === section.id && (
            <div data-section="flow">
              <ShowcaseFlow label={showcase.flow.label} steps={showcase.flow.steps} />
            </div>
          )}
          {section.media &&
            (showcase.marqueeSection === section.id ? (
              <ShowcaseMarquee items={section.media} showcase={showcase} />
            ) : (
              <ShowcaseStrip items={section.media} showcase={showcase} />
            ))}
          {section.audio && (
            <AudioGroup
              clips={section.audio}
              languages={section.audioLanguages}
              label={site.copy.labels.audioLanguage}
              playerCopy={site.copy.labels.radioPlayer}
            />
          )}
          {section.links && <ShowcaseLinks links={section.links} place={section.id} />}
        </section>
      ))}
    </div>
  );
}
