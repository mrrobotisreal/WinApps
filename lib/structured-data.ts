/**
 * schema.org JSON-LD builders, pure so they can be tested and reused by exporters.
 */
import type { Experience, InternalBlogPost, Profile, Project } from "@/content/schema";
import { site } from "@/content/site";
import { hotel } from "@/content/sumrak-hotel";

const abs = (path: string) => (path === "/" ? site.baseUrl : `${site.baseUrl}${path}`);

export function personLd(profile: Profile) {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    name: profile.name,
    alternateName: profile.shortName,
    jobTitle: profile.title,
    url: site.baseUrl,
    email: `mailto:${profile.email}`,
    sameAs: profile.socials.map((s) => s.href),
    knowsLanguage: ["English", ...profile.languages.map((l) => l.name)],
  };
}

export function softwareApplicationLd(project: Project, author: Profile) {
  const live = project.links.find((l) => l.external);
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: project.displayName ?? project.name,
    description: project.seo.description,
    applicationCategory:
      project.slug === "sumrak" ? "EducationalApplication" : project.slug === "mm-admin" ? "BusinessApplication" : "MultimediaApplication",
    operatingSystem: project.slug === "sumrak" ? "Android" : project.slug === "mm-admin" ? "Web, Android" : "Web, Android, iOS",
    url: live?.href ?? abs(`/projects/${project.slug}`),
    author: { "@type": "Person", name: author.name, url: site.baseUrl },
  };
}

export function hotelGameLd(project: Project, author: Profile) {
  const { film } = hotel;
  return {
    "@context": "https://schema.org",
    "@type": "VideoGame",
    name: hotel.name,
    alternateName: project.name,
    description: project.seo.description,
    url: abs(`/projects/${project.slug}`),
    image: abs(film.poster),
    author: { "@type": "Person", name: author.name, url: site.baseUrl },
    gamePlatform: "Desktop web browser",
    playMode: "https://schema.org/SinglePlayer",
    genre: ["Horror", "First-person shooter"],
    inLanguage: ["ru", "en"],
    trailer: {
      "@type": "VideoObject",
      name: `${project.name} — ${film.title}`,
      description: film.alt,
      duration: `PT${film.seconds}S`,
      dateCreated: "2026-12-14",
      contentUrl: abs(film.src),
      thumbnailUrl: abs(film.poster),
      inLanguage: ["en", "ru"],
    },
  };
}

export function organizationLd(name: string, url: string, founder: Profile) {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name,
    url,
    founder: { "@type": "Person", name: founder.name, url: site.baseUrl },
  };
}

export function breadcrumbLd(trail: Array<{ name: string; path: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: trail.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: abs(item.path),
    })),
  };
}

export function experienceBreadcrumb(entry: Experience, sectionTitle: string, homeLabel: string) {
  return breadcrumbLd([
    { name: homeLabel, path: "/" },
    { name: sectionTitle, path: "/portfolio" },
    { name: entry.company, path: `/portfolio/${entry.slug}` },
  ]);
}

/** schema.org BlogPosting for an in-repo post; `sameAs` points at the original if it was published elsewhere first. */
export function blogPostingLd(post: InternalBlogPost, author: Profile) {
  const url = abs(post.href);
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.seo.description,
    datePublished: post.publishedOn,
    url,
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    image: post.cover.src.startsWith("http") ? post.cover.src : abs(post.cover.src),
    inLanguage: "en",
    author: { "@type": "Person", name: author.name, url: site.baseUrl },
    publisher: { "@type": "Person", name: author.name, url: site.baseUrl },
    ...(post.original ? { sameAs: [post.original.href] } : {}),
  };
}
