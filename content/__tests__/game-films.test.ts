import { readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { captionLanguages } from "@/content/games";
import { profile } from "@/content/profile";
import { getProject } from "@/content/projects";
import { island, islandChapters, places } from "@/content/sicilia";
import { site } from "@/content/site";
import { hotel } from "@/content/sumrak-hotel";
import { gameLd } from "@/lib/structured-data";

const file = (src: string) => join(process.cwd(), "public", src);
const text = (src: string) => readFileSync(file(src), "utf8");
const stamp = (s: number) => new Date(s * 1000).toISOString().slice(11, 23);

describe.each([island, hotel])("$slug film", (game) => {
  const { slug, film, url, archive } = game;
  const project = getProject(slug)!;

  it("agrees on the public links in the menu, project and search metadata", () => {
    const menu = site.nav.find((item) => item.href === "/projects")!;
    expect(menu.children!.map((item) => item.href)).toContain(`/projects/${slug}`);
    expect(url).toBe(`https://${slug}.winapps.io/`);
    expect(archive).toBe(url + "watch/");
    expect(project.links.map((link) => link.href)).toEqual(expect.arrayContaining([url, archive]));
    expect(project.media.film).toMatchObject({ src: film.src, poster: film.poster, width: 1920, height: 1080 });
    const metadata = gameLd(project, profile);
    expect(metadata.potentialAction.target).toBe(url);
    expect(metadata.subjectOf).toBe(archive);
    expect(metadata.trailer).toMatchObject({
      contentUrl: site.baseUrl + film.src,
      thumbnailUrl: site.baseUrl + film.poster,
      duration: `PT${film.seconds}S`,
    });
  });

  it("ships a full video file, poster, score and all caption and transcript tracks", () => {
    // A Git LFS pointer or an incomplete upload must not pass as a trailer.
    expect(statSync(file(film.src)).size).toBeGreaterThan(1_000_000);
    expect(statSync(file(film.poster)).size).toBeGreaterThan(1_000);
    expect(statSync(file(`/${slug}/glow.webp`)).size).toBeGreaterThan(0);
    expect(statSync(file(`/${slug}/theme.m4a`)).size).toBeGreaterThan(1_000);
    for (const language of Object.keys(captionLanguages[slug])) {
      for (const kind of ["trailer", "transcript"]) {
        const track = text(`/${slug}/${kind}.${language}.vtt`);
        expect(track.startsWith("WEBVTT\n")).toBe(true);
        const cues = [...track.matchAll(/^(\d\d:\d\d:\d\d\.\d{3}) --> (\d\d:\d\d:\d\d\.\d{3})/gm)];
        expect(cues.length).toBeGreaterThan(10);
        for (const [, start, end] of cues) {
          expect(start < end && end <= stamp(film.seconds), `${kind}/${language} at ${start}`).toBe(true);
        }
      }
    }
  });
});

describe("Sicilia guide", () => {
  it("pairs each stop and the opening drive with local footage", () => {
    const assets = ["coast.mp4", "coast.jpg", "banner.jpg", "cala.svg", "friends.jpg", "isola.jpg", "sunset.jpg", "rings.jpg", "ride.jpg"];
    expect(new Set(places.map((place) => place.id)).size).toBe(places.length);
    for (const place of places) {
      expect(place.time).toBeGreaterThanOrEqual(0);
      expect(place.time).toBeLessThan(island.film.seconds);
      assets.push(`places/${place.id}.jpg`);
    }
    for (const asset of assets) expect(statSync(file(`/sicilia/${asset}`)).size, asset).toBeGreaterThan(0);
  });

  it("seeks to the same scenes in the player and native chapter track", () => {
    const chapters = text("/sicilia/chapters.vtt").trim().split("\n\n").slice(1);
    expect(chapters).toHaveLength(islandChapters.length);
    islandChapters.forEach(({ time, name }, i) => {
      const end = islandChapters[i + 1]?.time ?? island.film.seconds;
      expect(chapters[i]).toBe(`${stamp(time)} --> ${stamp(end)}\n${name}`);
    });
  });
});
