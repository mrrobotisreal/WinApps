// Dialogue and register pages are transcribed from the game. Word cues are
// milliseconds from the start of each recording. Chapter times are seconds.
export type HotelStop = {
  id: string;
  name: string;
  ru: string;
  time: number;
  imageAlt: string;
  story: string;
  floor?: {
    rooms: number;
    threats: number;
    guests: number;
    koalas: string[];
    mourner?: string;
    page: { en: [string, string]; ru: [string, string] };
  };
  voice: { clip: string; ru: string; en: string; starts: number[] };
};

export const hotelStops: HotelStop[] = [
  {
    id: "floor-01",
    name: "The Grand Lobby",
    ru: "Главный вестибюль",
    time: 10.5,
    imageAlt: "Twin staircases beneath the chandelier in the lobby.",
    story: "Ring the bell at reception. The lights dip and another bell answers behind you. Take the wide stairs to the gallery, or turn back for a silent restaurant and a working kitchen.",
    floor: {
      rooms: 18, threats: 11, guests: 7, koalas: ["108", "111"], mourner: "105",
      page: {
        en: [
          "Night register · 18 October",
          "One arrival after dusk. No luggage. He asked for the fifteenth floor. I told him the lift had been out for thirty years. He smiled as if I had said something kind.",
        ],
        ru: [
          "Журнал ночной смены · 18 октября",
          "После заката прибыл один постоялец. Без багажа. Попросил номер на пятнадцатом этаже. Я сказал ему, что лифт уже тридцать лет не работает. Он улыбнулся, будто я сказал ему что-то доброе.",
        ],
      },
    },
    voice: {
      clip: "arrival",
      ru: "База, я на месте. Отель «Сумрак». Как слышно?",
      en: "Base, I’m at Сумрак Hotel. Do you copy?",
      starts: [280, 980, 1120, 1240, 2040, 2420, 3120, 3320],
    },
  },
  {
    id: "floor-02",
    name: "The Banquet Rooms",
    ru: "Банкетные залы",
    time: 36.5,
    imageAlt: "An apple and a candelabrum on the white cloth of the banquet table.",
    story: "Listen for silverware in the banquet hall. In the south wing, guests are still eating and two chefs tend the stoves. Somewhere behind a bookcase, a detective is watching.",
    floor: {
      rooms: 14, threats: 12, guests: 5, koalas: ["204"],
      page: {
        en: [
          "Menu for the midnight supper",
          "Lay fourteen places. Leave the chair at the head of the table facing the water. Under no circumstances should the silver lid at that place be lifted.",
        ],
        ru: [
          "Меню полуночного ужина",
          "Накрыть на четырнадцать персон. Кресло во главе стола повернуть к морю. Ни при каких обстоятельствах не поднимать серебряную крышку над блюдом у этого кресла.",
        ],
      },
    },
    voice: {
      clip: "floor-2",
      ru: "Ужин ещё горячий. А пыль... в палец толщиной.",
      en: "Dinner’s still hot. There’s half an inch of dust.",
      starts: [160, 540, 820, 1900, 2060, 2760, 3000, 3440],
    },
  },
  {
    id: "floor-03",
    name: "The East Wing",
    ru: "Восточное крыло",
    time: 44.5,
    imageAlt: "A dark wooden telephone beside a candle and an alarm clock.",
    story: "A clock ticks beside the telephone. If the numbers on the doors look familiar, read the unsent postcard. South of the lobby, a lighthouse cuts through the dark in the cinema.",
    floor: {
      rooms: 16, threats: 14, guests: 6, koalas: ["308"],
      page: {
        en: [
          "A postcard, never sent",
          "My dearest, I have been walking toward your room since breakfast. The numbers count backward every time the lamps go out. If I find the stairs I will wait there for you.",
        ],
        ru: [
          "Неотправленная открытка",
          "Родная моя, я иду к твоему номеру с самого завтрака. Каждый раз, когда гаснет свет, номера на дверях идут в обратном порядке. Если найду лестницу, буду ждать тебя там.",
        ],
      },
    },
    voice: {
      clip: "floor-3",
      ru: "Я уже проходил мимо этого номера.",
      en: "I’ve already passed this room.",
      starts: [360, 540, 800, 1460, 1740, 2080],
    },
  },
  {
    id: "floor-04",
    name: "Winter Garden",
    ru: "Зимний сад",
    time: 48.25,
    imageAlt: "A glass roof shelters palms and sculptures in the Winter Garden.",
    story: "The palms have taken root all the way into the guest rooms. Look at the bed in 401. The south doors lead to a pool with a sloping floor, lockers and working showers.",
    floor: {
      rooms: 14, threats: 15, guests: 4, koalas: ["411"], mourner: "408",
      page: {
        en: [
          "The gardener’s almanac",
          "The salt should have killed the palms. Instead the roots pushed into the rooms below, curling beneath the pillows of sleeping guests. At twilight I heard them drink.",
        ],
        ru: [
          "Из дневника садовника",
          "Пальмы должны были погибнуть от соли. А они пустили корни в номера этажом ниже. Корни вьются под подушками спящих гостей. В сумерках я слышал, как они пьют.",
        ],
      },
    },
    voice: {
      clip: "floor-4",
      ru: "Эти корни... они шевелятся.",
      en: "Those roots… They’re moving.",
      starts: [180, 480, 1520, 1840],
    },
  },
  {
    id: "floor-05",
    name: "The Red Ballroom",
    ru: "Красный зал",
    time: 52.5,
    imageAlt: "A clockwork couple turns on a music box in the ballroom.",
    story: "Play the piano and listen for a whisper in the last waltz. The first Keeper patrols the ballroom and gallery. In the restaurant and kitchen, the diners have changed.",
    floor: {
      rooms: 20, threats: 17, guests: 7, koalas: ["505", "573"],
      page: {
        en: [
          "Dance card · final waltz",
          "When the conductor lifted his hands, antlers rose behind the red curtain. Everyone bowed. Everyone except the girl in the blue veil.",
        ],
        ru: [
          "Бальная книжка · последний вальс",
          "Когда дирижёр поднял руки, из-за красного занавеса показались оленьи рога. Все поклонились. Все, кроме девушки в голубой вуали.",
        ],
      },
    },
    voice: {
      clip: "floor-5",
      ru: "Музыка стихла. Он меня заметил.",
      en: "The music stopped. He’s seen me.",
      starts: [300, 740, 1900, 2060, 2320],
    },
  },
  {
    id: "floor-06",
    name: "The Infirmary",
    ru: "Лазарет",
    time: 57.5,
    imageAlt: "A pair of lungs glows inside a glass display at the infirmary.",
    story: "Water drips between the iron beds. One patient in the ward log wants to get away from the window. Beyond the double doors the pool drops to nearly four meters.",
    floor: {
      rooms: 14, threats: 18, guests: 5, koalas: ["604"], mourner: "610",
      page: {
        en: [
          "Ward log · no signature",
          "None of the patients carry a pulse. The one by the window asked to be moved. She says the sea is rising and she can feel the cold beneath her bed.",
        ],
        ru: [
          "Больничный журнал · без подписи",
          "Пульса нет ни у одного больного. Пациентка у окна попросила переложить её на другую койку. Говорит, море поднимается и из-под кровати уже веет холодом.",
        ],
      },
    },
    voice: {
      clip: "floor-6",
      ru: "Пахнет йодом... и морем.",
      en: "Smells like iodine… and the sea.",
      starts: [180, 640, 1880, 2000],
    },
  },
  {
    id: "floor-07",
    name: "The Portrait Gallery",
    ru: "Портретная галерея",
    time: 60.5,
    imageAlt: "A painted woman in a gold frame beside the gallery’s bookshelves.",
    story: "A whisper comes from the display when the lights fail. Count the portraits, find the invoice for the frames and visit the cinema. The film keeps running when you leave your seat.",
    floor: {
      rooms: 14, threats: 20, guests: 5, koalas: ["705"],
      page: {
        en: [
          "Invoice for fifteen portraits",
          "The last frame arrived empty. Our porter stood before it for a long time. I can still see him in the paint, turning slowly toward the door.",
        ],
        ru: [
          "Счёт за пятнадцать портретов",
          "Последнюю раму доставили пустой. Наш портье долго стоял перед ней. Я до сих пор вижу его на холсте. Он медленно поворачивается к двери.",
        ],
      },
    },
    voice: {
      clip: "floor-7",
      ru: "Только что он смотрел в другую сторону.",
      en: "He was looking the other way a second ago.",
      starts: [100, 480, 700, 880, 1300, 1380, 1840],
    },
  },
  {
    id: "floor-08",
    name: "The Laundry",
    ru: "Прачечная",
    time: 63.5,
    imageAlt: "A white hotel towel passes through a red mangle.",
    story: "Among the dripping sheets, one word has replaced every name. The restaurant is quiet again. Search the fridges, try the burners and step into the walk-in freezer.",
    floor: {
      rooms: 16, threats: 21, guests: 6, koalas: ["809"],
      page: {
        en: [
          "Pinned to a white sheet",
          "We stitched the names of the drowned into the hems so they could be sent home. In the morning each name had changed to the same word. Upstairs.",
        ],
        ru: [
          "Записка на белой простыне",
          "Мы вышили на простынях имена утонувших, чтобы их можно было отправить домой. Утром вместо каждого имени было одно и то же слово. Наверх.",
        ],
      },
    },
    voice: {
      clip: "floor-8",
      ru: "Всё мокрое. Даже потолок.",
      en: "Everything’s soaked. Even the ceiling.",
      starts: [160, 740, 1780, 2140],
    },
  },
  {
    id: "floor-09",
    name: "The Salt Archive",
    ru: "Соляной архив",
    time: 66.5,
    imageAlt: "A radio waits beside a candle on a table in the Salt Archive.",
    story: "Switch on the radio. Wait for a reply, then listen to the voice a second time. The foundation deed explains the keys. This is the only floor without a south wing.",
    floor: {
      rooms: 16, threats: 23, guests: 5, koalas: ["912"], mourner: "909",
      page: {
        en: [
          "Extract from the foundation deed",
          "The keeper shall admit the sea on the night the sun grows horns. One key for each floor, one soul for each key. No keeper shall leave before the dawn.",
        ],
        ru: [
          "Выписка из учредительной грамоты",
          "В ночь, когда у солнца вырастут рога, хранитель обязан впустить море. На каждый этаж по ключу. За каждый ключ по душе. Ни один хранитель не вправе покидать отель до рассвета.",
        ],
      },
    },
    voice: {
      clip: "floor-9",
      ru: "Не поднимайся. Ты уже здесь.",
      en: "Don’t come up. You’re already here.",
      starts: [220, 320, 1620, 1800, 2060],
    },
  },
  {
    id: "floor-10",
    name: "Chapel of the Tide",
    ru: "Часовня прилива",
    time: 78.5,
    imageAlt: "An old bell hangs in the vaulted chapel.",
    story: "Follow the sound of a submerged bell past the altar and the fire. The second Keeper has the run of the floor and its gallery. The south wing opens onto the swimming pool.",
    floor: {
      rooms: 20, threats: 24, guests: 7, koalas: ["1008", "1074"],
      page: {
        en: [
          "A hymn with no music",
          "There is a bell beneath the breakwater. It rings once for every vacant room. Tonight it rang fourteen times, then a hand reached out and stopped it.",
        ],
        ru: [
          "Гимн без нот",
          "Под волноломом висит колокол. За каждый пустой номер он бьёт один раз. Сегодня ночью он пробил четырнадцать раз. Потом из воды протянулась рука и остановила его.",
        ],
      },
    },
    voice: {
      clip: "floor-10",
      ru: "Колокол звучит... под водой.",
      en: "That bell is ringing… underwater.",
      starts: [120, 660, 1800, 2020],
    },
  },
  {
    id: "floor-11",
    name: "Servants’ Quarters",
    ru: "Комнаты прислуги",
    time: 82,
    imageAlt: "A wooden rocking chair stands in the empty staff corridor.",
    story: "A chair creaks beside a letter of resignation. Another dinner service is underway behind the south doors, with guests at the tables and two chefs working in the kitchen.",
    floor: {
      rooms: 18, threats: 26, guests: 7, koalas: ["1109"], mourner: "1113",
      page: {
        en: [
          "A letter of resignation",
          "You can keep the wages. You can keep the room. Please send my uniform back to my mother so that she has something of mine to bury.",
        ],
        ru: [
          "Прошение об увольнении",
          "Жалованье оставьте себе. Комнату тоже. Прошу только выслать мою форму матери, чтобы ей было что похоронить.",
        ],
      },
    },
    voice: {
      clip: "floor-11",
      ru: "Они так и не вернулись домой.",
      en: "They never made it home.",
      starts: [240, 720, 980, 1060, 1180, 1760],
    },
  },
  {
    id: "floor-12",
    name: "The Observatory",
    ru: "Обсерватория",
    time: 85,
    imageAlt: "Brass rings trace the planets around a glowing sun.",
    story: "Study the brass orrery and telescopes. The astronomer tracked the sky for seven hours and recorded one shadow that never moved. Down the hall the cinema is showing The Last Light.",
    floor: {
      rooms: 18, threats: 27, guests: 6, koalas: ["1208"],
      page: {
        en: [
          "Astronomer’s notebook",
          "The eclipse is stationary. I watched through the glass for seven hours. The stars moved, the tide turned. The shadow never left the water.",
        ],
        ru: [
          "Из тетради астронома",
          "Затмение застыло на месте. Семь часов я смотрел в телескоп. Звёзды сместились, прилив сменился отливом. Тень так и не оторвалась от воды.",
        ],
      },
    },
    voice: {
      clip: "floor-12",
      ru: "Луна не движется. Сколько я здесь?",
      en: "The moon hasn’t moved. How long have I been here?",
      starts: [440, 780, 920, 2100, 2560, 2680],
    },
  },
  {
    id: "floor-13",
    name: "The Drowned Suites",
    ru: "Затопленные номера",
    time: 88,
    imageAlt: "A wheelchair in a flooded room under teal lights.",
    story: "Reflections stretch across the water on the tiles. Find the message sealed in a bottle, then head south. You have thirty seconds of air below the surface of the pool.",
    floor: {
      rooms: 18, threats: 29, guests: 5, koalas: ["1305"], mourner: "1311",
      page: {
        en: [
          "Inside a sealed bottle",
          "They say the sea took the first hotel. They built another on top of it and told us never to look down the stairwell. I looked. The guests are climbing.",
        ],
        ru: [
          "Записка из запечатанной бутылки",
          "Говорят, первый отель поглотило море. Над ним построили новый и велели нам никогда не заглядывать в лестничный пролёт. Я заглянул. Постояльцы поднимаются.",
        ],
      },
    },
    voice: {
      clip: "floor-13",
      ru: "Вода поднимается по лестнице.",
      en: "Water’s coming up the stairs.",
      starts: [260, 580, 1200, 1340],
    },
  },
  {
    id: "floor-14",
    name: "The Glass Corridor",
    ru: "Зеркальный коридор",
    time: 92.5,
    imageAlt: "Pale blue glass surrounds a gilded mirror with a figure inside.",
    story: "Watch the glass as you pass. Your reflection has company. The warning is written on the back of a mirror. This is your last chance to catch the film in the south wing.",
    floor: {
      rooms: 18, threats: 30, guests: 4, koalas: ["1416"], mourner: "1404",
      page: {
        en: [
          "Written on the back of a mirror",
          "If your reflection is still following you, break the glass. If it is already waiting at the top of the stairs, run.",
        ],
        ru: [
          "Надпись на обороте зеркала",
          "Если отражение ещё идёт за вами, разбейте зеркало. Если оно уже ждёт вас наверху, у лестницы, бегите.",
        ],
      },
    },
    voice: {
      clip: "floor-14",
      ru: "Не смотри в зеркала.",
      en: "Don’t look in the mirrors.",
      starts: [240, 440, 940, 1000],
    },
  },
  {
    id: "floor-15",
    name: "The Crown Suite",
    ru: "Королевский номер",
    time: 102,
    imageAlt: "A chandelier lights the red carpet between gilded columns in the Crown Suite.",
    story: "The last Keeper guards a two-story hall. Creatures feed in the restaurant. Find the final page of the register and look for Крыша, the sign that leads to the roof.",
    floor: {
      rooms: 22, threats: 32, guests: 9, koalas: ["1508", "1574"], mourner: "1509",
      page: {
        en: [
          "Night register · 19 October",
          "One departure at dawn. The entry has been left unsigned. The keeper set down his pen when he heard the last guest coming up the stairs.",
        ],
        ru: [
          "Журнал ночной смены · 19 октября",
          "На рассвете выехал один постоялец. Подписи в журнале нет. Хранитель отложил перо, когда услышал, как по лестнице поднимается последний гость.",
        ],
      },
    },
    voice: {
      clip: "floor-15",
      ru: "Пятнадцатый. Дальше я пойду один.",
      en: "Fifteen. I’ll go the rest of the way alone.",
      starts: [100, 1440, 2120, 2240, 2580],
    },
  },
  {
    id: "roof",
    name: "The Rooftop",
    ru: "Крыша",
    time: 108,
    imageAlt: "A helicopter on the rain-slick pad in front of the red eclipse.",
    story: "The sea is below you and the eclipse is at eye level. Walk out to the edge of the roof, then board the helicopter. Two different takeoff films lead straight into playable flight.",
    voice: {
      clip: "roof",
      ru: "Наконец-то... свежий воздух.",
      en: "At last… Fresh air.",
      starts: [1020, 2660, 3180],
    },
  },
  {
    id: "pass",
    name: "The Narrows",
    ru: "Ущелье",
    time: 114,
    imageAlt: "The helicopter approaches a viaduct below the eclipse.",
    story: "Follow the river between the pines, bridges and ice. Watch the ridge warning. Switch between the cockpit instruments and a chase view as the first creatures dive out of the clouds.",
    voice: {
      clip: "air-siege",
      ru: "Да что за твари! Они летят за мной!",
      en: "What are those things? They’re following me!",
      starts: [100, 340, 640, 800, 1740, 1980, 2380, 2500],
    },
  },
  {
    id: "tarn",
    name: "Blackwater Tarn",
    ru: "Чёрное озеро",
    time: 119.5,
    imageAlt: "A winged creature with branching antlers dives through the clouds.",
    story: "Seven flocks cross the route to the tarn. The last brings the Harrow, a creature bigger than the helicopter. The storm closes the way out until it falls.",
    voice: {
      clip: "air-giant",
      ru: "Боже мой… Да эта тварь больше вертолёта.",
      en: "My God… that thing’s bigger than the helicopter.",
      starts: [240, 800, 1520, 1720, 1940, 2340, 2680],
    },
  },
  {
    id: "town",
    name: "Kalinobrod",
    ru: "Калиноброд",
    time: 124,
    imageAlt: "A helicopter crosses the river above the red roofs of Kalinobrod.",
    story: "Listen for a call over the radio at dawn. Match the lights to the voice guiding you in, hover above the marked roof and set down. There are two possible landing sites.",
    voice: {
      clip: "air-base",
      ru: "Базу вижу. Захожу на посадку.",
      en: "I see the base. Coming in to land.",
      starts: [160, 560, 1380, 1780, 1860],
    },
  },
];

// Russian lines printed into the film, in seconds on its final timeline.
// Portrait players repeat these at reading size beneath the controls.
export const filmDialogue = [
  { start: 0.5, end: 3.46, voice: { ru: "Если внизу позвонят... Не отвечай.", en: "If the bell rings downstairs… Don’t answer." } },
  { start: 18.46, end: 22.22, voice: { ru: "Заперто. Значит, только наверх.", en: "The exit’s locked. I’ll have to go up." } },
  { start: 27.63, end: 31.483, voice: { ru: "Тише! Я только что слышала шаги под кроватью.", en: "Quiet! I just heard footsteps under the bed." } },
  { start: 40.73, end: 44.17, voice: { ru: "Весь отель… Они за мной следили.", en: "The whole hotel… They’ve been watching me." } },
  { start: 52.538, end: 56.858, voice: { ru: "Ой! Потише, пожалуйста. Он опять начнёт играть.", en: "Oh! Keep your voice down, please. He’ll start playing again." } },
  { start: 66.55, end: 69.54, voice: hotelStops[8].voice },
  { start: 69.91, end: 72.23, voice: { ru: "Это... мой голос.", en: "That’s… my voice." } },
  { start: 72.32, end: 76.88, voice: { ru: "Одну душу за ключ. Я не знала, что так будет!", en: "One soul for a key. I didn’t know this would happen!" } },
  { start: 90.307, end: 92.307, voice: hotelStops[13].voice },
  { start: 92.714, end: 95.114, voice: { ru: "В зеркале он ещё дышит.", en: "He’s still breathing in the mirror." } },
  { start: 119.709, end: 123.549, voice: hotelStops[17].voice },
];
