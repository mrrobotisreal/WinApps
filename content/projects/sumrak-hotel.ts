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
  summary: [...hotel.intro, `Coming soon to ${hotel.host}. Watch the gameplay trailer on the project page.`],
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
      heading: "Graphics in progress",
      paragraphs: ["Compare the original 0.8.0 hotel with the lobby in 0.8.6 and the corridors in 0.8.7. Watch Stone and Brass for a moving tour. The game runs in a desktop browser with WebGL2, a keyboard and a mouse."],
    },
  ],
  tech: ["TypeScript", "Three.js", "WebGL2", "Rapier", "Blender", "Vite", "ElevenLabs"],
  links: [{ label: "Сумрак, my Russian learning app", href: "/projects/sumrak" }],
  media: {
    banner: {
      kind: "image",
      src: "/sumrak-hotel/banner.jpg",
      alt: "The red eclipse and Сумрак Hotel wordmark beside the hotel on its rocky shore.",
      width: 1500,
      height: 300,
    },
    film: { kind: "video", src: film.src, poster: film.poster, width: 1920, height: 1080, alt: film.alt },
  },
  seo: {
    title: "Sumrak Hotel (Сумрак Hotel) · Russian horror FPS",
    description: "Watch the gameplay trailer for Mitch Wintrow’s Russian-language horror FPS. Explore 15 floors, hear the cryptids and fly from the roof to Lichtenau.",
  },
});
