import Layout from "@/components/layout";
import { PrivacyChoicesButton } from "@/components/privacy-choices-button";
import { AnalyticsPageView, linkClass, PageHeader } from "@/components/site";
import { DocShell } from "@/components/site/doc-shell";
import { site } from "@/content/site";
import { generateMetadata as createMetadata } from "@/lib/metadata";
import { interactiveHoverClass, InteractiveHoverContent } from "@/components/magicui/interactive-hover-button";

const { pages } = site.copy;
const page = pages.privacy;

export const metadata = createMetadata({ title: page.title, description: page.description, path: "privacy" });

/** MM171 decision 5: what winapps.io measures, in plain words. Kept in step with lib/analytics/first-party. */
const SECTIONS: Array<{ id: string; heading: string; body: React.ReactNode }> = [
  {
    id: "what-is-collected",
    heading: "What is collected",
    body: (
      <ul className="list-disc space-y-2 pl-6">
        <li>Which pages you open, where you came from (the referring site and any campaign tags in the link), and the page you landed on.</li>
        <li>How long a page was open and in use, and how far down you scrolled.</li>
        <li>Which parts (sections) of a page were on screen, and for how long.</li>
        <li>
          Where on a section you clicked, as a position (for example, 40% across and 20% down), and the name this site gives the button or link
          (such as <code>resume</code> or <code>nav.top_nav:projects</code>). Rapid repeated clicks are marked as such.
        </li>
        <li>Which buttons, players, films and menus you use (play, pause, open, switch language), by those same names.</li>
        <li>How fast each page loaded and responded (Core Web Vitals).</li>
        <li>Device type, browser, operating system, screen size, language and time zone.</li>
        <li>Country and city, worked out from your IP address when the request arrives.</li>
        <li>A random visitor ID and a session ID, so a return visit can be told apart from a new one.</li>
      </ul>
    ),
  },
  {
    id: "what-is-not",
    heading: "What is not",
    body: (
      <ul className="list-disc space-y-2 pl-6">
        <li>Your IP address is never stored. It is used for the country and city lookup, then dropped.</li>
        <li>No text you type, nothing you write to Winny (the site assistant) and no text from the page is recorded by this site&apos;s analytics.</li>
        <li>No cookies are used for this site&apos;s analytics. The visitor ID lives in your browser&apos;s local storage, and only after you allow it.</li>
        <li>Nothing is sold, shared with advertisers or used to build a profile of you.</li>
      </ul>
    ),
  },
  {
    id: "where-it-lives",
    heading: "Where it lives",
    body: (
      <p>
        On Mitch&apos;s own analytics server (the same one that serves Media Manipulator), in the United States. No third-party analytics company
        receives this data. Until mid-December 2026 the site also runs PostHog, a hosted analytics service, alongside it, and only with your
        permission where it is asked for; PostHog sets a cookie and can record how a session is used, with every field you type masked. It is
        being removed.
      </p>
    ),
  },
  {
    id: "retention",
    heading: "How long it is kept",
    body: (
      <p>
        Individual events are kept for 13 months and then deleted. Daily totals that no longer describe any one visit (page counts, average
        reading time, click grids) are kept longer.
      </p>
    ),
  },
  {
    id: "your-choice",
    heading: "Your choice, and how to opt out",
    body: (
      <>
        <p>
          In the UK, the EU and EEA, Switzerland and most countries outside the United States, nothing beyond an anonymous page count is
          measured until you choose <strong>Allow</strong> in the bar at the bottom of the page. The anonymous count is a tally of the page and
          your country, with no ID, no cookie and nothing stored in your browser. In the United States analytics is on by default and you can
          turn it off here.
        </p>
        <p>
          You can change your mind at any time: choosing <strong>No thanks</strong> deletes the visitor ID from your browser and stops
          everything except the anonymous count.
        </p>
        <div className="wa-show-winapps pt-2">
          <PrivacyChoicesButton className={interactiveHoverClass(undefined, true)}>
            <InteractiveHoverContent filled>{site.copy.labels.consent.choices}</InteractiveHoverContent>
          </PrivacyChoicesButton>
        </div>
      </>
    ),
  },
  {
    id: "contact",
    heading: "Contact",
    body: (
      <p>
        Questions, or a request to see or delete what this site holds about your visits:{" "}
        <a href={`mailto:${site.footer.email}`} data-track="privacy.email" className={`${linkClass} underline-offset-4 hover:underline`}>
          {site.footer.email}
        </a>
        . Last updated 1 December 2026.
      </p>
    ),
  },
];

export default function PrivacyPage() {
  return (
    <Layout>
      <AnalyticsPageView pageName="Privacy" />
      <DocShell section={false}>
        <div className="container mx-auto max-w-3xl space-y-10 px-4 py-8">
          <PageHeader title={page.title} intro={page.intro} crumbs={[{ label: page.title }]} />
          {SECTIONS.map((s) => (
            <section key={s.id} id={s.id} data-section={s.id} aria-labelledby={`${s.id}-h`} className="scroll-mt-24 space-y-4 leading-relaxed text-muted-foreground">
              <h2 id={`${s.id}-h`} className="text-2xl font-bold tracking-[-0.02em] text-foreground">
                {s.heading}
              </h2>
              {s.body}
            </section>
          ))}
        </div>
      </DocShell>
    </Layout>
  );
}
