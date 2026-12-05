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
      'Capital of the Loen Kingdom, nicknamed the Land of Hope and the City of Cities, but also the Capital of Dust because of the smog that hangs over it. With more than five million inhabitants, it is the most prosperous capital of the Northern and Southern Continents, and one of the three great cities of the North alongside Trier and Feynapotter City.\n\nThe River Tussock cuts the city in two as it flows south-east towards the Sonia Sea, a few dozen kilometres away; the Backlund Bridge and ferries link both banks. The city is divided into boroughs: North, South, East and West, plus the wealthy Empress, Cherwood, Hillston and St. George boroughs. Each is about the size of Tingen, and the East Borough is twice as big.\n\nAlready the capital of the Tudor-Trunsoest United Empire in the Fourth Epoch, Backlund sits on countless buried ruins. Polluted and harsh for the poor, it still offers food from every land, operas and plays for anyone with money to spend.',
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
      'Capital of the Intis Republic, at the meeting of the Ryan and the Srenzo. Known as the Capital of Joy, it is a sacred land for artists, musicians and novelists, and became a true world-class metropolis after Emperor Roselle rebuilt it. It was already the capital of the Tudor Empire in the Fourth Epoch.\n\nA three-metre wall with 54 gates, each guarded by tax collectors and police, surrounds its 20 quartiers. The city grew over old quarries, and with the parts that sank in the Fourth Epoch, sewers, subways and gas pipes, its underground network is larger than the city above. Factories are kept mostly to the south, so unlike Backlund, Trier stays bathed in sunlight.\n\nTrier is home to the headquarters of two Orthodox Churches: Saint Viève Cathedral (Eternal Blazing Sun) and the Patriarchal Cathedral (Steam and Machinery).',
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
      'Capital of the Feysac Empire, a powerful northern country founded by the Einhorn family after the fall of the Trunsoest Empire in the Fourth Epoch. The Second Solomon Empire already had its capital on this site, on the northern coast of the Midseashire.\n\nThe empire has a cold, autumn-and-winter climate. Its people speak Feysac, worship the God of Combat, the only religion allowed to preach there, and commonly claim to descend from giants. The Amantha mountain range separates it from the Loen Kingdom.\n\nThe Great Twilight Hall, headquarters of the Church of the God of Combat, stands just outside the city.',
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
      'Capital of the Feynapotter Kingdom, one of the three great cities of the Northern Continent. The kingdom was founded by the Castiya family after the fall of the Trunsoest Empire, and the Church of the Earth Mother is its only main religion.\n\nFeynapotterians are known for a romantic culture that holds women in high regard. The kingdom is bordered by Intis to the north, beyond the Pyraez Mountains, by Lenburg, Masin and Segar, and by Desi Bay to the south-east, two-thirds of which belong to Loen.\n\nLenburg, Masin and Segar were all part of the kingdom until the Battle of the Violated Oath, a five-year war that ended in 738 of the Fifth Epoch.',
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
      'Capital of Lenburg, a small country of the southern Northern Continent that won its independence from Feynapotter after the Battle of the Violated Oath in 738. Lenburg has no royal family: the Church of the God of Knowledge and Wisdom is its only religion and holds firm control over the country.\n\nKnowledge is the most precious thing in Lenburg, and citizens go through exams and evaluations their whole lives. Lenburgers favour light-coloured clothes and brass accessories, speak a language close to the Highlander tongue of Feynapotter, and learn ancient Feysac at school.\n\nThe White Tower, headquarters of the Church of Knowledge, stands within the Holy Temple of Knowledge in Azshara.',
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
      'Known as the City of Universities: besides Tingen University and Khoy University, it has technical schools, law colleges and business colleges, more than any city in Loen but the capital. Counting the suburbs, it is home to several hundred thousand people.\n\nTingen lies in Awwa County, in the north of the kingdom. The Khoy River comes down from the hills to the north, crosses the university district of the East Borough and joins the Tussock in the city. The climate is cool: it rarely gets above 30°C, and mornings are even cooler.\n\nSince Tingen is not a coastal city, the Church of the Evernight Goddess is much more powerful there than the Church of the Lord of Storms.',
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
      'Nicknamed the Wind City, Constant is the second-largest city of the Loen Kingdom and the biggest port of Midseashire County. It has extremely advanced coal and steel industries.\n\nIts skyline is full of chimneys and tall blast furnaces, and most buildings are made of concrete and steel, giving an even more industrial impression than Backlund. Coal ash stains many places, but the strong sea breeze keeps the air cleaner than in the capital.\n\nWith Indaw and Tilisi, it is one of the big cities of the Midseashire coast, the liveliest and most populated economic area of the Northern Continent.',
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
      'A city of East Chester County, north-east of Tingen, on the way to the coast and Enmat Harbor.\n\nIt belongs to the Loen Kingdom, the great power of the east of the Northern Continent, whose capital is Backlund. The Church of the Evernight Goddess, the Church of the Lord of Storms and the Church of the God of Steam and Machinery share the faithful of the kingdom.',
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
      'A merchant port on the east coast of the Loen Kingdom, the closest harbour to Tingen. A sea route along the coast links it to Pritz Harbor, from where ships go up to Backlund or out to the islands of the Sonia Sea.\n\nOn the coast, the Church of the Lord of Storms, patron of sailors, has more weight than inland.',
  },
  {
    id: 'pritz-harbor',
    name: 'Pritz Harbor',
    aliases: ['Pritz', 'Oak Island'],
    category: 'port',
    coords: [814, 2670],
    region: 'Loen Kingdom — east coast',
    wiki: 'Loen Kingdom',
    description:
      'A major port of the Loen Kingdom near the mouth of the River Tussock, which comes down from Backlund. It is the starting point of the great sea route to Bayam and the Rorsted Archipelago, which stops at Damir Harbor, Bansy Harbor and Tiana Port.\n\nPritz is home to the Pritz Nautical Academy, and Oak Island, offshore, is the main base of the Loen Royal Navy. King George III named the kingdom’s first ironclad warship, The Pritz, after the harbour.',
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
      'A port on the north-east coast of the Loen Kingdom, beyond the Amantha Mountains, facing Sonia Island. Since Loen lost the island to the Feysac Empire in the Twenty Years’ War (621–642), this coast has faced a rival’s stronghold across the water.',
  },
  {
    id: 'belden',
    name: 'Belden',
    category: 'city',
    coords: [737, 2538],
    region: 'Loen Kingdom — Sivellaus County',
    wiki: 'Loen Kingdom',
    description:
      'A city in the west of the Loen Kingdom, between Constant City and the Lenburg border, as shown on the detailed map. The Hornacis Mountains, which separate Loen from the Intis Republic, rise to the west.',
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
      'A city of Desi County, at the head of Desi Bay in the south of the Loen Kingdom. Loen owns two-thirds of the bay, the other third belonging to the Feynapotter Kingdom, and its southern coast gives the kingdom several of the best entrances to the Berserk Sea.',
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
      'The port of Damir Island, south-east of Backlund. It is the first stop of the sea route from Pritz Harbor to Bayam, 120 nautical miles before Bansy Harbor.\n\nThe Sonia Sea, between the Northern Continent and the Eastern Continent, is shared by many powers; its unstable weather and disturbances greatly limit wireless telegraphy.',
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
      'A small harbour town on an island of the Sonia Sea, occupied by the Loen army about three hundred years ago. It lies on the Pritz–Bayam route, between Damir Harbor and Tiana Port. Three or four centuries ago it was called Binsy Town, and the name slowly changed with pronunciation.\n\nIts weather is so unstable that it is nicknamed the Weather Museum: any weather can happen at any time of day, and the island often suffers earthquakes, storms and thick fog. The natives once worshipped a God of Weather of their own making, with bloody rituals, until the Church of the Lord of Storms built a cathedral there.\n\nRumour has it that Bansy is full of mystical power, with an unusual connection to the spirit world and the astral world.',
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
      'The port of Tiana Island, the next stop after Bansy Harbor on the sea route from Pritz to Bayam, west of the Rorsted Archipelago.',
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
      'The port of an island at the mouth of Desi Bay, south of Conant City. It watches over the bay, shared between Loen and Feynapotter, where it opens onto the Berserk Sea.',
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
      'The port of a small island south of Desi Bay, on the edge of the Berserk Sea, notorious for its frequent disasters, treacherous currents and storms.',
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
      'One of the famous port cities of the Feysac Empire on the northern shore of the Midseashire. This inland sea is the natural border between Loen, Intis and Feysac, and stretches north-east through Feysac’s territory to the North Sea.\n\nThe Midseashire coast is the most dynamic economic area of the Northern Continent: windy, with mild but humid summers and snowy winters, surrounded by thick forests and coal and iron mines.',
  },
  {
    id: 'bayman',
    name: 'Bayman',
    category: 'city',
    coords: [662, 2249],
    region: 'Intis Republic',
    wiki: 'Intis Republic',
    description:
      'A city in the north of the Intis Republic, near the sources of the Srenzo, north-west of Trier.\n\nIntis occupies the heart of the western Northern Continent, between the Fog Sea and the Hornacis Mountains. The Church of the Eternal Blazing Sun and the Church of the God of Steam and Machinery share its faithful.',
  },
  {
    id: 'tilisi',
    name: 'Tilisi',
    category: 'city',
    coords: [640, 2372],
    region: 'Intis Republic — Midseashire gulf',
    wiki: 'Midseashire',
    description:
      'The largest coastal city of the Intis Republic, on the West Midseashire Coast at the foot of the Hornacis Mountains. With St. Millom and Constant City, it is one of the three great cities of the Midseashire, a heavy-industry coast where the Lord of Storms and the God of Steam and Machinery have the most followers.',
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
      'A city on the east coast of the Feynapotter Kingdom, on Desi Bay. Feynapotter owns one-third of the bay; the rest belongs to the Loen Kingdom.',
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
      'The port of a small island of the Berserk Sea, south of Feynapotter.\n\nThe Berserk Sea separates the Northern and Southern Continents. Constant thunder and lightning, chaotic magnetic fields and violent storms leave only a handful of safe sea routes. Legend says the sea was born at the end of the Fourth Epoch, when a dying god raised an impassable stormy barrier between the two continents.',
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
      'A town of the Rorsted Archipelago, west of Bayam.\n\nThe Rorsted Archipelago, in the middle of the Sonia Sea, is a Loen colony nicknamed the Spice Archipelago: spice plantations drive its economy. Its natives long worshipped the Sea God Kalvetua, a giant sea serpent said to protect the islands from earthquakes and tsunamis.',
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
      'The port of Symeem Island, east of Bayam.\n\nThe Rorsted Archipelago, in the middle of the Sonia Sea, is a Loen colony nicknamed the Spice Archipelago: spice plantations drive its economy. Its natives long worshipped the Sea God Kalvetua, a giant sea serpent said to protect the islands from earthquakes and tsunamis.',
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
      'The port of Dilynius Island, in the south of the archipelago.\n\nThe Rorsted Archipelago, in the middle of the Sonia Sea, is a Loen colony nicknamed the Spice Archipelago: spice plantations drive its economy. Its natives long worshipped the Sea God Kalvetua, a giant sea serpent said to protect the islands from earthquakes and tsunamis.',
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
      'The port of Oravi Island, north-east of the Rorsted Archipelago, three days’ sailing away, on the route to Toscarter Island.\n\nThe island was once uninhabited and roamed by Beyonder creatures. Criminals exiled there by the Loen Kingdom founded villages and towns, and as colonisation spread east, Oravi became a bustling port thanks to its safe sea routes and rich resources. Most inhabitants are Loen immigrants, and the cuisine is that of the kingdom’s east coast with rare fruits and seafood. Even farmers live well off their orchards.\n\nAdventurers gather at the Sweet Lemon Bar, and a popular novel made the sunset over Mt. Saint Draco famous.',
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
      'The port of Toscarter Island, east of Oravi Island, in the eastern Sonia Sea. This part of the sea is a paradise for pirates. Further east lies the Sea of Ruins, separated from the Sonia Sea by a chasm.',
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
      'The port of Waypoint Island, a stopover in the middle of the Berserk Sea on one of the few safe routes to the Southern Continent. Elsewhere, storms, lightning and chaotic magnetic fields make the crossing deadly.',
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
      'A port on the north coast of the Southern Continent, west of Caesar Bay, where ships arrive from the Berserk Sea.\n\nWest Balam, the western half of the former Balam Empire, is a patchwork of rival powers: cities run by Loen, valleys owned by Intis, native generals and tribes backed by one or the other, and independent states. Old traditions of Death worship survive there: adults prepare their own coffin in advance, coffins serve as a means of transport, and families keep a bone of their dead at home.',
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
      'A city south of Behrens, north of the Star Highlands.\n\nWest Balam, the western half of the former Balam Empire, is a patchwork of rival powers: cities run by Loen, valleys owned by Intis, native generals and tribes backed by one or the other, and independent states. Old traditions of Death worship survive there: adults prepare their own coffin in advance, coffins serve as a means of transport, and families keep a bone of their dead at home.',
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
      'A port at the head of Caesar Bay, where the river of the Paz Valley reaches the sea. When the Northern powers conquered the Paz Kingdom, Intis and Loen set up their colonies on opposite sides of the valley.\n\nWest Balam, the western half of the former Balam Empire, is a patchwork of rival powers: cities run by Loen, valleys owned by Intis, native generals and tribes backed by one or the other, and independent states. Old traditions of Death worship survive there: adults prepare their own coffin in advance, coffins serve as a means of transport, and families keep a bone of their dead at home.',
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
      'A city on the northern tip of East Balam, east of Caesar Bay.\n\nEast Balam, the eastern half of the former Balam Empire, is a long-standing Loen colony that the Feysac Empire disputes. The most popular means of transport is the coffin, carried by porters, a legacy of the worship of Death, and people of standing wear white feathers in memory of the feathered serpent.',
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
      'A city of East Balam, south of Kolain City.\n\nEast Balam, the eastern half of the former Balam Empire, is a long-standing Loen colony that the Feysac Empire disputes. The most popular means of transport is the coffin, carried by porters, a legacy of the worship of Death, and people of standing wear white feathers in memory of the feathered serpent.',
  },
  {
    id: 'konotop',
    name: 'Konotop',
    category: 'city',
    coords: [1360, 3042],
    region: 'East Balam — north-east coast',
    wiki: 'East Balam',
    description:
      'A city on the north-east coast of the Southern Continent. In 1338, a naval battle between Loen and the Feysac Empire took place off Konotop.\n\nEast Balam, the eastern half of the former Balam Empire, is a long-standing Loen colony that the Feysac Empire disputes. The most popular means of transport is the coffin, carried by porters, a legacy of the worship of Death, and people of standing wear white feathers in memory of the feathered serpent.',
  },
  {
    id: 'alethe',
    name: 'Alethe',
    category: 'city',
    coords: [1421, 3048],
    region: 'East Balam — east coast',
    wiki: 'East Balam',
    description:
      'A city on the east coast of East Balam, south of Konotop.\n\nEast Balam, the eastern half of the former Balam Empire, is a long-standing Loen colony that the Feysac Empire disputes. The most popular means of transport is the coffin, carried by porters, a legacy of the worship of Death, and people of standing wear white feathers in memory of the feathered serpent.',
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
      'A city of East Balam, south of the Primitive Forests, according to the detailed map.\n\nEast Balam, the eastern half of the former Balam Empire, is a long-standing Loen colony that the Feysac Empire disputes. The most popular means of transport is the coffin, carried by porters, a legacy of the worship of Death, and people of standing wear white feathers in memory of the feathered serpent.',
  },

  // ─────────────── Cités des îles et des Terres Abandonnées des Dieux ───────────────
  {
    id: 'bayam',
    name: 'Bayam',
    aliases: ['City of Generosity', 'Blue Mountain Island'],
    category: 'city',
    coords: [1006, 2944],
    region: 'Rorsted Archipelago — Blue Mountain Island',
    wiki: 'Bayam',
    description:
      'Capital of the Rorsted Archipelago, nicknamed the City of Generosity. Blue Mountain Island, mostly covered in forest, makes up more than half of the archipelago. Its fertile soil yields many fruits, and its ground holds gold, silver, copper, coal and iron. The first colonists saw it as a land of treasure promised by the gods, flowing with milk and honey.\n\nMany streets are named after cities of the Loen Kingdom. The Cathedral of Waves is the main church of the Lord of Storms in the archipelago. Adventurers gather at the Swordfish Bar, whose blackboards display requests, and the Red Theater is the most famous brothel in the surrounding seas.',
  },
  {
    id: 'nas',
    name: 'Nas',
    aliases: ['City of White'],
    category: 'city',
    coords: [819, 3306],
    region: 'Gargas Archipelago',
    wiki: 'Gargas Archipelago',
    description:
      'Capital of the Gargas Archipelago, a Feysac Empire colony at the eastern edge of the Sonia Sea, a region known as a pirates’ playground. Its houses are mostly built of white stone, earning it the name City of White.\n\nThe Church of the God of Combat is the only legal church there. The authorities stay on the defensive: pirates may come and go freely as long as they cause no trouble. The archipelago lives mainly from whaling.',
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
      'An abandoned city in the north of the Forsaken Land of the Gods, once ruled by the ancient god Giant King Aurmir. It lies close to a kingdom that the Annihilation Demonic Wolf Flegrea once ruled, and only frightening creatures live there now.',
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
      'Once the Kingdom of Silver, the City of Silver stands in the Forsaken Land of the Gods, under an endless storm of lightning: day is when the lightning is most active, night when it slows down. At the end of a desolate moor, it is a pitch-black city overgrown with weeds.\n\nIts people call themselves the People of the Dark, speak Jotun, and many of its Beyonders follow the Twilight Giant pathway. Since the Third Epoch they have worshipped "The Creator", trying to pray to him in rituals, while explorers venture into the darkness to look for resources and other survivors.',
  },
  {
    id: 'moon-city',
    name: 'Moon City',
    category: 'city',
    coords: [679, 4812],
    region: 'Forsaken Land of the Gods — far east',
    wiki: 'Moon City',
    description:
      'A city in the east of the Forsaken Land of the Gods, under constant lightning like the City of Silver. Its people speak Jotun. It was once ruled by the Sanguines, until their civilisation fell in ancient times.\n\nNot far to the east, a gray fog covers sky and earth like an invisible wall that no living creature can cross. Beyond it lies the sealed Western Continent. For thousands of years, the people of Moon City have guarded this barrier on the orders of their god.',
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
      'The largest island of the Sonia Sea, almost a small continent, which gave the sea its name. Also called the Ancient Elf Island, it was the last gathering place of the elves after the Cataclysm. This ancient Beyonder race slowly died out there, although occasional sightings prove they are not completely extinct.\n\nLoen occupied the island at the end of the Fourth Epoch, then handed it and the crucial southern sea route over to the Feysac Empire after its defeat in the Twenty Years’ War (621–642). Loen won the later Battle of the Violated Oath but never recovered it, and the island remains a key strategic point between the two powers.',
  },
  {
    id: 'dinos-island',
    name: 'Dinos Island',
    category: 'port',
    coords: [848, 3089],
    region: 'Sonia Sea',
    wiki: 'Sonia Sea',
    description:
      'An island of the Sonia Sea, between Pasu Island and the Gargas Archipelago, in the waters that the Northern powers have colonised.',
  },
  {
    id: 'longtail-island',
    name: 'Longtail Island',
    category: 'port',
    coords: [1033, 2904],
    region: 'Rorsted Archipelago',
    wiki: 'Rorsted Archipelago',
    description:
      'A small island south-west of Blue Mountain Island.\n\nThe Rorsted Archipelago, in the middle of the Sonia Sea, is a Loen colony nicknamed the Spice Archipelago: spice plantations drive its economy. Its natives long worshipped the Sea God Kalvetua, a giant sea serpent said to protect the islands from earthquakes and tsunamis.',
  },
  {
    id: 'theros-island',
    name: 'Theros Island',
    category: 'port',
    coords: [1087, 2262],
    region: 'Berserk Sea, south-west of Feynapotter',
    wiki: 'Berserk Sea',
    description:
      'An isolated island in the west of the Berserk Sea, south of the Feynapotter coast, in waters where storms and chaotic magnetic fields leave few navigable routes.',
  },
  {
    id: 'primitive-island',
    name: 'Primitive Island',
    category: 'port',
    coords: [869, 1394],
    region: 'Fog Sea',
    wiki: 'Primitive Island in Fog Sea',
    description:
      'A nameless island in the middle of the Fog Sea, said to lie near an entrance to the Abyss. Huge dark-green trees, almost black, cover its ground and its mountain. No bird sings and no beast or insect stirs: the island is so silent that time seems to have stopped.\n\nThe Fog Sea, west of the Northern and Southern Continents, is home to the Fog Sea Archipelago, the first colony of the Intis Republic. Rumour says its far end leads to the Western Continent.',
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
      'A small island hidden deep in the Fog Sea, also labelled Emerald Island on the detailed map. It hides Emerald City, a secret palace: its entrance is a cliff on a mountain peak, where a password spoken in Jotun reveals an illusory path. Inside lies a clear, sapphire-like sea and a castle made of pure emerald, guarded by magical guardians who test visitors.',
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
      'Headquarters of the Church of the God of Combat, just outside St. Millom. Its architecture is modelled on the Giant King’s Court, and it is officially known as the former residence of Giant King Aurmir.\n\nThe church, founded in the Third Epoch, controls the Twilight Giant pathway. It is the state religion of the Feysac Empire, where no other religion may preach. Its members are mostly men, its clergy are allowed to drink, and it has never been on good terms with the Church of the Evernight Goddess.',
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
      'Headquarters and Holy Cathedral of the Church of the Evernight Goddess, in the Amantha mountain range, Winter County. In the Fourth Epoch, when gods walked the land, the Goddess’s divine kingdom, the Tenebrous Heaven, was said to stand in these mountains, separated from the real world by an illusory door.\n\nThe church controls the Darkness pathway and, with the Churches of Storms and of Steam, is one of the three great churches of the Loen Kingdom. Its believers pray by tapping their chest four times in a clockwise circle.',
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
      'The Holy Temple of Knowledge, in Azshara, houses the White Tower, headquarters of the Church of the God of Knowledge and Wisdom. The church controls the White Tower pathway and rules over Lenburg, Masin and Segar, the countries that broke away from Feynapotter after it was expelled from the kingdom in 738.\n\nIts emblem is a vertical, all-seeing eye on an open book, and believers carry a small brass ornament of it; brass is the god’s favourite metal. The church considers the Churches of the Lord of Storms and of the Eternal Blazing Sun its enemies.',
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
      'Headquarters of the Church of the Lord of Storms on Pasu Island, a Loen island of the Sonia Sea. After the Loen Kingdom was founded, the church moved its holy altar here from Backlund.\n\nThe cathedral was once the divine kingdom of the Lord of Storms, back when gods walked the land. Its rough but majestic murals are painted in blue, silver, green and gold, under a dome more than a hundred metres high. The island also has a second great church, the Lightning Cathedral, decorated in gold and blue.',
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
      'Headquarters of the Church of the God of Steam and Machinery, in Trier. Founded at the end of the Fourth Epoch, the church controls the Paragon pathway. It is one of the two great churches of the Intis Republic and one of the three main religions of the Loen Kingdom.\n\nIts emblem is a solid triangle filled with symbols of steam, gears and levers, which believers trace on their chest to pray. Its scriptures, unlike those of other churches, preach no hatred against the other orthodox gods.',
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
      'Headquarters and main cathedral of the Church of the Eternal Blazing Sun, in the Island District of Trier. The church controls the Sun pathway and, with the Church of Steam, dominates the Intis Republic.\n\nIts emblem is an abstract sun made of gold. To pray, believers raise their heads and spread their arms as if embracing sunlight. It considers the Churches of the Lord of Storms and of Knowledge its enemies.',
  },
  {
    id: 'fools-cathedral',
    name: "The Fool's Cathedral",
    aliases: ['New City of Silver', 'Church of the Fool'],
    category: 'church',
    coords: [1013, 2978],
    region: 'Rorsted Archipelago — New City of Silver, Blue Mountain Island',
    wiki: 'Church of the Fool',
    description:
      'The main church of the Church of the Fool, in the New City of Silver, on the same island as Bayam in the Rorsted Archipelago. The church was founded late in the Fifth Epoch.',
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
      'The divine kingdom of the ancient god Giant King Aurmir, in the Forsaken Land of the Gods, not far from the City of Silver. Afternoon Town lies between the two, and Dawn Town is nearby; a stairway of gray stone climbs from Afternoon Town to the summit.\n\nUnlike the rest of the Forsaken Land, which is plunged into darkness, the Court is bathed in an eternal twilight. Countless palaces, towers and heavy walls, stacked in circles on the mountain, seem frozen in time, like a vision out of myths and epics.',
  },
  {
    id: 'chernobyl',
    name: 'Chernobyl',
    category: 'poi',
    coords: [591, 4214],
    region: 'Forsaken Land of the Gods',
    wiki: 'Chernobyl',
    description:
      'A mysterious place at the bottom of a deep valley in the Forsaken Land of the Gods, bearing a strange ancient name. A grayish-white building stands there, coated in layer after layer of grayish-white matter; inside, it collapses into the ground and opens onto an abyss that no lamp can light.',
  },
];
