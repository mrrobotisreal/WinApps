import Link from "next/link";
import Layout from "@/components/layout";
import { LightRays } from "@/components/magicui/light-rays";
import { InteractiveHoverContent, interactiveHoverClass } from "@/components/magicui/interactive-hover-button";
import { site } from "@/content/site";

const { labels, pages } = site.copy;

/** The 404 in the WinApps showcase language: a dark stage, the message, and two ways back. */
export default function NotFound() {
  return (
    <Layout>
      <div className="wa-show-winapps wa-motion-always container mx-auto px-4 py-16">
        <section data-section="hero" className="dark wa-stage wa-stage-hero mx-auto max-w-3xl space-y-6 px-5 py-16 text-center sm:px-10">
          <LightRays count={5} color="rgb(167 139 250 / 0.18)" speed={16} blur={44} length="85%" seed={404} />
          <p aria-hidden="true" className="text-7xl font-bold tracking-[-0.04em] text-(--show-accent) sm:text-8xl">
            404
          </p>
          <h1 className="text-3xl font-bold tracking-[-0.02em] text-(--show-text) sm:text-4xl">{labels.notFoundTitle}</h1>
          <p className="text-lg text-(--show-text)/80">{labels.notFoundBody}</p>
          <ul className="flex flex-wrap justify-center gap-3 pt-2">
            <li>
              <Link href="/" data-track="cta.404:home" className={interactiveHoverClass(undefined, true)}>
                <InteractiveHoverContent filled>{labels.home}</InteractiveHoverContent>
              </Link>
            </li>
            <li>
              <Link href="/projects" data-track="cta.404:projects" className={interactiveHoverClass()}>
                <InteractiveHoverContent>{pages.projects.title}</InteractiveHoverContent>
              </Link>
            </li>
          </ul>
        </section>
      </div>
    </Layout>
  );
}
