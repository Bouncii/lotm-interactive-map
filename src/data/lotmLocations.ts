/**
 * ============================================================================
 *  LIEUX DE LA CARTE (géographie uniquement) — textes affichés en anglais
 * ============================================================================
 *
 *  Pour AJOUTER un lieu, copiez ce modèle à la fin du tableau LOTM_LOCATIONS :
 *
 *    {
 *      id: 'my-place',                      // unique, en kebab-case
 *      name: 'My Place',
 *      category: 'city',                    // capital | city | port | church | poi
 *      // cityId: 'tingen',                // optionnel : place le lieu sur le plan de cette ville
 *      coords: [724, 2624],                 // [y, x] en pixels sur l'image, origine en haut à gauche
 *      region: 'Loen Kingdom',
 *      description: '…',
 *    },
 *
 *  Coordonnées : la carte du monde fait 5000 × 2570 px (voir src/config/map.ts).
 *  Astuce : en mode développement, Alt+clic sur la carte copie les coordonnées [y, x]
 *  du point cliqué dans le presse-papiers.
 *
 *  Sources : les lieux des continents Nord et Sud et des mers voisines sont placés d'après
 *  la carte 2.1 (阙憾空梦) ; ceux qu'elle ne montre pas, d'après la carte détaillée de 阿憾空城.
 *  Capitales : celles des pays des continents Nord et Sud (étoile jaune sur les cartes) ;
 *  les cités des îles et des Terres Abandonnées sont rangées avec les villes.
 * ============================================================================
 */
import type { LotmLocation } from './types';

export const LOTM_LOCATIONS: LotmLocation[] = [
  // ───────────────────────── Capitales ─────────────────────────
  {
    id: 'backlund',
    name: 'Backlund',
    aliases: ['Capital of Loen'],
    category: 'capital',
    coords: [785, 2645],
    region: 'Loen Kingdom — capital',
    wiki: 'Backlund',
    description:
      'Capital of the Loen Kingdom and home to more than five million people. The River Tussock comes down from Tingen and passes through the city on its way to the Sonia Sea.\n\nFrom Tingen, the train takes about four hours; the first one leaves at seven in the morning. A first-class seat costs about 15 soli.',
  },
  {
    id: 'trier',
    name: 'Trier',
    aliases: ['Capital of Intis'],
    category: 'capital',
    coords: [734, 2276],
    region: 'Intis Republic — capital',
    wiki: 'Trier',
    description:
      'Capital of the Intis Republic, in the west of the Northern Continent. On the map, it stands where the Srenzo, the Ryan and a tributary from the Hornacis Mountains meet.',
  },
  {
    id: 'st-millom',
    name: 'St. Millom',
    aliases: ['Saint Millom', 'Feysac Empire', 'Feysac'],
    category: 'capital',
    coords: [434, 2399],
    region: 'Feysac Empire — capital',
    wiki: 'Feysac Empire',
    description:
      'Capital of the Feysac Empire, the northern power of the Northern Continent. On the map, the empire stretches from the Antal Mountains in the west to the Plains of Evernight in the north, and reaches the Midseashire to the south. The Amantha Mountains separate it from the Loen Kingdom.',
  },
  {
    id: 'feynapotter-city',
    name: 'Feynapotter City',
    aliases: ['Feynapotter Kingdom'],
    category: 'capital',
    coords: [908, 2407],
    region: 'Feynapotter Kingdom — capital',
    wiki: 'Feynapotter Kingdom',
    description:
      'Capital of the Feynapotter Kingdom, in the south of the Northern Continent. On the map, the Central Highlands rise to the north of the kingdom and Desi Bay opens to the east.',
  },
  {
    id: 'azshara',
    name: 'Azshara',
    aliases: ['Aisara'],
    category: 'capital',
    coords: [745, 2465],
    region: 'Lenburg — capital',
    wiki: 'Lenburg',
    description:
      'Capital of Lenburg, a small country between the Central Highlands and the Loen Kingdom. It is marked with a star on the detailed map.',
  },

  // ───────────────────────── Loen Kingdom ─────────────────────────
  {
    id: 'tingen',
    name: 'Tingen',
    aliases: ['Tingen City'],
    category: 'city',
    coords: [724, 2624],
    region: 'Loen Kingdom — Awwa County',
    wiki: 'Tingen City',
    description:
      'Known as the City of Universities: besides Tingen University and Khoy University, it has technical schools, law colleges and business colleges, more than any city in Loen except Backlund. Counting the suburbs, several hundred thousand people live there.\n\nTingen lies in Awwa County, in the north of the Loen Kingdom, where the Khoy meets the River Tussock. The climate is cool: it rarely gets above 30°C, and mornings are even cooler.\n\nA train links it to Backlund in about four hours.',
  },
  {
    id: 'constant-city',
    name: 'Constant City',
    aliases: ['Constant'],
    category: 'city',
    coords: [685, 2503],
    region: 'Loen Kingdom — Midseashire County',
    wiki: 'Constant City',
    description:
      'A city of Midseashire County, in the north-west of the Loen Kingdom, on the shore of the Midseashire. A road links it to Tingen, to the east.',
  },
  {
    id: 'stoen-city',
    name: 'Stoen City',
    aliases: ['Stoen'],
    category: 'city',
    coords: [700, 2668],
    region: 'Loen Kingdom — East Chester County',
    wiki: 'Loen Kingdom',
    description:
      'A city of East Chester County, north-east of Tingen, on the way to the coast and Enmat Harbor.',
  },
  {
    id: 'enmat-harbor',
    name: 'Enmat Harbor',
    aliases: ['Enmat'],
    category: 'port',
    coords: [724, 2699],
    region: 'Loen Kingdom — east coast, east of Tingen',
    wiki: 'Loen Kingdom',
    description:
      'A port on the east coast of the Loen Kingdom, the closest harbour to Tingen. On the map, a sea route links it to Pritz Harbor, further south.',
  },
  {
    id: 'pritz-harbor',
    name: 'Pritz Harbor',
    aliases: ['Pritz'],
    category: 'port',
    coords: [814, 2670],
    region: 'Loen Kingdom — east coast',
    wiki: 'Loen Kingdom',
    description:
      'A port of the Loen Kingdom south-east of Backlund, near the mouth of the River Tussock, which flows from the capital into the Sonia Sea.',
  },
  {
    id: 'rolls-harbor',
    name: 'Rolls Harbor',
    aliases: ['Rolls'],
    category: 'port',
    coords: [557, 2703],
    region: 'Loen Kingdom — north-east coast',
    wiki: 'Loen Kingdom',
    description:
      'A port on the north-east coast of the Loen Kingdom, beyond the Amantha Mountains, facing Sonia Island.',
  },
  {
    id: 'belden',
    name: 'Belden',
    category: 'city',
    coords: [737, 2538],
    region: 'Loen Kingdom — Sivellaus County',
    wiki: 'Loen Kingdom',
    description:
      'A city in the west of the Loen Kingdom, between Constant City and the Lenburg border, according to the detailed map. The Hornacis Mountains rise to the west.',
  },
  {
    id: 'conant-city',
    name: 'Conant City',
    aliases: ['Conant'],
    category: 'city',
    coords: [901, 2587],
    region: 'Loen Kingdom — Desi County',
    wiki: 'Loen Kingdom',
    description:
      'A city of Desi County, at the head of Desi Bay, in the south of the Loen Kingdom.',
  },
  {
    id: 'damir-harbor',
    name: 'Damir Harbor',
    aliases: ['Damir Island'],
    category: 'port',
    coords: [891, 2707],
    region: 'Sonia Sea — Damir Island',
    wiki: 'Sonia Sea',
    description:
      'The port of Damir Island, in the Sonia Sea, south-east of Backlund, next to Bansy Island.',
  },
  {
    id: 'bansy-harbor',
    name: 'Bansy Harbor',
    aliases: ['Bansy Island'],
    category: 'port',
    coords: [910, 2748],
    region: 'Sonia Sea — Bansy Island',
    wiki: 'Bansy Harbor',
    description:
      'The port of Bansy Island, a small island of the Sonia Sea south-east of Backlund, next to Damir Island.',
  },
  {
    id: 'tiana-port',
    name: 'Tiana Port',
    aliases: ['Tiana Island'],
    category: 'port',
    coords: [981, 2800],
    region: 'Sonia Sea — Tiana Island',
    wiki: 'Sonia Sea',
    description:
      'The port of Tiana Island, in the Sonia Sea, west of the Rorsted Archipelago.',
  },
  {
    id: 'eskelson-harbor',
    name: 'Eskelson Harbor',
    aliases: ['Eskelson Island'],
    category: 'port',
    coords: [1008, 2532],
    region: 'Desi Bay — Eskelson Island',
    wiki: 'Loen Kingdom',
    description:
      'The port of an island at the mouth of Desi Bay, south of Conant City.',
  },
  {
    id: 'halman-harbor',
    name: 'Halman Harbor',
    aliases: ['Halman Island'],
    category: 'port',
    coords: [1132, 2516],
    region: 'Berserk Sea — Halman Island',
    wiki: 'Berserk Sea',
    description:
      'The port of a small island south of Desi Bay, in the Berserk Sea.',
  },

  // ───────────────────────── Rest of the North Continent ─────────────────────────
  {
    id: 'indaw-harbor',
    name: 'Indaw Harbor',
    aliases: ['Indaw'],
    category: 'port',
    coords: [507, 2472],
    region: 'Feysac Empire — Midseashire gulf',
    wiki: 'Midseashire',
    description:
      'A port of the Feysac Empire at the head of the Midseashire, south-east of St. Millom.',
  },
  {
    id: 'bayman',
    name: 'Bayman',
    category: 'city',
    coords: [662, 2249],
    region: 'Intis Republic',
    wiki: 'Intis Republic',
    description:
      'A city in the north of the Intis Republic, near the sources of the Srenzo, north-west of Trier.',
  },
  {
    id: 'tilisi',
    name: 'Tilisi',
    category: 'city',
    coords: [640, 2372],
    region: 'Intis Republic — Midseashire gulf',
    wiki: 'Midseashire',
    description:
      'A city of the Intis Republic on the southern shore of the Midseashire, at the foot of the Hornacis Mountains, according to the detailed map.',
  },
  {
    id: 'seville-city',
    name: 'Seville City',
    aliases: ['Seville'],
    category: 'city',
    coords: [966, 2493],
    region: 'Feynapotter Kingdom — Desi Bay',
    wiki: 'Feynapotter Kingdom',
    description:
      'A city on the east coast of the Feynapotter Kingdom, on Desi Bay.',
  },
  {
    id: 'poto-harbor',
    name: 'Poto Harbor',
    aliases: ['Poto'],
    category: 'port',
    coords: [1119, 2420],
    region: 'Berserk Sea',
    wiki: 'Berserk Sea',
    description:
      'The port of a small island of the Berserk Sea, south of the Feynapotter Kingdom.',
  },

  // ───────────────────────── Sonia Sea ─────────────────────────
  {
    id: 'galagos',
    name: 'Galagos',
    category: 'city',
    coords: [1003, 2909],
    region: 'Rorsted Archipelago',
    wiki: 'Rorsted Archipelago',
    description:
      'A town of the Rorsted Archipelago, in the middle of the Sonia Sea, west of Bayam.',
  },
  {
    id: 'symeem-harbor',
    name: 'Symeem Harbor',
    aliases: ['Symeem Island'],
    category: 'port',
    coords: [986, 3004],
    region: 'Rorsted Archipelago — Symeem Island',
    wiki: 'Rorsted Archipelago',
    description:
      'The port of Symeem Island, in the Rorsted Archipelago, east of Bayam.',
  },
  {
    id: 'dilynius-harbor',
    name: 'Dilynius Harbor',
    aliases: ['Dilynius Island'],
    category: 'port',
    coords: [1068, 2888],
    region: 'Rorsted Archipelago — Dilynius Island',
    wiki: 'Rorsted Archipelago',
    description:
      'The port of Dilynius Island, in the south of the Rorsted Archipelago.',
  },
  {
    id: 'oravi-port',
    name: 'Oravi Port',
    aliases: ['Oravi Island'],
    category: 'port',
    coords: [945, 3100],
    region: 'Sonia Sea — Oravi Island',
    wiki: 'Oravi Island',
    description:
      'The port of Oravi Island, in the Sonia Sea, east of the Rorsted Archipelago.',
  },
  {
    id: 'toscarter-harbor',
    name: 'Toscarter Harbor',
    aliases: ['Toscarter Island'],
    category: 'port',
    coords: [940, 3269],
    region: 'Sonia Sea — Toscarter Island',
    wiki: 'Sonia Sea',
    description:
      'The port of Toscarter Island, in the east of the Sonia Sea, on the edge of the Sea of Ruins.',
  },
  {
    id: 'waypoint-harbor',
    name: 'Waypoint Harbor',
    aliases: ['Waypoint Island'],
    category: 'port',
    coords: [1152, 2718],
    region: 'Berserk Sea — Waypoint Island',
    wiki: 'Berserk Sea',
    description:
      'The port of Waypoint Island, in the middle of the Berserk Sea, between the Northern and Southern Continents.',
  },

  // ───────────────────────── South Continent ─────────────────────────
  {
    id: 'behrens-harbor',
    name: 'Behrens Harbor',
    aliases: ['Behrens'],
    category: 'port',
    coords: [1315, 2698],
    region: 'West Balam — Northern State',
    wiki: 'West Balam',
    description:
      'A port on the north coast of the Southern Continent, in West Balam, west of Caesar Bay.\n\nThe Southern Continent’s colonised regions, once part of the Balam Empire, are praised for their abundant sunshine, fresh air, clean surroundings, fresh seafood and unique cultures.',
  },
  {
    id: 'cookawa-city',
    name: 'Cookawa City',
    aliases: ['Cookawa'],
    category: 'city',
    coords: [1383, 2652],
    region: 'West Balam — Northern State',
    wiki: 'West Balam',
    description:
      'A city of West Balam, south of Behrens Harbor, north of the Star Highlands.\n\nThe Southern Continent’s colonised regions, once part of the Balam Empire, are praised for their abundant sunshine, fresh air, clean surroundings, fresh seafood and unique cultures.',
  },
  {
    id: 'caesar-harbor',
    name: 'Caesar Harbor',
    aliases: ['Caesar'],
    category: 'port',
    coords: [1389, 2741],
    region: 'Balam — Caesar Bay',
    wiki: 'West Balam',
    description:
      'A port at the head of Caesar Bay, where the river of the Paz Valley reaches the sea.\n\nThe Southern Continent’s colonised regions, once part of the Balam Empire, are praised for their abundant sunshine, fresh air, clean surroundings, fresh seafood and unique cultures.',
  },
  {
    id: 'kolain-city',
    name: 'Kolain City',
    aliases: ['Kolain'],
    category: 'city',
    coords: [1315, 2876],
    region: 'East Balam',
    wiki: 'East Balam',
    description:
      'A city on the northern tip of East Balam, east of Caesar Bay.\n\nThe Southern Continent’s colonised regions, once part of the Balam Empire, are praised for their abundant sunshine, fresh air, clean surroundings, fresh seafood and unique cultures.',
  },
  {
    id: 'ttniks-city',
    name: 'Ttniks City',
    aliases: ['Ttniks'],
    category: 'city',
    coords: [1357, 2854],
    region: 'East Balam',
    wiki: 'East Balam',
    description:
      'A city of East Balam, south of Kolain City.\n\nThe Southern Continent’s colonised regions, once part of the Balam Empire, are praised for their abundant sunshine, fresh air, clean surroundings, fresh seafood and unique cultures.',
  },
  {
    id: 'konotop',
    name: 'Konotop',
    category: 'city',
    coords: [1360, 3042],
    region: 'East Balam — north-east coast',
    wiki: 'East Balam',
    description:
      'A city on the north-east coast of the Southern Continent, in East Balam.\n\nThe Southern Continent’s colonised regions, once part of the Balam Empire, are praised for their abundant sunshine, fresh air, clean surroundings, fresh seafood and unique cultures.',
  },
  {
    id: 'alethe',
    name: 'Alethe',
    category: 'city',
    coords: [1421, 3048],
    region: 'East Balam — east coast',
    wiki: 'East Balam',
    description:
      'A city on the east coast of East Balam, south of Konotop.\n\nThe Southern Continent’s colonised regions, once part of the Balam Empire, are praised for their abundant sunshine, fresh air, clean surroundings, fresh seafood and unique cultures.',
  },
  {
    id: 'faoltec-city',
    name: 'Faoltec City',
    aliases: ['Faoltec'],
    category: 'city',
    coords: [1556, 2966],
    region: 'East Balam — North Olite County',
    wiki: 'East Balam',
    description:
      'A city of East Balam, south of the Primitive Forests, according to the detailed map.\n\nThe Southern Continent’s colonised regions, once part of the Balam Empire, are praised for their abundant sunshine, fresh air, clean surroundings, fresh seafood and unique cultures.',
  },

  // ─────────────── Cités des îles et des Terres Abandonnées des Dieux ───────────────
  {
    id: 'bayam',
    name: 'Bayam',
    category: 'city',
    coords: [1006, 2944],
    region: 'Rorsted Archipelago',
    wiki: 'Bayam',
    description:
      'The main city of the Rorsted Archipelago, a group of islands in the middle of the Sonia Sea, south-east of the Loen Kingdom.',
  },
  {
    id: 'nas',
    name: 'Nas',
    category: 'city',
    coords: [819, 3306],
    region: 'Gargas Archipelago',
    wiki: 'Gargas Archipelago',
    description:
      'The main city of the Gargas Archipelago, in the east of the Sonia Sea.',
  },
  {
    id: 'nois-city',
    name: 'Nois City',
    aliases: ['Nois'],
    category: 'city',
    coords: [561, 3844],
    region: 'Forsaken Land of the Gods — Nation of Gold',
    wiki: 'Nois City',
    description:
      'A city in the west of the Forsaken Land of the Gods, according to the detailed map.',
  },
  {
    id: 'city-of-silver',
    name: 'City of Silver',
    aliases: ['Silver City'],
    category: 'city',
    coords: [740, 3915],
    region: 'Forsaken Land of the Gods — Kingdom of Silver',
    wiki: 'City of Silver',
    description:
      'A city-state of the Forsaken Land of the Gods, the last light of human civilisation in a land of darkness. Its surviving experts, with their combined strength and two magical items, drove back the things of the dark, cleared the monsters within a day’s journey of the city, and have held out for 2,582 years.\n\nAs its population and its number of Beyonders grew again, its six-member council began sending elite troops into the darkness to look for other survivors and resources.',
  },
  {
    id: 'moon-city',
    name: 'Moon City',
    category: 'city',
    coords: [679, 4812],
    region: 'Forsaken Land of the Gods — far east',
    wiki: 'Moon City',
    description:
      'A city at the eastern end of the Forsaken Land of the Gods, according to the detailed map.',
  },

  // ───────────────────────── Islands ─────────────────────────
  {
    id: 'sonia-island',
    name: 'Sonia Island',
    category: 'port',
    coords: [499, 2869],
    region: 'Sonia Sea',
    wiki: 'Sonia Island',
    description:
      'A large mountainous island north-east of the Loen Kingdom, which gave its name to the Sonia Sea.',
  },
  {
    id: 'dinos-island',
    name: 'Dinos Island',
    category: 'port',
    coords: [848, 3089],
    region: 'Sonia Sea',
    wiki: 'Sonia Sea',
    description:
      'An island of the Sonia Sea, between Pasu Island and the Gargas Archipelago.',
  },
  {
    id: 'longtail-island',
    name: 'Longtail Island',
    category: 'port',
    coords: [1033, 2904],
    region: 'Rorsted Archipelago',
    wiki: 'Rorsted Archipelago',
    description:
      'A small island of the Rorsted Archipelago, south-west of Bayam.',
  },
  {
    id: 'theros-island',
    name: 'Theros Island',
    category: 'port',
    coords: [1087, 2262],
    region: 'Berserk Sea, south-west of Feynapotter',
    wiki: 'Berserk Sea',
    description:
      'An isolated island in the west of the Berserk Sea, south of the Feynapotter coast.',
  },
  {
    id: 'primitive-island',
    name: 'Primitive Island',
    category: 'port',
    coords: [869, 1394],
    region: 'Fog Sea',
    wiki: 'Primitive Island in Fog Sea',
    description:
      'An isolated island in the middle of the Fog Sea, west of the Northern Continent, flanked by two islets.',
  },
  {
    id: 'la-cha-island',
    name: 'La Cha Island',
    aliases: ['Emerald Island'],
    category: 'port',
    coords: [1301, 1870],
    region: 'Fog Sea, south of the Aurak Archipelago',
    wiki: 'Emerald City',
    description:
      'A small island in the south of the Fog Sea, west of the Berserk Sea. The detailed map also labels it Emerald Island.',
  },

  // ───────────────────────── QG des Églises ─────────────────────────
  {
    id: 'great-twilight-hall',
    name: 'Great Twilight Hall',
    aliases: ['Church of the God of Combat'],
    category: 'church',
    coords: [438, 2375],
    region: 'Feysac Empire — St. Millom',
    wiki: 'Church of the God of Combat',
    description:
      'Headquarters of the Church of the God of Combat, near St. Millom, the capital of the Feysac Empire.\n\nThe Church of the God of Combat and the Church of the Evernight Goddess have been at odds since their foundation.',
  },
  {
    id: 'cathedral-of-serenity',
    name: 'Cathedral of Serenity',
    aliases: ['Holy Cathedral', 'Church of the Evernight Goddess'],
    category: 'church',
    coords: [610, 2614],
    region: 'Loen Kingdom — Winter County',
    wiki: 'Church of the Evernight Goddess',
    description:
      'Headquarters of the Church of the Evernight Goddess, in the Amantha Mountains, Winter County, in the north of the Loen Kingdom.\n\nThe church holds its Mass at the full moon: believers come to remember their dead and mourn their loved ones, trusting that this helps them sleep in the Goddess’s kingdom. It is one of the three churches of the Loen Kingdom, with those of the Lord of Storms and of Steam and Machinery, which keep watch over the kingdom’s important figures.',
  },
  {
    id: 'holy-temple-of-knowledge',
    name: 'Holy Temple of Knowledge',
    aliases: ['Church of the God of Knowledge and Wisdom'],
    category: 'church',
    coords: [760, 2481],
    region: 'Lenburg — Azshara',
    wiki: 'Church of the God of Knowledge and Wisdom',
    description:
      'Headquarters of the Church of the God of Knowledge and Wisdom, in Azshara, the capital of Lenburg.\n\nThe church’s emblem is a vertical, all-seeing eye on an open book. It considers the Church of the Lord of Storms and the Church of the Eternal Blazing Sun its enemies, and they return the feeling.',
  },
  {
    id: 'chasm-of-storm',
    name: 'Chasm of Storms Cathedral',
    aliases: ['Chasm of Storms', 'Pasu Island', 'Church of the Lord of Storms', 'Holy Altar'],
    category: 'church',
    coords: [786, 2852],
    region: 'Sonia Sea — Pasu Island',
    wiki: 'Pasu Island',
    description:
      'Headquarters of the Church of the Lord of Storms, on Pasu Island, a Loen island of the Sonia Sea east of Backlund. After the Loen Kingdom was founded, the church moved its holy altar here from Backlund.\n\nBelievers of the Lord of Storms hold that girls should not go to school but be taught at home.',
  },

  {
    id: 'patriarchal-cathedral',
    name: 'Patriarchal Cathedral',
    aliases: ['Church of the God of Steam and Machinery'],
    category: 'church',
    coords: [721, 2261],
    region: 'Intis Republic — Trier',
    wiki: 'Church of the God of Steam and Machinery',
    description:
      'Headquarters of the Church of the God of Steam and Machinery, in Trier, the capital of the Intis Republic. In the Loen Kingdom, it is one of the three churches, with those of the Evernight Goddess and the Lord of Storms.',
  },
  {
    id: 'saint-vieve-cathedral',
    name: 'Saint Viève Cathedral',
    aliases: ['Saint Vieve Cathedral', 'Church of the Eternal Blazing Sun'],
    category: 'church',
    coords: [721, 2292],
    region: 'Intis Republic — Trier',
    wiki: 'Church of the Eternal Blazing Sun',
    description:
      'Headquarters of the Church of the Eternal Blazing Sun, in Trier, the capital of the Intis Republic.\n\nThe church considers the Church of the Lord of Storms and the Church of the God of Knowledge and Wisdom its enemies, and they return the feeling.',
  },
  {
    id: 'fools-cathedral',
    name: "The Fool's Cathedral",
    aliases: ['Church of the Fool'],
    category: 'church',
    coords: [1013, 2978],
    region: 'Rorsted Archipelago',
    wiki: 'Church of the Fool',
    description:
      'Main cathedral of the Church of the Fool, in the Rorsted Archipelago.',
  },

  // ───────────────────────── Points d'intérêt ─────────────────────────
  {
    id: 'giant-kings-court',
    name: "Giant King's Court",
    category: 'poi',
    coords: [745, 3833],
    region: 'Forsaken Land of the Gods — west',
    wiki: "Giant King's Court",
    description:
      'A site in the mountains of the western Forsaken Land of the Gods, west of the City of Silver, between Dawn Town and Afternoon Town on the detailed map.',
  },
  {
    id: 'chernobyl',
    name: 'Chernobyl',
    category: 'poi',
    coords: [591, 4214],
    region: 'Forsaken Land of the Gods',
    wiki: 'Chernobyl',
    description:
      'A site in the heart of the Forsaken Land of the Gods, shown as a blurred circle on the detailed map.',
  },
];
