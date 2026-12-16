import { Project } from "../schema";
import { island, islandKeys, places } from "../sicilia";

const { film } = island;

export const sicilia = Project.parse({
  slug: island.slug,
  name: island.name,
  tier: "standard",
  order: 1.5,
  status: "active",
  role: "Game creator and developer",
  start: "2026-12",
  end: null,
  tagline: "Drive, fly and dive through the places Alina and I love in Sicily and Nazaré, Portugal.",
  summary: [...island.intro, island.engagement],
  sections: [
    {
      id: "island", heading: "Around the island",
      paragraphs: [`Watch ${film.title}, a gameplay trailer narrated by Mr. Wintrow. The project page lets you jump to each place in the film.`],
      bullets: places.map((place) => `**${place.name}** ${place.story} ${place.tip}`),
    },
    {
      id: "controls", heading: "Playing on desktop",
      paragraphs: ["The game runs in a browser with a keyboard and mouse. Settings include options for language and injury effects."],
      bullets: islandKeys.map(([key, action]) => `**${key}** ${action}`),
    },
    { id: "plans", heading: "Where we’re headed", paragraphs: [island.next] },
  ],
  tech: ["TypeScript", "Three.js", "WebGL2", "Rapier", "Blender", "Vite", "ElevenLabs"],
  links: [
    { label: "Play Sicilia", href: island.url, external: true },
    { label: "Sicilia films and photos", href: island.archive, external: true },
    { label: "Watch The Long Way Home", href: film.src },
  ],
  media: {
    banner: {
      kind: "image", src: "/sicilia/banner.jpg", width: 1500, height: 300,
      alt: "The Sicilia cove emblem and title beside Alina and Mitch driving a red convertible along the beach at sunset.",
    },
    film: { kind: "video", src: film.src, poster: film.poster, width: 1920, height: 1080, alt: film.alt },
  },
  seo: {
    title: "Sicilia · An open-world game by Mitch Wintrow",
    description: "Play as Mitch or Alina in Sicilia, an open-world browser game inspired by their travels in Sicily and their engagement in Nazaré, Portugal. Watch the trailer.",
  },
});
