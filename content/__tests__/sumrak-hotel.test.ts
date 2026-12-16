import { readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { profile } from "@/content/profile";
import { getProject } from "@/content/projects";
import { site } from "@/content/site";
import { cryptids, discoveries, hotel, studies } from "@/content/sumrak-hotel";
import { hotelStops } from "@/content/sumrak-hotel-guide";
import { gameLd } from "@/lib/structured-data";

const project = getProject(hotel.slug)!;
const files = join(process.cwd(), "public", hotel.slug);

describe("Сумрак Hotel", () => {
  it("keeps public play and the film archive separate from the language app", () => {
    const path = `/projects/${hotel.slug}`;
    const menu = site.nav.find((item) => item.href === "/projects")!.children!;
    expect(menu.map((item) => item.href)).toEqual(expect.arrayContaining([path, "/projects/sumrak"]));
    expect(project.links.map((link) => link.href)).toContain("/projects/sumrak");
    expect(project.links.map((link) => link.href)).toEqual(expect.arrayContaining([hotel.url, hotel.archive]));
    expect(JSON.stringify(project)).not.toMatch(/coming soon|lichtenau|localhost|127\.0\.0\.1/i);
    const game = gameLd(project, profile);
    expect(game.url).toBe(site.baseUrl + path);
    expect(game.trailer.contentUrl).toBe(site.baseUrl + project.media.film!.src);
  });

  it("accounts for the rooms, guests, creatures and collectibles in the guide", () => {
    const floors = hotelStops.flatMap(({ floor }) => floor ?? []);
    expect(floors).toHaveLength(15);
    expect(floors.reduce((n, floor) => n + floor.rooms, 0)).toBe(256);
    expect(floors.reduce((n, floor) => n + floor.threats, 0)).toBe(319);
    expect(floors.reduce((n, floor) => n + floor.guests, 0)).toBe(88);
    expect(floors.filter((floor) => floor.mourner)).toHaveLength(8);
    expect(new Set(floors.flatMap((floor) => floor.koalas)).size).toBe(19);
    expect(hotelStops.slice(15).map(({ id }) => id)).toEqual(["roof", "pass", "tarn", "town"]);
  });

  it("links every stop to its matching bilingual chapter in the published film", () => {
    const vtt = readFileSync(join(files, "chapters.vtt"), "utf8");
    const chapters = vtt.trim().split("\n\n").slice(1);
    expect(chapters).toHaveLength(hotelStops.length + 2);
    const stamp = (s: number) => new Date(s * 1000).toISOString().slice(11, 23);
    hotelStops.forEach(({ time, name, ru }, index) => {
      const [times, title] = chapters[index + 1].split("\n");
      expect(times.split(" --> ")[0]).toBe(stamp(time));
      expect(title).toContain(`${name} / ${ru}`);
    });
    expect(chapters.at(-1)).toContain(` --> ${stamp(hotel.film.seconds)}`);
  });

  it("has an ordered word cue for every spoken word at each stop", () => {
    for (const { id, voice } of hotelStops) {
      expect(voice.starts, id).toHaveLength(voice.ru.split(" ").length);
      expect(voice.starts.every((ms, i) => ms > (voice.starts[i - 1] ?? -1)), id).toBe(true);
    }
  });

  it("ships all local media, including content selected interactively", () => {
    const paths = [
      "trailer.mp4", "graphics.mp4", "poster.jpg", "bell.mp3", "theme.m4a", "arrival.webp", "eclipse.webp", "check-in.jpg", "landing.jpg",
      ...["en", "ru"].flatMap((lang) => [`trailer.${lang}.vtt`, `graphics.${lang}.vtt`, `transcript.${lang}.vtt`]),
      ...hotelStops.flatMap(({ id, voice }) => [`floors/${id}.jpg`, `voices/${voice.clip}.mp3`]),
      ...cryptids.flatMap(({ id }) => [`creatures/${id}.jpg`, `creatures/${id}.mp3`]),
      ...discoveries.map(({ image }) => `rooms/${image}.jpg`),
      ...studies.flatMap(({ id, version }) => [`studies/${id}-080.jpg`, `studies/${id}-${version.replaceAll(".", "")}.jpg`]),
    ];
    for (const file of paths) expect(statSync(join(files, file)).size, file).toBeGreaterThan(0);
  });
});
