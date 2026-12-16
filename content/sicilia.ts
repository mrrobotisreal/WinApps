/** Shared by the playable island guide, the portfolio and its text editions. */
const url = "https://sicilia.winapps.io/";

export const island = {
  slug: "sicilia" as const,
  name: "Sicilia",
  url,
  archive: url + "watch/",
  film: {
    title: "The Long Way Home",
    src: "/sicilia/trailer.mp4",
    poster: "/sicilia/poster.jpg",
    seconds: 112,
    alt: "Sicilia gameplay trailer. Alina and Mitch take the coast road from Sicily to Nazaré by car, plane and parachute.",
  },
  score: "La strada di casa",
  intro: [
    "When Alina and I came home from Sicily, I wanted to walk down that little street in Balestrate again. I wanted to turn the corner and see what was there. So I started building Sicilia.",
    "It’s an open-world game where you can play as me or my fiancée, Alina. I put our favorite places close enough together to drive between them. We can leave the apartment, borrow a scooter and be halfway up Etna before dark.",
  ],
  engagement: "I asked Alina to marry me in Nazaré, Portugal. She said yes. That’s why, if you drive far enough along the coast of my Sicily, you’ll find the Atlantic. Even the rings we wear in the game are ours.",
  next: "I’m working toward two more playable regions. One will take us to Salzburg, Austria. The other will connect Grand Junction, Delta and Montrose in western Colorado. Neither region is playable yet.",
};

export const islandChapters = [
  { time: 0, name: "The photograph" },
  { time: 10, name: "Two travellers" },
  { time: 15.5, name: "Segesta to Balestrate" },
  { time: 22, name: "The road to Palermo" },
  { time: 30, name: "Below the island" },
  { time: 36, name: "Two wheels on Etna" },
  { time: 42, name: "The getaway" },
  { time: 52, name: "A change of plan" },
  { time: 62, name: "Free fall" },
  { time: 69, name: "The coast road" },
  { time: 76, name: "Nazaré" },
  { time: 80, name: "Praia do Norte" },
  { time: 88, name: "The rings" },
  { time: 96, name: "The cliff swing" },
  { time: 104, name: "Sicilia" },
];

/** Scene links use the first frame of the location, sometimes partway into a chapter. */
export const places = [
  {
    id: "segesta", name: "Segesta", region: "Sicily", time: 15.5,
    alt: "Mitch and Alina walk toward the Doric temple on the hill at Segesta.",
    story: "Leave the car below the temple and walk between the columns. From the lookout you can see the road winding back through the valley.",
    tip: "Press U to catch the last light. Shift + U holds it there while you line up a photo.",
  },
  {
    id: "balestrate", name: "Balestrate", region: "Sicily", time: 19,
    alt: "Alina and Mitch walk down a narrow street past a parked white jeep.",
    story: "Our place is off Via Palermo. Look for the scooter by the courtyard and take the frosted door on the left. You can change clothes in the bedroom and the game remembers what you wore.",
    tip: "Search the map for Casa. Press C in the bedroom to change one outfit, or Shift + C for both.",
  },
  {
    id: "palermo", name: "Palermo", region: "Sicily", time: 23.5,
    alt: "The two travellers approach a lit market in Palermo at night.",
    story: "Thread the car through Quattro Canti, walk through the market and head to Teatro Massimo. Inside, a pianist plays an original piece called Notturno a Palermo.",
    tip: "Try the view from the stalls, then head down to the boats at La Cala.",
  },
  {
    id: "terrasini", name: "Terrasini", region: "Sicily", time: 30,
    alt: "A shark swims past an octopus in the blue water below the grotto.",
    story: "Jump from the rocks together and swim underneath the coast. The grotto opens out into a second landscape of sea fans, schools of fish and much larger visitors.",
    tip: "Hold C to dive and Space to swim back to the surface.",
  },
  {
    id: "etna", name: "Mount Etna", region: "Sicily", time: 38.5,
    alt: "A dirt bike follows the narrow ridge of a red volcanic crater on Etna.",
    story: "Trade the scooter for a dirt bike. Ride the ridge above the sea, try a jump on the track or fly over the eruption to see the lava from above.",
    tip: "Use Space to lift the front wheel. Level out before you land.",
  },
  {
    id: "streets", name: "The getaway", region: "Sicily", time: 43.25,
    alt: "A blue and white police car in the shade of the palms.",
    story: "Take the red Riva Spider into town. The island has traffic, police and a forgiving reset for the decidedly less forgiving corners.",
    tip: "Once a crash or encounter is over, press T to restore the cars and roadside scenery.",
  },
  {
    id: "airfield", name: "Palermo airport", region: "Sicily", time: 52,
    alt: "A white and red jet lifts off from the runway beside the sea.",
    story: "Start in the Falco trainer or take the Saetta jet out over the coast. A third option is Air Alina, a passenger plane with her name on the side.",
    tip: "Search for the aircraft on the island map. E boards it, Q lines you up and W gets you rolling.",
  },
  {
    id: "dive", name: "Free fall", region: "Above the island", time: 62,
    alt: "Two skydivers in free fall above the cloud layer.",
    story: "Once the plane is high enough, we can both jump. Bank through the clouds side by side and pick a landing spot on the beach.",
    tip: "Press E to leave the plane. Release Space, then press it again in free fall to open both parachutes.",
  },
  {
    id: "norte", name: "Praia do Norte", region: "Nazaré, Portugal", time: 80,
    alt: "A surfer rides the face of a turquoise wave at Praia do Norte.",
    story: "Follow a surfer into the barrel or head out together on a jet ski. A breaking wave can throw both of us into the water. Dive under the next one and watch the whitewater pass overhead.",
    tip: "Press E on the path above the sand to follow the surfers. V switches the camera from inside the tube to the chase or overhead view.",
  },
  {
    id: "swing", name: "The cliff swing", region: "Nazaré, Portugal", time: 97.75,
    alt: "Alina and Mitch sit together on a wooden swing above the coast at dusk.",
    story: "Take the funicular to the headland, look for the stag with a surfboard and walk out to our swing. This is where I like to end the drive.",
    tip: "Shift + N takes you to the swing. Press E to sit down, W to go higher and Enter to save the view.",
  },
];

export const islandKeys = [
  ["/", "Search the island map. Set a waypoint or travel there."],
  ["Tab", "Open settings and quick travel."],
  ["Backtick", "Switch between Mitch and Alina. You can also use Play as in settings."],
  ["W A S D", "Walk, swim or steer. Hold Shift for speed."],
  ["E", "Interact, board a vehicle or get out."],
  ["V", "Change camera. Use the mouse or arrow keys to look around."],
  ["X", "Take a portrait on foot. Cycle poses with V and save with Enter."],
  ["U", "Change the time of day. Shift + U pauses the clock."],
  ["M", "Mute or unmute the game."],
];
