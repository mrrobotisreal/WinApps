import { Mail } from "lucide-react";
import Layout from "@/components/layout";
import { ResumeButtons } from "@/components/resume-buttons";
import { SocialDock } from "@/components/home/social-dock";
import { BorderBeam } from "@/components/magicui/border-beam";
import { LightRays } from "@/components/magicui/light-rays";
import { MagicCard } from "@/components/magicui/magic-card";
import { InteractiveHoverContent, interactiveHoverClass } from "@/components/magicui/interactive-hover-button";
import { AnalyticsPageView, linkClass, PageHeader, TrackedLink } from "@/components/site";
import { profile } from "@/content/profile";
import { site } from "@/content/site";
import { generateMetadata as createMetadata } from "@/lib/metadata";

const { labels, pages } = site.copy;

export const metadata = createMetadata({
  title: pages.contact.title,
  description: pages.contact.description,
  path: "contact",
});

/**
 * /contact in the WinApps showcase language. The page has one job, email, so the address is
 * the focal moment: set large on a dark stage with a Border Beam travelling its card and an
 * Interactive Hover button. Resume and socials (a Magic UI Dock plus the named links) follow.
 * Same links, `rel="me"`, and tracking labels as before.
 */
export default function ContactPage() {
  return (
    <Layout>
      <AnalyticsPageView pageName="Contact" />
      <div className="wa-show-winapps wa-motion-always">
        <div className="container mx-auto space-y-10 px-4 py-8">
          <PageHeader crumbs={[{ label: pages.contact.title }]} />
          <section data-section="hero" aria-labelledby="contact-title" className="dark wa-stage wa-stage-hero -mt-4 px-5 py-12 text-center sm:px-10 sm:py-16">
            <LightRays count={5} color="rgb(73 184 194 / 0.14)" speed={17} blur={44} length="80%" seed={21} />
            <h1 id="contact-title" className="text-4xl font-bold tracking-[-0.025em] text-(--show-text) sm:text-5xl">
              {pages.contact.title}
            </h1>
            <p className="mx-auto mt-4 max-w-xl text-lg text-(--show-text)/80">{pages.contact.intro}</p>
            <div className="relative mx-auto mt-8 w-fit max-w-full rounded-2xl border border-(--show-edge) bg-(--show-raised) px-5 py-6 sm:px-10">
              <BorderBeam size={120} duration={9} borderWidth={1.5} colorFrom="var(--show-accent)" colorTo="var(--show-lamp)" />
              <p className="text-sm text-(--show-muted)">{labels.email}</p>
              <TrackedLink
                href={`mailto:${profile.email}`}
                trackLabel="contact_email"
                track="cta.contact:email"
                className="mt-1 block text-xl font-semibold break-all text-(--show-text) underline-offset-4 hover:text-(--show-accent) hover:underline sm:text-3xl"
              >
                {profile.email}
              </TrackedLink>
              <div className="mt-5 flex justify-center">
                <TrackedLink href={`mailto:${profile.email}`} trackLabel="contact_email_button" track="cta.contact:email_button" className={interactiveHoverClass(undefined, true)}>
                  <InteractiveHoverContent filled icon={<Mail className="size-4 shrink-0" />}>
                    {site.copy.home.ctaEmail}
                  </InteractiveHoverContent>
                </TrackedLink>
              </div>
            </div>
          </section>

          <div className="mx-auto grid max-w-4xl gap-6 md:grid-cols-2">
            <MagicCard data-section="resume" className="rounded-xl border bg-card p-6" color="var(--show-accent)" wash="8%">
              <h2 className="mb-4 text-xl font-semibold">{labels.resume}</h2>
              <ResumeButtons pdfLabel={labels.resumePdf} docxLabel={labels.resumeDocx} />
            </MagicCard>
            <MagicCard data-section="socials" className="rounded-xl border bg-card p-6" color="var(--show-accent-2)" wash="8%">
              <h2 className="mb-4 text-xl font-semibold">{labels.socials}</h2>
              <div className="dark rounded-2xl bg-[#0B0B10] py-2">
                <SocialDock links={profile.socials} />
              </div>
              <ul className="mt-4 flex flex-wrap justify-center gap-x-5 gap-y-2">
                {profile.socials.map((s) => (
                  <li key={s.href}>
                    <TrackedLink href={s.href} kind="social" target="_blank" rel="noopener noreferrer me" className={`${linkClass} hover:underline`}>
                      {s.label}
                    </TrackedLink>
                  </li>
                ))}
              </ul>
            </MagicCard>
          </div>
        </div>
      </div>
    </Layout>
  );
}
