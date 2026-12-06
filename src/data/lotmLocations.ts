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
 *
 *  Plans de ville (`cityId`) : à Tingen, positions de la carte interactive du wiki
 *  (Map:Tingen City) ; à Backlund, positions indicatives dans le bon quartier.
 *  Les descriptions s'en tiennent à la géographie et à la culture, sans spoiler :
 *  l'intrigue va dans src/data/events.ts, filtrée par volume.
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
      'Capital of the Loen Kingdom, nicknamed the Land of Hope and the City of Cities, but also the Capital of Dust because of the smog that hangs over it. With more than five million inhabitants, it is the most prosperous capital of the Northern and Southern Continents, and one of the three great cities of the North alongside Trier and Feynapotter City.\n\nThe Tussock River cuts the city in two as it flows south-east towards the Sonia Sea, a few dozen kilometres away; the Backlund Bridge and ferries link both banks. The city is divided into boroughs: North, South, East and West, plus the wealthy Empress, Cherwood, Hillston and St. George boroughs. Each is about the size of Tingen, and the East Borough is twice as big.\n\nAlready the capital of the Tudor-Trunsoest United Empire in the Fourth Epoch, Backlund sits on countless buried ruins. Polluted and harsh for the poor, it still offers food from every land, operas and plays for anyone with money to spend.',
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
      'Capital of the Feynapotter Kingdom, one of the three great cities of the North. The kingdom was founded by the Castiya family after the fall of the Trunsoest Empire, and the Church of the Earth Mother is its only main religion.\n\nFeynapotterians are known for a romantic culture that holds women in high regard. The kingdom is bordered by Intis to the north, beyond the Pyraez Mountains, by Lenburg, Masin and Segar, which were once part of it, and by Desi Bay to the south-east, two-thirds of which belong to Loen.',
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
      'Capital of Lenburg, a small country of the southern Northern Continent that was once part of the Feynapotter Kingdom. Lenburg has no royal family: the Church of the God of Knowledge and Wisdom is its only religion and holds firm control over the country.\n\nKnowledge is the most precious thing in Lenburg, and citizens go through exams and evaluations their whole lives. Lenburgers favour light-coloured clothes and brass accessories, speak a language close to the Highlander tongue of Feynapotter, and learn ancient Feysac at school.\n\nThe Holy Temple of Knowledge, headquarters of the Church of Knowledge, stands in Azshara.',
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
      'A major port of the Loen Kingdom near the mouth of the Tussock River, which comes down from Backlund. It is the starting point of the great sea route to Bayam and the Rorsted Archipelago, which stops at Damir Harbor, Bansy Harbor and Tiana Port.\n\nPritz is home to the Pritz Nautical Academy, and Oak Island, offshore, is the main base of the Loen Royal Navy. King George III named the kingdom’s first ironclad warship, The Pritz, after the harbour.',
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
      'A port on the north-east coast of the Loen Kingdom, beyond the Amantha Mountains, facing Sonia Island, which belongs to the Feysac Empire. This coast faces a rival’s stronghold across the water.',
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
      'A small harbour town on an island of the Sonia Sea, occupied by the Loen army about three hundred years ago. It lies on the Pritz–Bayam route, between Damir Harbor and Tiana Port. Three or four centuries ago it was called Binsy Town, and the name slowly changed with pronunciation.\n\nIts weather is so unstable that it is nicknamed the Weather Museum: any weather can happen at any time of day, and the island often suffers earthquakes, storms and thick fog. The natives once worshipped a God of Weather of their own making, until the Church of the Lord of Storms built a cathedral there.',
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

  {
    id: 'lamud-town',
    name: 'Lamud Town',
    aliases: ['Lamud Castle'],
    category: 'city',
    coords: [708, 2606],
    region: 'Loen Kingdom — Awwa County',
    wiki: 'Lamud Town',
    description:
      'A small town at the northwestern edge of Tingen, at least two and a half hours away. Many of its buildings still bear the style of the era before the Fifth Epoch; there are almost no factories, and the surrounding villages live from trade.\n\nOn a nearby mountain stand the ruins of Lamud Castle, once the seat of a Fourth Epoch feudal lord: mossy walls, a crumbling stable and a dry well.',
  },
  {
    id: 'hartlarkh-village',
    name: 'Hartlarkh Village',
    category: 'city',
    // Première mention au vol. 3 (ch. 633).
    revealVolume: 3,
    coords: [688, 2690],
    region: 'Loen Kingdom — East Chester County',
    wiki: 'Hartlarkh Village',
    description:
      'A village of East Chester County known for its dragon-worshiping customs: dragons are painted on many of its buildings. East Chester, whose capital is Stoen City, is where many aristocrats keep mansions for the hunting season.',
  },
  {
    id: 'belltaine-city',
    name: 'Belltaine City',
    category: 'city',
    // Première mention au vol. 7 (ch. 1280).
    revealVolume: 7,
    coords: [692, 2536],
    region: 'Loen Kingdom — Midseashire County',
    wiki: 'Belltaine City',
    description:
      'A city of Midseashire County that rose and declined with its coal mines.',
  },
  {
    id: 'limon-city',
    name: 'Limon City',
    category: 'city',
    // Première mention au vol. 7 (ch. 1312).
    revealVolume: 7,
    coords: [625, 2575],
    region: 'Loen Kingdom — Midseashire County',
    wiki: 'Limon City',
    description: 'A city on the eastern coast of the Midseashire, partly destroyed during the World War.',
  },
  {
    id: 'abandoned-castle',
    name: 'Abandoned Castle',
    aliases: ['Delaire Forest'],
    category: 'poi',
    // Première mention au vol. 5 (ch. 954).
    revealVolume: 5,
    coords: [800, 2662],
    region: 'Loen Kingdom — Delaire Forest, southeast of Backlund',
    wiki: 'Abandoned Castle',
    description:
      'An ancient castle abandoned in the heart of Delaire Forest, in the southeastern outskirts of Backlund. Its origin is unknown; it may be older than the forest itself.',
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
      'The port of a small island of the Berserk Sea, south of Feynapotter.\n\nThe Berserk Sea separates the Northern and Southern Continents. Constant thunder and lightning, chaotic magnetic fields and violent storms leave only a handful of safe sea routes, and wireless telegraphy is badly disrupted there.',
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
      'A town of the Rorsted Archipelago, west of Bayam.\n\nThe Rorsted Archipelago, in the middle of the Sonia Sea, is a Loen colony nicknamed the Spice Archipelago: spice plantations drive its economy, and its capital is Bayam, the City of Generosity.',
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
      'The port of Symeem Island, east of Bayam.\n\nThe Rorsted Archipelago, in the middle of the Sonia Sea, is a Loen colony nicknamed the Spice Archipelago: spice plantations drive its economy, and its capital is Bayam, the City of Generosity.',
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
      'The port of Dilynius Island, in the south of the archipelago.\n\nThe Rorsted Archipelago, in the middle of the Sonia Sea, is a Loen colony nicknamed the Spice Archipelago: spice plantations drive its economy, and its capital is Bayam, the City of Generosity.',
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
      'The port of Oravi Island, north-east of the Rorsted Archipelago, three days’ sailing away, on the route to Toscarter Island.\n\nThe island was once uninhabited. Criminals exiled there by the Loen Kingdom founded villages and towns, and as colonisation spread east, Oravi became a bustling port thanks to its safe sea routes and rich resources. Most inhabitants are Loen immigrants, and the cuisine is that of the kingdom’s east coast with rare fruits and seafood. Even farmers live well off their orchards.\n\nAdventurers gather at the Sweet Lemon Bar, and a popular novel made the sunset over Mt. Saint Draco famous.',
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
      'A port on the north coast of the Southern Continent, west of Caesar Bay, where ships arrive from the Berserk Sea.\n\nWest Balam, the western half of the former Balam Empire, is a patchwork of rival powers: cities run by Loen, valleys owned by Intis, native generals and tribes backed by one or the other, and independent states. Old funeral customs survive there: adults prepare their own coffin in advance, coffins serve as a means of transport, and families keep a bone of their dead at home.',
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
      'A city south of Behrens, north of the Star Highlands, and the seat of the general Maysanchez, who rules West Balam’s Northern State. At its heart lies Revival Square.\n\nWest Balam, the western half of the former Balam Empire, is a patchwork of rival powers: cities run by Loen, valleys owned by Intis, native generals and tribes backed by one or the other, and independent states. Old funeral customs survive there: adults prepare their own coffin in advance, coffins serve as a means of transport, and families keep a bone of their dead at home.',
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
      'A port at the head of Caesar Bay, where the river of the Paz Valley reaches the sea. Intis and Loen hold colonies on opposite sides of the valley.\n\nWest Balam, the western half of the former Balam Empire, is a patchwork of rival powers: cities run by Loen, valleys owned by Intis, native generals and tribes backed by one or the other, and independent states. Old funeral customs survive there: adults prepare their own coffin in advance, coffins serve as a means of transport, and families keep a bone of their dead at home.',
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
      'A city on the northern tip of East Balam, east of Caesar Bay.\n\nEast Balam, the eastern half of the former Balam Empire, is a long-standing Loen colony that the Feysac Empire disputes. The most popular means of transport is the coffin, carried by porters, and people of standing wear white feathers, an old tradition of the region.',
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
      'A city of East Balam, south of Kolain City.\n\nEast Balam, the eastern half of the former Balam Empire, is a long-standing Loen colony that the Feysac Empire disputes. The most popular means of transport is the coffin, carried by porters, and people of standing wear white feathers, an old tradition of the region.',
  },
  {
    id: 'konotop',
    name: 'Konotop',
    category: 'city',
    coords: [1360, 3042],
    region: 'East Balam — north-east coast',
    wiki: 'East Balam',
    description:
      'A city on the north-east coast of the Southern Continent.\n\nEast Balam, the eastern half of the former Balam Empire, is a long-standing Loen colony that the Feysac Empire disputes. The most popular means of transport is the coffin, carried by porters, and people of standing wear white feathers, an old tradition of the region.',
  },
  {
    id: 'alethe',
    name: 'Alethe',
    category: 'city',
    coords: [1421, 3048],
    region: 'East Balam — east coast',
    wiki: 'East Balam',
    description:
      'A city on the east coast of East Balam, south of Konotop.\n\nEast Balam, the eastern half of the former Balam Empire, is a long-standing Loen colony that the Feysac Empire disputes. The most popular means of transport is the coffin, carried by porters, and people of standing wear white feathers, an old tradition of the region.',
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
      'A city of East Balam, south of the Primitive Forests, according to the detailed map.\n\nEast Balam, the eastern half of the former Balam Empire, is a long-standing Loen colony that the Feysac Empire disputes. The most popular means of transport is the coffin, carried by porters, and people of standing wear white feathers, an old tradition of the region.',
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
      'An abandoned city in the north-west of the Forsaken Land of the Gods.',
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
      'Once the Kingdom of Silver, the City of Silver stands in the Forsaken Land of the Gods, under an endless storm of lightning: day is when the lightning is most active, night when it slows down. At the end of a desolate moor, it is a pitch-black city overgrown with weeds.\n\nIts people call themselves the People of the Dark and speak Jotun. This city-state, the last light of human civilisation in the darkness, has held out for 2,582 years; its six-member council sends elite troops into the dark to look for other survivors and resources.',
  },
  {
    id: 'moon-city',
    name: 'Moon City',
    category: 'city',
    coords: [679, 4812],
    region: 'Forsaken Land of the Gods — far east',
    wiki: 'Moon City',
    description:
      'A city in the east of the Forsaken Land of the Gods, under constant lightning like the City of Silver. Its people speak Jotun. Not far to the east, a gray fog covers sky and earth.',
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
      'The largest island of the Sonia Sea, almost a small continent, which gave the sea its name.\n\nLoen occupied it at the end of the Fourth Epoch; the island and the crucial southern sea route now belong to the Feysac Empire, and Sonia remains a key strategic point between the two powers.',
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
      'A small island south-west of Blue Mountain Island.\n\nThe Rorsted Archipelago, in the middle of the Sonia Sea, is a Loen colony nicknamed the Spice Archipelago: spice plantations drive its economy, and its capital is Bayam, the City of Generosity.',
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
      'A nameless island in the middle of the Fog Sea. Huge dark-green trees, almost black, cover its ground and its mountain. No bird sings and no beast or insect stirs: the island is so silent that time seems to have stopped.\n\nThe Fog Sea, west of the Northern and Southern Continents, is home to the Fog Sea Archipelago, the first colony of the Intis Republic.',
  },
  {
    id: 'la-cha-island',
    name: 'La Cha Island',
    aliases: ['Emerald Island', 'Emerald City'],
    category: 'port',
    coords: [1301, 1870],
    region: 'Fog Sea, south of the Aurak Archipelago',
    wiki: 'Emerald City',
    description:
      'A small island hidden deep in the Fog Sea, also labelled Emerald Island on the detailed map. It is said to hide Emerald City, a palace built of pure emerald.',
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
      'Headquarters of the Church of the God of Combat, just outside St. Millom.\n\nThe church is the state religion of the Feysac Empire, where no other religion may preach. Its members are mostly men, its clergy are allowed to drink, and it has never been on good terms with the Church of the Evernight Goddess.',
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
      'Headquarters and Holy Cathedral of the Church of the Evernight Goddess, in the Amantha mountain range, Winter County.\n\nWith the Churches of Storms and of Steam, it is one of the three great churches of the Loen Kingdom. It holds its Mass at the full moon, when believers come to remember their dead, and they pray by tapping their chest four times in a clockwise circle.',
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
      'The Holy Temple of Knowledge, in Azshara, is the headquarters of the Church of the God of Knowledge and Wisdom. The church holds sway over Lenburg, Masin and Segar, the countries that broke away from Feynapotter.\n\nIts emblem is a vertical, all-seeing eye on an open book, and believers carry a small brass ornament of it; brass is the god’s favourite metal. The church considers the Churches of the Lord of Storms and of the Eternal Blazing Sun its enemies.',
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
      'Headquarters of the Church of the Lord of Storms on Pasu Island, a Loen island of the Sonia Sea. After the Loen Kingdom was founded, the church moved its holy altar here from Backlund.\n\nThe cathedral’s rough but majestic murals are painted in blue, silver, green and gold, under a dome more than a hundred metres high. The island also has a second great church, the Lightning Cathedral, decorated in gold and blue.',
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
      'Headquarters of the Church of the God of Steam and Machinery, in Trier. Founded at the end of the Fourth Epoch, the church is one of the two great churches of the Intis Republic and one of the three main religions of the Loen Kingdom.\n\nIts emblem is a solid triangle filled with symbols of steam, gears and levers, which believers trace on their chest to pray. Its scriptures, unlike those of other churches, preach no hatred against the other orthodox gods.',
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
      'Headquarters and main cathedral of the Church of the Eternal Blazing Sun, in the Island District of Trier. With the Church of Steam, it dominates the Intis Republic.\n\nIts emblem is an abstract sun made of gold. To pray, believers raise their heads and spread their arms as if embracing sunlight. It considers the Churches of the Lord of Storms and of Knowledge its enemies.',
  },
  {
    id: 'fools-cathedral',
    // L'Église du Fou n'existe qu'à partir du vol. 7 (fondée ch. 1267-1309).
    revealVolume: 7,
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
    // Première mention importante au vol. 2 (ch. 466, citée par l'infobox du wiki).
    revealVolume: 2,
    coords: [745, 3833],
    region: 'Forsaken Land of the Gods — west',
    wiki: "Giant King's Court",
    description:
      'A site in the mountains of the western Forsaken Land of the Gods, not far from the City of Silver. Afternoon Town lies between the two, and Dawn Town is nearby; a stairway of gray stone climbs from Afternoon Town to the summit, where countless palaces, towers and heavy walls are stacked in circles.',
  },
  {
    id: 'chernobyl',
    name: 'Chernobyl',
    category: 'poi',
    coords: [591, 4214],
    region: 'Forsaken Land of the Gods',
    wiki: 'Chernobyl',
    description:
      'A site at the bottom of a deep valley in the Forsaken Land of the Gods, bearing a strange ancient name. A grayish-white building stands there.',
  },

  {
    id: 'nation-of-the-evernight',
    name: 'Nation of the Evernight',
    aliases: ['Hornacis Main Peak', 'Hornacis Mountain Range'],
    category: 'poi',
    coords: [700, 2442],
    region: 'Hornacis Mountains — main peak',
    wiki: 'Nation of the Evernight',
    description:
      'The ruins of a Fourth Epoch nation on the main peak of the Hornacis Mountains, six thousand metres high, which mark the border between Loen and Intis. Its people worshipped the Mother of the Sky, Ruler of the Evernight; its murals are well preserved, but no grave was ever found there.\n\nRumour has it that the treasure of the Antigonus family lies buried among the relics, and many adventurers have died looking for it.',
  },
  {
    id: 'afternoon-town',
    name: 'Afternoon Town',
    category: 'poi',
    // Première mention au vol. 3 (ch. 666).
    revealVolume: 3,
    coords: [742, 3874],
    region: 'Forsaken Land of the Gods — west',
    wiki: 'Afternoon Town',
    description:
      'A town at the foot of a mountain, split into an upper and a lower level, between the City of Silver and the Giant King’s Court. The City of Silver’s records call it the door between reality and myth, where humans and giants once lived together. It is almost always noon there, yet the light has no brightness, and no sign of life remains.',
  },
  {
    id: 'true-creators-temple',
    name: 'True Creator’s Temple',
    aliases: ["True Creator's Temple"],
    category: 'poi',
    // Première mention au vol. 2 (ch. 292).
    revealVolume: 2,
    coords: [790, 3900],
    region: 'Forsaken Land of the Gods — near the City of Silver',
    wiki: "True Creator's Temple",
    description:
      'A half-collapsed temple on a high artificial platform, within the City of Silver’s exploration range. Its dome and arched entrance look much like the temples of the City of Silver; a cracked altar and a great statue stand in the main hall, between murals more than a thousand years old.',
  },
  {
    id: 'sea-of-ruins',
    name: 'Sea of Ruins',
    category: 'poi',
    aliases: ['Battlefield of the gods'],
    // Première mention au vol. 3 (ch. 556).
    revealVolume: 3,
    coords: [900, 3550],
    region: 'Far east of the Sonia Sea',
    wiki: 'Sea of Ruins',
    description:
      'Dangerous, nameless waters at the easternmost edge of the Sonia Sea, between the Gargas Archipelago and the Forsaken Land of the Gods. No one knows how far they stretch. A single safe route enters them from the north-east of the Gargas Archipelago. Arrodes says it is no longer a real ocean, but the ruins of the war of the gods.\n\nBy day the sky holds neither cloud nor sun, yet golden light bathes the sea as if at noon, and embers sometimes drift on the water. Night is brief, and anyone still awake when it falls may vanish. Storms rise when noon turns to night, and maelstroms hide everywhere.\n\nRuins and islands dot the sea: a ruin of gray stone columns crowned with a dome, half-sunk in the water; Diamond Island, a charred floating island held up by four diamond columns; a submerged temple covered with murals; a tropical island of giant trees; a floating palace in ruins; and a prison whose corridor of cells never ends. Mutated monsters, demigods who lost control and ancient evil creatures haunt them.',
  },
  {
    id: 'primitive-island-sonia',
    name: 'Primitive Island (Sonia Sea)',
    category: 'poi',
    // Première mention au vol. 3 (ch. 591).
    revealVolume: 3,
    coords: [1080, 3060],
    region: 'Sonia Sea — outskirts of the Rorsted Archipelago',
    wiki: 'Primitive Island in Sonia Sea',
    description:
      'A large island, nearly the size of Blue Mountain Island, far from the main sea routes of the Rorsted Archipelago: at least six hours of sailing through storms and sea monsters. A towering peak rises above dense forest, among which lie ancient ruins with thick walls, narrow windows and the remains of a spire and a clock tower.\n\nBy day the island teems with life; at night, its creatures hide until dawn.',
  },
  {
    id: 'inverted-mausoleum',
    name: 'Inverted Mausoleum',
    category: 'poi',
    // L'île de la mer Berserk n'apparaît qu'au vol. 4 (ch. 914) ; position indicative.
    revealVolume: 4,
    coords: [1180, 2470],
    region: 'Berserk Sea',
    wiki: 'Inverted Mausoleum',
    description:
      'An island of the Berserk Sea bearing an inverted mausoleum: a pyramid standing upside down, almost entirely buried. In the Southern Continent, such a tomb is the symbol of Death, which only the so-called Descendants of Death may build for themselves.',
  },
  {
    id: 'utopia',
    name: 'Utopia',
    category: 'poi',
    // Première mention au vol. 7 (ch. 1327) ; position indicative.
    revealVolume: 7,
    coords: [1212, 2668],
    region: 'Berserk Sea — an uninhabited island',
    wiki: 'Utopia',
    description:
      'A small town of about five thousand people on an island of the Berserk Sea, close to but off the safe shipping lanes. Its stone-and-wood buildings, no more than four stories high, follow the style of Desi Bay. It has a library, a telegraph office, a small hospital, a candy factory and a steam railway; Saint Arianna Cathedral stands by the central square, and a small harbour with a lighthouse lies three kilometres away.',
  },
  // ───────────────────────── Plan de Backlund ─────────────────────────
  // Positions indicatives : le roman situe ces lieux par quartier, rarement plus finement.
  {
    id: 'saint-samuel-cathedral',
    name: 'Saint Samuel Cathedral',
    category: 'church',
    cityId: 'backlund',
    coords: [230, 900],
    region: 'Backlund — North Borough',
    wiki: 'Backlund',
    description:
      'The Backlund headquarters of the Church of the Evernight Goddess, on Phelps Street in the North Borough. Like the other cathedrals of the capital, it stays open until the early hours so that workers who cannot rest on Sundays can still come to pray.',
  },
  {
    id: 'boklund-street',
    name: 'Böklund Street',
    aliases: ['160 Böklund Street', '39 Böklund Street'],
    category: 'poi',
    cityId: 'backlund',
    coords: [200, 1100],
    region: 'Backlund — North Borough',
    wiki: 'Backlund',
    description:
      'A street of fine houses in the North Borough, twenty minutes from Saint Samuel Cathedral. No. 160 is a three-story house with a garden, a stable and servants’ quarters, rented for 315 pounds a year; No. 39 is the home of Maury Macht, a member of Parliament, and his family.',
  },
  {
    id: 'holy-wind-cathedral',
    name: 'Holy Wind Cathedral',
    category: 'church',
    cityId: 'backlund',
    coords: [760, 700],
    region: 'Backlund — Cherwood Borough',
    wiki: 'Backlund',
    description: 'The Backlund headquarters of the Church of the Lord of Storms, in Cherwood Borough.',
  },
  {
    id: 'saint-hierland-cathedral',
    name: 'Saint Hierländ Cathedral',
    category: 'church',
    cityId: 'backlund',
    coords: [1600, 1450],
    region: 'Backlund — St. George Borough',
    wiki: 'Backlund',
    description:
      'The headquarters of the Church of the God of Steam and Machinery, in St. George Borough, surrounded by the huge factories of the southeast.',
  },
  {
    id: 'harvest-church',
    name: 'Harvest Church',
    category: 'church',
    cityId: 'backlund',
    coords: [1385, 1040],
    region: 'Backlund — South of the Bridge',
    wiki: 'Harvest Church',
    description:
      'One of the few churches of the Earth Mother in the kingdom, on Rose Street, south of the Bridge, near Tuteva Street.',
  },
  {
    id: 'sodela-palace',
    name: 'Sodela Palace',
    aliases: ['Royal Palace'],
    category: 'poi',
    cityId: 'backlund',
    coords: [280, 400],
    region: 'Backlund — Empress Borough',
    wiki: 'Backlund',
    description:
      'The residence of the Augustus family, the royal family of Loen, in Empress Borough: the highest part of the city, home of the nobility, and the most closely watched.',
  },
  {
    id: 'bell-of-order',
    name: 'Bell of Order',
    category: 'poi',
    cityId: 'backlund',
    coords: [450, 520],
    region: 'Backlund — Empress Borough',
    wiki: 'Backlund',
    description:
      'A towering Gothic bell tower, one of the landmarks of Backlund. It can be seen, along with Sodela Palace, from Townshend Street, between Empress Borough and West Borough.',
  },
  {
    id: 'earl-hall-villa',
    name: 'Earl Hall Villa',
    category: 'poi',
    cityId: 'backlund',
    coords: [360, 600],
    region: 'Backlund — Empress Borough',
    wiki: 'Backlund',
    description: 'The Backlund residence of Earl Hall and his family, in Empress Borough.',
  },
  {
    id: 'sivellaus-yard',
    name: 'Sivellaus Yard',
    aliases: ['Backlund Police Department'],
    category: 'poi',
    cityId: 'backlund',
    coords: [480, 680],
    region: 'Backlund — Empress Borough',
    wiki: 'Backlund',
    description:
      'The headquarters of the Backlund Police, on Sivellaus Street at the edge of Empress Borough, hence its nickname.',
  },
  {
    id: 'tudor-trunsoest-ruins',
    name: 'Tudor-Trunsoest Underground Ruins',
    aliases: ['Williams Street', '8 Williams Street'],
    category: 'poi',
    cityId: 'backlund',
    // Première mention au vol. 2 (ch. 258).
    revealVolume: 2,
    coords: [560, 440],
    region: 'Backlund — Williams Street, between West and Empress Boroughs',
    wiki: 'Tudor-Trunsoest Underground Ruins',
    description:
      'Williams Street is a residential street in the heart of Backlund, on the border of West and Empress Boroughs. Beneath No. 8, a mansion bought in 1349 by Millet Carter of Midseashire, lies a hall of the Tudor-Trunsoest United Empire of the Fourth Epoch: eight round columns, inverted candlesticks hanging from the dome, two high seats bearing the Tudor and Trunsoest emblems, and seven black stone doors.',
  },
  {
    id: 'royal-museum',
    name: 'Royal Museum',
    aliases: ["2 King's Avenue"],
    category: 'poi',
    cityId: 'backlund',
    coords: [700, 560],
    region: 'Backlund — West Borough',
    wiki: 'Backlund',
    description:
      "The public museum at 2 King's Avenue, in the West Borough near Cherwood. Its two floors host temporary exhibitions.",
  },
  {
    id: 'philips-department-store',
    name: "Philip's Department Store",
    category: 'poi',
    cityId: 'backlund',
    coords: [560, 300],
    region: 'Backlund — West Borough',
    wiki: 'Backlund',
    description:
      'The most exclusive department store in the kingdom, open only to members: nobles and the wealthy. The West Borough, by the Tussock, is where the richest magnates live.',
  },
  {
    id: 'intis-embassy',
    name: 'Intis Embassy',
    category: 'poi',
    cityId: 'backlund',
    coords: [790, 430],
    region: 'Backlund — West Borough',
    wiki: 'Backlund',
    description: "The office of the Intis Republic's ambassador to Loen, in the West Borough.",
  },
  {
    id: 'grimm-cemetery',
    name: 'Grimm Cemetery',
    category: 'poi',
    cityId: 'backlund',
    coords: [330, 165],
    region: 'Backlund — West Borough outskirts',
    wiki: 'Backlund',
    description:
      'A cemetery on the outskirts of the West Borough, run by the Church of the Evernight Goddess. It takes its name from nearby Grimm Garden Street.',
  },
  {
    id: 'minsk-street',
    name: 'Minsk Street',
    category: 'poi',
    cityId: 'backlund',
    coords: [960, 700],
    region: 'Backlund — Cherwood Borough',
    wiki: 'Backlund',
    description:
      'A middle-class street of terraced houses in Cherwood Borough, a district of small companies and homes near the Tussock. Rice Police Station covers the neighbourhood.',
  },
  {
    id: 'backlund-stock-exchange',
    name: 'Backlund Stock Exchange',
    category: 'poi',
    cityId: 'backlund',
    coords: [520, 1040],
    region: 'Backlund — Hillston Borough',
    wiki: 'Backlund',
    description:
      'Hillston Borough is the financial heart of the kingdom: the Stock Exchange, the Clearing House, the Futures Center, the headquarters of the seven major banks, trust funds, railway and shipping companies.',
  },
  {
    id: 'quelaag-club',
    name: 'Quelaag Club',
    category: 'poi',
    cityId: 'backlund',
    coords: [450, 1190],
    region: 'Backlund — Hillston Borough',
    wiki: 'Quelaag Club',
    description:
      'A high-end club in Hillston Borough where the middle class meets and makes connections. Joining takes the recommendation of two members and an entry fee of 50 pounds.',
  },
  {
    id: 'backlund-bridge',
    name: 'Backlund Bridge',
    category: 'poi',
    cityId: 'backlund',
    coords: [1194, 1005],
    region: 'Backlund — Backlund Bridge',
    wiki: 'Backlund',
    description:
      'The great bridge over the Tussock, the only one linking the two halves of the city; ferries and the steam metro do the rest. The area at its northern end, next to the East Borough, has the highest concentration of vagrants in Backlund.',
  },
  {
    id: 'bravehearts-bar',
    name: 'Bravehearts Bar',
    category: 'poi',
    cityId: 'backlund',
    coords: [1120, 1150],
    region: 'Backlund — Backlund Bridge',
    wiki: 'Backlund',
    description:
      'A bar behind a heavy black wooden door on Iron Grate Street, in the Bridge area. It is busiest from noon until night; people come here to hire a bodyguard or find an arms dealer or an information broker.',
  },
  {
    id: 'west-balam-dock',
    name: 'West Balam Dock',
    category: 'port',
    cityId: 'backlund',
    coords: [1095, 960],
    region: 'Backlund — Backlund Bridge',
    wiki: 'Backlund',
    description: 'The docks of the Bridge area, abandoned since 1348 and awaiting reconstruction.',
  },
  {
    id: 'east-balam-dock',
    name: 'East Balam Dock',
    category: 'port',
    cityId: 'backlund',
    coords: [1290, 1440],
    region: 'Backlund — East Borough',
    wiki: 'Backlund',
    description:
      'The docks of the East Borough, home of the Dock Union and the Workers Alliance Tavern. The East Borough is the most crowded and most dangerous part of the city: some 1.35 million people, many of them poor.',
  },
  {
    id: 'aston-cemetery',
    name: 'Aston Cemetery',
    category: 'poi',
    cityId: 'backlund',
    coords: [1420, 560],
    region: 'Backlund — South Borough outskirts',
    wiki: 'Backlund',
    description: 'A cemetery on the outskirts of the South Borough, run by the Church of the God of Steam and Machinery.',
  },

  // ───────────────────────── Plan de Tingen ─────────────────────────
  // Positions d'après la carte interactive du wiki (Map:Tingen City), sur la carte de l'édition hongkongaise.
  {
    id: 'saint-selena-cathedral',
    name: 'Saint Selena Cathedral',
    category: 'church',
    cityId: 'tingen',
    coords: [208, 757],
    region: 'Tingen — North Borough',
    wiki: 'Saint Selena Cathedral',
    description:
      'The headquarters of the Church of the Evernight Goddess in Tingen, on Red Moonlight Street. Tingen being an inland city, the Evernight Goddess is far more powerful here than the Lord of Storms.',
  },
  {
    id: 'river-and-sea-cathedral',
    name: 'River and Sea Cathedral',
    category: 'church',
    cityId: 'tingen',
    coords: [283, 984],
    region: 'Tingen — North Borough',
    wiki: 'Tingen City',
    description:
      'The church of the Lord of Storms in North Tingen.',
  },
  {
    id: 'holy-numerics-cathedral',
    name: 'Holy Numerics Cathedral',
    category: 'church',
    cityId: 'tingen',
    coords: [397, 1373],
    region: 'Tingen — eastern suburbs',
    wiki: 'Tingen City',
    description:
      'The church of the God of Steam and Machinery, in the eastern suburbs, beyond the university district.',
  },
  {
    id: 'blackthorn-security-company',
    name: 'Blackthorn Security Company',
    category: 'poi',
    cityId: 'tingen',
    coords: [210, 804],
    region: 'Tingen — North Borough',
    wiki: 'Blackthorn Security Company',
    description:
      'A security company on Zouteland Street, just behind Red Moonlight Street and Saint Selena Cathedral.',
  },
  {
    id: 'raphael-cemetery',
    name: 'Raphael Cemetery',
    category: 'poi',
    cityId: 'tingen',
    coords: [80, 653],
    region: 'Tingen — northern edge of the city',
    wiki: 'Tingen City',
    description:
      'The cemetery of Tingen, on the northern edge of the city.',
  },
  {
    id: 'tingen-railway-station',
    name: 'Tingen Steam Railway Station',
    category: 'poi',
    cityId: 'tingen',
    coords: [85, 790],
    region: 'Tingen — North Borough',
    wiki: 'Tingen City',
    description:
      'The steam railway station, on the northern edge of the city, from which trains leave for Backlund.',
  },
  {
    id: 'divination-club',
    name: 'Divination Club',
    category: 'poi',
    cityId: 'tingen',
    coords: [310, 614],
    region: 'Tingen — North Borough',
    wiki: 'Divination Club',
    description:
      'A club for divination enthusiasts on the second floor of 13 Howes Street. Members and visitors can ask for a divination, for a fee.',
  },
  {
    id: 'iron-cross-street',
    name: 'Iron Cross Street',
    aliases: ["Mr. Franky's Apartment", 'Smyrin Bakery'],
    category: 'poi',
    cityId: 'tingen',
    coords: [530, 617],
    region: 'Tingen — West Borough',
    wiki: "Mr. Franky's Apartment",
    description:
      'A working-class street of the West Borough. Mr. Franky rents out small apartments there, and old Mrs. Smyrin has sold bread, lemon cakes and Tingen biscuits at her bakery for as long as anyone can remember.',
  },
  {
    id: 'daffodil-street',
    name: 'Unit 2 Daffodil Street',
    aliases: ['Daffodil Street'],
    category: 'poi',
    cityId: 'tingen',
    coords: [482, 720],
    region: 'Tingen',
    wiki: 'Unit 2 Daffodil Street',
    description:
      'A grayish-blue terraced house with a hipped roof, rented for twelve soli a week: living room, dining room, kitchen, a cellar and two bedrooms upstairs.',
  },
  {
    id: 'civic-square',
    name: 'Civic Square',
    category: 'poi',
    cityId: 'tingen',
    coords: [421, 923],
    region: 'Tingen — Golden Indus Borough',
    wiki: 'Tingen City',
    description:
      'The central square of Tingen, from which the main avenues radiate. The City Hall, the Opera House and the City Library stand nearby.',
  },
  {
    id: 'deweyville-library',
    name: 'Deweyville Library',
    category: 'poi',
    cityId: 'tingen',
    coords: [340, 866],
    region: 'Tingen — Golden Indus Borough',
    wiki: 'Tingen City',
    description:
      'A public library donated by Sir Deweyville, whose companies (ceramics, white lead, trust) are among the largest in the city.',
  },
  {
    id: 'woods-mansion',
    name: "Wood's Mansion",
    category: 'poi',
    cityId: 'tingen',
    coords: [210, 1060],
    region: 'Tingen — North Borough',
    wiki: 'Tingen City',
    description:
      'The residence of the Wood family, in the north-east of the city.',
  },
  {
    id: 'khoy-university',
    name: 'Khoy University',
    category: 'poi',
    cityId: 'tingen',
    coords: [508, 1205],
    region: 'Tingen — University District, East Borough',
    wiki: 'Tingen City',
    description:
      'One of the two universities that earned Tingen its nickname of City of Universities, on the banks of the Khoy River. Among its faculties is a history department.',
  },
  {
    id: 'tingen-university',
    name: 'Tingen University',
    category: 'poi',
    cityId: 'tingen',
    coords: [481, 1312],
    region: 'Tingen — University District, East Borough',
    wiki: 'Tingen City',
    description:
      'The other great university of Tingen, east of Khoy University across the river.',
  },
  {
    id: 'lawson-herb-store',
    name: "Lawson's Folk Herb Store",
    category: 'poi',
    cityId: 'tingen',
    coords: [499, 1029],
    region: 'Tingen — East Borough',
    wiki: 'Tingen City',
    description:
      'A folk herb store at 18 Vlad Street, in the East Borough.',
  },
  {
    id: 'greenhill-asylum',
    name: 'Greenhill Asylum',
    category: 'poi',
    cityId: 'tingen',
    coords: [334, 431],
    region: 'Tingen — western outskirts',
    wiki: 'Tingen City',
    description:
      'The mental asylum of Tingen, on the western edge of the city, near the park.',
  },
  {
    id: 'zouteland-shooting-club',
    name: 'Zouteland Street Shooting Club',
    category: 'poi',
    cityId: 'tingen',
    coords: [276, 784],
    region: 'Tingen — North Borough',
    wiki: 'Tingen City',
    description:
      'A shooting club on Zouteland Street, a few steps from the Blackthorn Security Company.',
  },
  {
    id: 'evil-dragon-bar',
    name: 'Evil Dragon Bar',
    category: 'poi',
    cityId: 'tingen',
    coords: [698, 937],
    region: 'Tingen — Docks District',
    wiki: 'Tingen City',
    description:
      'A bar in the docks district, by the Tussock.',
  },
];

export const locationById = new Map(LOTM_LOCATIONS.map((l) => [l.id, l]));
