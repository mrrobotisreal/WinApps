import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { isGame } from "@/content/games";
import { projects } from "@/content/projects";
import { profile } from "@/content/profile";
import { site } from "@/content/site";
import { ogCard, ogSize } from "@/lib/og-card";

export const size = ogSize;
export const contentType = "image/png";

export function generateStaticParams() {
  return projects.filter((p) => p.tier !== "archive").map((p) => ({ slug: p.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = projects.find((p) => p.slug === slug)!;
  if (isGame(slug) && project.media.film?.poster) {
    const poster = await readFile(join(process.cwd(), "public", project.media.film.poster));
    return new ImageResponse(
      <div
        style={{
          width: "100%",
          height: "100%",
          backgroundImage: `url(data:image/jpeg;base64,${poster.toString("base64")})`,
          backgroundSize: `${ogSize.width}px ${(ogSize.width * 9) / 16}px`,
          backgroundPosition: "center",
        }}
      />,
      ogSize
    );
  }
  return ogCard({
    eyebrow: site.copy.pages.projects.title.toUpperCase(),
    title: project.displayName ?? project.name,
    subtitle: project.tagline,
    footer: `${profile.shortName} · ${site.baseUrl.replace("https://", "")}`,
  });
}
