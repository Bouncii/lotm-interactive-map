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
    description:
      'Capital of the Loen Kingdom, on the River Tussock downstream from Tingen, not far from the east coast. A smoke-shrouded industrial metropolis divided into many boroughs.',
  },
  {
    id: 'trier',
    name: 'Trier',
    aliases: ['Capital of Intis'],
    category: 'capital',
    coords: [734, 2276],
    region: 'Intis Republic — capital',
    description:
      'Capital of the Intis Republic, at the confluence of the Srenzo, the Ryan and a tributary flowing down from the Hornacis Mountains.',
  },
  {
    id: 'st-millom',
    name: 'St. Millom',
    aliases: ['Saint Millom', 'Feysac Empire', 'Feysac'],
    category: 'capital',
    coords: [434, 2399],
    region: 'Feysac Empire — capital',
    description:
      'Capital of the Feysac Empire, in the north of the North Continent. The empire, with its harsh climate, stretches from the Antal Mountains in the west to the Plains of Evernight in the north, and borders the Midseashire gulf to the south.',
  },
  {
    id: 'feynapotter-city',
    name: 'Feynapotter City',
    aliases: ['Feynapotter Kingdom'],
    category: 'capital',
    coords: [908, 2407],
    region: 'Feynapotter Kingdom — capital',
    description:
      'Capital of the Feynapotter Kingdom, in the south of the North Continent. The Central Highlands rise to the north of the kingdom; Desi Bay opens to the east.',
  },
  {
    id: 'azshara',
    name: 'Azshara',
    aliases: ['Aisara'],
    category: 'capital',
    coords: [745, 2465],
    region: 'Lenburg — capital',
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
    description:
      'A city in the north of the Loen Kingdom, with a cool climate, in Awwa County. It stands at the confluence of the Khoy and the Tussock, which flows down to Backlund. It is the kingdom’s second university city after the capital.',
  },
  {
    id: 'constant-city',
    name: 'Constant City',
    aliases: ['Constant'],
    category: 'city',
    coords: [685, 2503],
    region: 'Loen Kingdom — Midseashire County',
    description: 'A city in Midseashire County, west of Tingen, linked to it by road.',
  },
  {
    id: 'stoen-city',
    name: 'Stoen City',
    aliases: ['Stoen'],
    category: 'city',
    coords: [700, 2668],
    region: 'Loen Kingdom — East Chester County',
    description: 'A city in East Chester County, north-east of Tingen, on the road to Enmat.',
  },
  {
    id: 'enmat-harbor',
    name: 'Enmat Harbor',
    aliases: ['Enmat'],
    category: 'port',
    coords: [724, 2699],
    region: 'Loen Kingdom — east coast, east of Tingen',
    description: 'A merchant port east of Tingen. A sea route links it to Pritz, from where Backlund can be reached.',
  },
  {
    id: 'pritz-harbor',
    name: 'Pritz Harbor',
    aliases: ['Pritz', 'Oak Island'],
    category: 'port',
    coords: [814, 2670],
    region: 'Loen Kingdom — east coast',
    description:
      'A major Loen port south-east of the capital, near the mouth of the Tussock, opening onto the Sonia Sea. Oak Island lies offshore.',
  },
  {
    id: 'rolls-harbor',
    name: 'Rolls Harbor',
    aliases: ['Rolls'],
    category: 'port',
    coords: [557, 2703],
    region: 'Loen Kingdom — north-east coast',
    description: 'A port on the north-east coast, beyond the Amantha Mountains, facing Sonia Island.',
  },
  {
    id: 'belden',
    name: 'Belden',
    category: 'city',
    coords: [737, 2538],
    region: 'Loen Kingdom — Sivellaus County',
    description: 'A city in the west of the kingdom, between Constant City and the Lenburg border (detailed map).',
  },
  {
    id: 'conant-city',
    name: 'Conant City',
    aliases: ['Conant'],
    category: 'city',
    coords: [901, 2587],
    region: 'Loen Kingdom — Desi County',
    description: 'A city in Desi County, at the head of Desi Bay, in the south of the kingdom.',
  },
  {
    id: 'damir-harbor',
    name: 'Damir Harbor',
    aliases: ['Damir Island'],
    category: 'port',
    coords: [891, 2707],
    region: 'Sonia Sea — Damir Island',
    description: 'The port of Damir Island, south-east of Backlund, next to Bansy Island.',
  },
  {
    id: 'bansy-harbor',
    name: 'Bansy Harbor',
    aliases: ['Bansy Island'],
    category: 'port',
    coords: [910, 2748],
    region: 'Sonia Sea — Bansy Island',
    description:
      'A small harbor town on an island in the Sonia Sea, south-east of Backlund, next to Damir Island. It is home to the Weather Museum.',
  },
  {
    id: 'tiana-port',
    name: 'Tiana Port',
    aliases: ['Tiana Island'],
    category: 'port',
    coords: [981, 2800],
    region: 'Sonia Sea — Tiana Island',
    description: 'The port of Tiana Island, west of the Rorsted Archipelago.',
  },
  {
    id: 'eskelson-harbor',
    name: 'Eskelson Harbor',
    aliases: ['Eskelson Island'],
    category: 'port',
    coords: [1008, 2532],
    region: 'Desi Bay — Eskelson Island',
    description: 'The port of an island at the mouth of Desi Bay, south of Conant City.',
  },
  {
    id: 'halman-harbor',
    name: 'Halman Harbor',
    aliases: ['Halman Island'],
    category: 'port',
    coords: [1132, 2516],
    region: 'Berserk Sea — Halman Island',
    description: 'The port of a small island in the Berserk Sea, south of Desi Bay.',
  },

  // ───────────────────────── Rest of the North Continent ─────────────────────────
  {
    id: 'indaw-harbor',
    name: 'Indaw Harbor',
    aliases: ['Indaw'],
    category: 'port',
    coords: [507, 2472],
    region: 'Feysac Empire — Midseashire gulf',
    description: 'A Feysac port at the head of the Midseashire gulf, south-east of St. Millom.',
  },
  {
    id: 'bayman',
    name: 'Bayman',
    category: 'city',
    coords: [662, 2249],
    region: 'Intis Republic',
    description: 'A city in northern Intis, near the sources of the Srenzo, north-west of Trier.',
  },
  {
    id: 'tilisi',
    name: 'Tilisi',
    category: 'city',
    coords: [640, 2372],
    region: 'Intis Republic — Midseashire gulf',
    description: 'A city on the southern shore of the Midseashire gulf, at the foot of the Hornacis Mountains (detailed map).',
  },
  {
    id: 'seville-city',
    name: 'Seville City',
    aliases: ['Seville'],
    category: 'city',
    coords: [966, 2493],
    region: 'Feynapotter Kingdom — Desi Bay',
    description: 'A city on the east coast of Feynapotter, on Desi Bay.',
  },
  {
    id: 'poto-harbor',
    name: 'Poto Harbor',
    aliases: ['Poto'],
    category: 'port',
    coords: [1119, 2420],
    region: 'Berserk Sea',
    description: 'The port of a small island in the Berserk Sea, south of Feynapotter.',
  },

  // ───────────────────────── Sonia Sea ─────────────────────────
  {
    id: 'galagos',
    name: 'Galagos',
    category: 'city',
    coords: [1003, 2909],
    region: 'Rorsted Archipelago',
    description: 'A town of the Rorsted Archipelago, west of Bayam.',
  },
  {
    id: 'symeem-harbor',
    name: 'Symeem Harbor',
    aliases: ['Symeem Island'],
    category: 'port',
    coords: [986, 3004],
    region: 'Rorsted Archipelago — Symeem Island',
    description: 'The port of Symeem Island, east of Bayam.',
  },
  {
    id: 'dilynius-harbor',
    name: 'Dilynius Harbor',
    aliases: ['Dilynius Island'],
    category: 'port',
    coords: [1068, 2888],
    region: 'Rorsted Archipelago — Dilynius Island',
    description: 'The port of Dilynius Island, in the south of the Rorsted Archipelago.',
  },
  {
    id: 'oravi-port',
    name: 'Oravi Port',
    aliases: ['Oravi Island'],
    category: 'port',
    coords: [945, 3100],
    region: 'Sonia Sea — Oravi Island',
    description: 'The port of Oravi Island, east of the Rorsted Archipelago.',
  },
  {
    id: 'toscarter-harbor',
    name: 'Toscarter Harbor',
    aliases: ['Toscarter Island'],
    category: 'port',
    coords: [940, 3269],
    region: 'Sonia Sea — Toscarter Island',
    description: 'The port of Toscarter Island, in the east of the Sonia Sea, on the edge of the Sea of Ruins.',
  },
  {
    id: 'waypoint-harbor',
    name: 'Waypoint Harbor',
    aliases: ['Waypoint Island'],
    category: 'port',
    coords: [1152, 2718],
    region: 'Berserk Sea — Waypoint Island',
    description: 'The port of Waypoint Island, a stopover in the middle of the Berserk Sea on the route to the South Continent.',
  },

  // ───────────────────────── South Continent ─────────────────────────
  {
    id: 'behrens-harbor',
    name: 'Behrens Harbor',
    aliases: ['Behrens'],
    category: 'port',
    coords: [1315, 2698],
    region: 'West Balam — Northern State',
    description: 'A port on the north coast of the South Continent, west of Caesar Bay.',
  },
  {
    id: 'cookawa-city',
    name: 'Cookawa City',
    aliases: ['Cookawa'],
    category: 'city',
    coords: [1383, 2652],
    region: 'West Balam — Northern State',
    description: 'A city of the Northern State, south of Behrens, north of the Star Highlands.',
  },
  {
    id: 'caesar-harbor',
    name: 'Caesar Harbor',
    aliases: ['Caesar'],
    category: 'port',
    coords: [1389, 2741],
    region: 'Balam — Caesar Bay',
    description: 'A port at the head of Caesar Bay, where the river of the Paz Valley flows out.',
  },
  {
    id: 'kolain-city',
    name: 'Kolain City',
    aliases: ['Kolain'],
    category: 'city',
    coords: [1315, 2876],
    region: 'East Balam',
    description: 'A city on the northern tip of East Balam, east of Caesar Bay.',
  },
  {
    id: 'ttniks-city',
    name: 'Ttniks City',
    aliases: ['Ttniks'],
    category: 'city',
    coords: [1357, 2854],
    region: 'East Balam',
    description: 'A city of East Balam, south of Kolain City.',
  },
  {
    id: 'konotop',
    name: 'Konotop',
    category: 'city',
    coords: [1360, 3042],
    region: 'East Balam — north-east coast',
    description: 'A city on the north-east coast of the South Continent.',
  },
  {
    id: 'alethe',
    name: 'Alethe',
    category: 'city',
    coords: [1421, 3048],
    region: 'East Balam — east coast',
    description: 'A city on the east coast of East Balam, south of Konotop.',
  },
  {
    id: 'faoltec-city',
    name: 'Faoltec City',
    aliases: ['Faoltec'],
    category: 'city',
    coords: [1556, 2966],
    region: 'East Balam — North Olite County',
    description: 'A city of East Balam, south of the Primitive Forests (detailed map).',
  },

  // ─────────────── Cités des îles et des Terres Abandonnées des Dieux ───────────────
  {
    id: 'bayam',
    name: 'Bayam',
    aliases: ['City of Generosity', 'Blue Mountain Island'],
    category: 'city',
    coords: [1006, 2944],
    region: 'Rorsted Archipelago — Blue Mountain Island',
    description: 'The main city of the Rorsted Archipelago, nicknamed the City of Generosity, on Blue Mountain Island.',
  },
  {
    id: 'nas',
    name: 'Nas',
    aliases: ['City of White'],
    category: 'city',
    coords: [819, 3306],
    region: 'Gargas Archipelago',
    description: 'The main city of the Gargas Archipelago, in the east of the Sonia Sea, nicknamed the City of White.',
  },
  {
    id: 'nois-city',
    name: 'Nois City',
    aliases: ['Nois'],
    category: 'city',
    coords: [561, 3844],
    region: 'Forsaken Land of the Gods — Nation of Gold',
    description: 'A city of the Nation of Gold, in the west of the Forsaken Land of the Gods.',
  },
  {
    id: 'city-of-silver',
    name: 'City of Silver',
    aliases: ['Silver City'],
    category: 'city',
    coords: [740, 3915],
    region: 'Forsaken Land of the Gods — Kingdom of Silver',
    description: 'A city of the Kingdom of Silver, in the west of the Forsaken Land of the Gods, south-east of Nois City.',
  },
  {
    id: 'moon-city',
    name: 'Moon City',
    category: 'city',
    coords: [679, 4812],
    region: 'Forsaken Land of the Gods — far east',
    description: 'A city at the eastern end of the Forsaken Land of the Gods, on the edge of the unexplored lands.',
  },

  // ───────────────────────── Islands ─────────────────────────
  {
    id: 'sonia-island',
    name: 'Sonia Island',
    category: 'port',
    coords: [499, 2869],
    region: 'Sonia Sea',
    description: 'A large mountainous island north-east of the Loen Kingdom, which gave its name to the Sonia Sea.',
  },
  {
    id: 'dinos-island',
    name: 'Dinos Island',
    category: 'port',
    coords: [848, 3089],
    region: 'Sonia Sea',
    description: 'An island in the Sonia Sea, between Pasu Island and the Gargas Archipelago.',
  },
  {
    id: 'longtail-island',
    name: 'Longtail Island',
    category: 'port',
    coords: [1033, 2904],
    region: 'Rorsted Archipelago',
    description: 'A small island of the Rorsted Archipelago, south-west of Blue Mountain Island.',
  },
  {
    id: 'theros-island',
    name: 'Theros Island',
    category: 'port',
    coords: [1087, 2262],
    region: 'Berserk Sea, south-west of Feynapotter',
    description: 'An isolated island in the west of the Berserk Sea, south of the Feynapotter coast.',
  },
  {
    id: 'primitive-island',
    name: 'Primitive Island',
    category: 'port',
    coords: [869, 1394],
    region: 'Fog Sea',
    description: 'An isolated island in the middle of the Fog Sea, west of the North Continent, flanked by two islets.',
  },
  {
    id: 'la-cha-island',
    name: 'La Cha Island',
    aliases: ['Emerald Island'],
    category: 'port',
    coords: [1301, 1870],
    region: 'Fog Sea, south of the Aurak Archipelago',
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
    description: 'Headquarters of the Church of the God of Combat, just outside St. Millom, the capital of the Feysac Empire.',
  },
  {
    id: 'cathedral-of-serenity',
    name: 'Cathedral of Serenity',
    aliases: ['Holy Cathedral', 'Church of the Evernight Goddess'],
    category: 'church',
    coords: [610, 2614],
    region: 'Loen Kingdom — Winter County',
    description:
      'Headquarters of the Church of the Evernight Goddess, in the Amantha mountain range, in Winter County in northern Loen.',
  },
  {
    id: 'holy-temple-of-knowledge',
    name: 'Holy Temple of Knowledge',
    aliases: ['Church of the God of Knowledge and Wisdom'],
    category: 'church',
    coords: [760, 2481],
    region: 'Lenburg — Azshara',
    description: 'Headquarters of the Church of the God of Knowledge and Wisdom, in Azshara (Aisara), the capital of Lenburg.',
  },
  {
    id: 'chasm-of-storm',
    name: 'Chasm of Storms Cathedral',
    aliases: ['Chasm of Storms', 'Pasu Island', 'Church of the Lord of Storms', 'Holy Altar'],
    category: 'church',
    coords: [786, 2852],
    region: 'Sonia Sea — Pasu Island',
    description:
      'Headquarters of the Church of the Lord of Storms, on Pasu Island in the Sonia Sea, east of Backlund. The church was originally headquartered in Backlund.',
  },

  {
    id: 'patriarchal-cathedral',
    name: 'Patriarchal Cathedral',
    aliases: ['Church of the God of Steam and Machinery'],
    category: 'church',
    coords: [721, 2261],
    region: 'Intis Republic — Trier',
    description: 'Headquarters of the Church of the God of Steam and Machinery, in Trier, the capital of the Intis Republic.',
  },
  {
    id: 'saint-vieve-cathedral',
    name: 'Saint Viève Cathedral',
    aliases: ['Saint Vieve Cathedral', 'Church of the Eternal Blazing Sun'],
    category: 'church',
    coords: [721, 2292],
    region: 'Intis Republic — Trier',
    description: 'Headquarters of the Church of the Eternal Blazing Sun, in Trier, the capital of the Intis Republic.',
  },
  {
    id: 'fools-cathedral',
    name: "The Fool's Cathedral",
    aliases: ['New City of Silver', 'Church of the Fool'],
    category: 'church',
    coords: [1013, 2978],
    region: 'Rorsted Archipelago — New City of Silver, Blue Mountain Island',
    description:
      'Headquarters of the Church of the Fool, founded later in the Fifth Epoch, in the New City of Silver on Blue Mountain Island, the same island as Bayam.',
  },

  // ───────────────────────── Points d'intérêt ─────────────────────────
  {
    id: 'giant-kings-court',
    name: "Giant King's Court",
    category: 'poi',
    coords: [745, 3833],
    region: 'Forsaken Land of the Gods — west',
    description:
      "A site in the mountains of the western Forsaken Land of the Gods, between Dawn Town and Afternoon Town, west of the City of Silver.",
  },
  {
    id: 'chernobyl',
    name: 'Chernobyl',
    category: 'poi',
    coords: [591, 4214],
    region: 'Forsaken Land of the Gods',
    description:
      'A circular zone blurred out on the detailed map, in the heart of the Forsaken Land of the Gods, north of its name.',
  },
];
