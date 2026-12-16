import { Project } from "../schema";
import { cryptids, discoveries, hotel } from "../sumrak-hotel";
import { hotelStops } from "../sumrak-hotel-guide";

const { film } = hotel;

export const sumrakHotel = Project.parse({
  slug: hotel.slug,
  name: "Sumrak Hotel",
  displayName: hotel.name,
  tier: "standard",
  order: 4.5,
  status: "active",
  role: "Game creator and developer",
  start: "2026-12",
  end: null,
  tagline: "A horror FPS for practicing Russian. Climb 15 floors of a haunted hotel and escape by helicopter.",
  summary: [...hotel.intro, `Play in your desktop browser at ${hotel.host}. Watch ${film.title} or visit the public archive for films and screenshots.`],
  numbers: [
    { label: "Hotel floors", value: "15" },
    { label: "Guest-room doors", value: "256" },
    { label: "Required creatures", value: "319" },
    { label: "Flight checkpoints", value: "3" },
  ],
  sections: [
    { id: "game", heading: "Inside the hotel", paragraphs: hotel.play },
    {
      id: "register",
      heading: "The night register",
      paragraphs: ["Select a floor on the project page to hear Obsidian’s Russian dialogue or jump to its scene in the trailer."],
      bullets: hotelStops.map((stop) => `**${stop.name} (${stop.ru})** ${stop.story}`),
    },
    {
      id: "cryptids",
      heading: "The cryptids",
      paragraphs: cryptids.map(({ name, story }) => `**${name}** ${story}`),
    },
    {
      id: "rooms",
      heading: "Behind the doors",
      paragraphs: discoveries.map(({ title, body }) => `**${title}** ${body}`),
    },
    {
      id: "graphics",
      heading: "How the hotel changed",
      paragraphs: ["The Fourteenth Bell uses only gameplay and in-engine camera work from build 0.12.9. The public archive follows changes to the hotel, the guests and the flight. Stone and Brass compares the early 0.8.0 and 0.8.6 lobbies."],
    },
  ],
  tech: ["TypeScript", "Three.js", "WebGL2", "Rapier", "Blender", "Vite", "ElevenLabs"],
  links: [
    { label: "Play Sumrak Hotel", href: hotel.url, external: true },
    { label: "Hotel films and screenshots", href: hotel.archive, external: true },
    { label: "Watch The Fourteenth Bell", href: film.src },
    { label: "Сумрак, my Russian learning app", href: "/projects/sumrak" },
  ],
  media: {
    banner: {
      kind: "image",
      src: "/sumrak-hotel/banner.jpg",
      alt: "The red eclipse and Сумрак Hotel wordmark beside the antlered Keeper in the Crown Suite.",
      width: 1500,
      height: 300,
    },
    film: { kind: "video", src: film.src, poster: film.poster, width: 1920, height: 1080, alt: film.alt },
  },
  seo: {
    title: "Sumrak Hotel (Сумрак Hotel) · Russian horror FPS",
    description: "Play Mitch Wintrow’s Russian-language horror FPS or watch The Fourteenth Bell. Explore 15 floors, hear the cryptids and fly from the roof to Kalinobrod.",
  },
});
