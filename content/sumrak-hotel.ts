/** Shared by the game showcase, structured metadata, and portfolio exports. */
const url = "https://sumrak-hotel.winapps.io/";

export const hotel = {
  url,
  archive: url + "watch/",
  score: "The Night Register",
  slug: "sumrak-hotel" as const,
  host: new URL(url).host,
  name: "Сумрак Hotel",
  film: {
    title: "The Fourteenth Bell",
    seconds: 138,
    src: "/sumrak-hotel/trailer.mp4",
    poster: "/sumrak-hotel/poster.jpg",
    alt: "Sumrak Hotel gameplay trailer. A clerk counts the tolls of a submerged bell as you climb fifteen floors and fly to Kalinobrod.",
  },
  reel: {
    title: "Stone and Brass",
    seconds: 39,
    src: "/sumrak-hotel/graphics.mp4",
    poster: "/sumrak-hotel/studies/lobby-086.jpg",
    alt: "The same camera moves through the lobby in builds 0.8.0 and 0.8.6, with Russian and English labels.",
  },
  intro: [
    "I built Сумрак to practice Russian through stories. I wanted to know what would happen if I had to listen to one of those stories while something was coming down the hall.",
    "I turned that idea into a first-person shooter set in a creepypasta story on the edge of a cold sea. The guests speak Russian. So does the voice on your radio. When someone whispers «Не смотри в зеркала», you have a moment to work out what they mean before you pass the next mirror.",
  ],
  play: [
    "Find the brass key, clear the floor of cryptids and follow the sign for Лестница (stairs). On the fifteenth floor, look for Крыша (roof). The broad stairs in the tall lobbies take you to an upper gallery on the same floor.",
    "English subtitles are available throughout the dialogue. Turn on Russian above English to follow each spoken word. Register pages open in Russian. Press T to read the translation.",
  ],
};

export const cryptids = [
  { id: "drowned", name: "The Drowned", story: "Still in their dinner jackets, they stagger down the halls of the first eight floors." },
  { id: "bellman", name: "Bellman", story: "Look for the red uniform and listen for his call. By the Salt Archive, ten of them patrol a single floor." },
  { id: "hound", name: "Reef Hound", story: "A low shape on the carpet. The growl is your warning before it breaks into a charge." },
  { id: "veil", name: "The Veiled", story: "A bride in a ruined gown slides sideways as she watches you. She can reach you from across the room." },
  { id: "hart", name: "The Hollow Hart", story: "The first antlers appear among the palms of the Winter Garden. Look between the ribs." },
  { id: "keeper", name: "The Keeper", story: "He returns on floors 5, 10 and 15, stronger each time. Wound him and he gets faster." },
];

export const discoveries = [
  {
    title: "A knock at the door",
    image: "guests", alt: "A guest sits up in room 514, asking you to keep your voice down.",
    body: "You can open a numbered door or sprint through it. Guests occupy 88 rooms, including 16 with two speakers. Some guests lunge into the hall. Others are pinned to their beds by roots. Eight more rooms hold a Weeping Woman. Hurting a guest won’t help you clear a floor.",
  },
  {
    title: "A second listen",
    image: "replay", alt: "An older guest raises a hand to her chest as the man in the next bed listens in room 212.",
    body: "Watch a guest’s hands and eyes as you move around the room. When they finish speaking, hold B to look closer. Y replays the line with the same gestures and U slows it to three-quarter speed.",
  },
  {
    title: "Koala Power and supplies",
    image: "koala", alt: "First-person view of the player hugging the plush koala in room 108.",
    body: "Find one of 19 plush koalas and hold it close. Each hug refills your health and ammunition once per toy per floor attempt. You can switch Koala Power off. Salt wards absorb damage, draughts restore health and each lunar shard raises maximum health by five and power by four percent.",
  },
  {
    title: "Dinner service",
    image: "service", alt: "A pan of red sauce simmers over a gas flame in the restaurant kitchen.",
    body: "The kitchens on 1 and 8 are quiet. Chefs cook for guests on 2 and 11. Creatures feed on 5 and 15. Switch on the burners, open a fridge or check the walk-in freezer on every kitchen floor except 5. A serving restores up to five health. The menu changes with each new run.",
  },
  {
    title: "A film inside the game",
    image: "cinema", alt: "A lighthouse and the red eclipse light the screen of the hotel cinema.",
    body: "On 3, 7, 12 and 14 you can watch The Last Light, a 40-second film that loops while the hotel stays active. Press E in the center aisle for a clear view. Press it again to get up.",
  },
  {
    title: "Below the pool",
    image: "water", alt: "Light falls through the glass roof onto the Winter Garden pool.",
    body: "On 4, 6, 10 and 13, follow the Russian word above the water down to the mosaic. Each pool hides a different encounter. Look for lilies, a pulse, three notes and a suitcase. You have thirty seconds of air.",
  },
];

export const secrets = [
  {
    title: "The sea caves",
    body: "Crawl behind the vent in 109 or the bookcase in 113. Interrupt the ritual before the strike and you can rescue the captive from five members of the Choir. Wait and they become the Burned Choir. A rescue changes the rooftop, the takeoff film and the voices you hear in flight.",
  },
  {
    title: "Room 209",
    body: "Listen for tapping behind the bookcase. Twelve operators watch the hotel on nine recorded channels and one live camera. If the staff are unharmed, Detective Gromov hands you his calling card. You can read both sides in Russian or English.",
  },
  {
    title: "Two roofs in Kalinobrod",
    body: "Base calls you to the amber lights on the west bank. Carry Gromov’s card and he directs you to the blue lights by the clock tower on the east bank. Land there to archive the card on the title screen. Your passenger can come with you to either roof.",
  },
];

export const studies = [
  { id: "book", name: "Night register", version: "0.8.6", change: "A bare counter gains an open ledger, a ribbon, a pen and a brass service bell." },
  { id: "staircase", name: "Staircase", version: "0.8.6", change: "Carved balusters and a polished handrail catch the warm light along the stairs." },
  { id: "chandelier", name: "Chandelier", version: "0.8.6", change: "Individual brass fittings and lamps replace the broad bands of light above the lobby." },
  { id: "clock", name: "Clock", version: "0.8.6", change: "A stopped clock with a star at its center fills the empty arch." },
  { id: "lobby", name: "Lobby", version: "0.8.6", change: "Compare the stone floor, the two staircases and the relief work high above reception." },
  { id: "silk", name: "Cobweb", version: "0.8.7", change: "A web catches the light in front of the rain streaking down the window." },
  { id: "swallows", name: "Swallows", version: "0.8.7", change: "Two swallows face each other in the weave of the carpet. Look for the loose threads along the edge." },
  {
    id: "postcard",
    name: "Postcard",
    version: "0.8.7",
    change: "A postcard lies on the carpet outside the door.",
    quotation: { ru: "Буду ждать тебя у лестницы. Родная моя…", en: "I’ll wait for you by the stairs. My darling…" },
  },
];

export const controls = [
  {
    title: "In the hotel",
    keys: [
      ["WASD + mouse", "Move and look around"],
      ["Shift / Space / C", "Sprint, jump or crouch. In the pool, rise with Space and dive with C."],
      ["E", "Open doors, interact with objects, hug a koala or board the helicopter"],
      ["F / Q / Z", "Toggle the flashlight, drink a draught or take a serving"],
      ["Hold B", "Look closer. Use the wheel or + and − to zoom."],
      ["Y / U", "Replay a guest’s words or slow their delivery while looking closer."],
      ["M or Tab / G", "Open the map, then cycle its levels with G"],
      ["J / T", "Open the register, then toggle the translation with T"],
      ["← / →", "Turn the pages of the register"],
      ["I", "Inspect the calling card once you’ve found it"],
      ["Hold X", "Open the equipment wheel. Tap X to return to the previous slot."],
      ["P or Esc", "Pause and open settings"],
    ],
  },
  {
    title: "In flight",
    keys: [
      ["WASD + mouse", "Move and steer. Release the movement keys to hover."],
      ["Shift + W", "Boost forward"],
      ["Space / C", "Climb or descend. Hold C above the marked roof to land."],
      ["V", "Switch between cockpit and chase views"],
      ["M or Tab", "Check the terrain and route"],
    ],
  },
];
