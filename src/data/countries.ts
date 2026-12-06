import shapes from './country-shapes.json';

/**
 * Pays du continent Nord et continents entiers, cliquables sur la carte du monde. Les contours
 * viennent de src/data/country-shapes.json (écrit par `npm run generate:map`), avec le même `id`.
 *
 * Descriptions d'après le wiki LotM : géographie, politique et culture, sans événements
 * (guerres, intrigue) ni rien qui dévoile le mysticisme.
 */
export interface CountryInfo {
  id: string;
  name: string;
  /** Pays (par défaut) ou continent entier (Terre abandonnée des dieux, continent Sud). */
  kind?: 'country' | 'continent';
  aliases?: string[];
  capital?: string;
  /** Titre de la page du wiki LotM. */
  wiki: string;
  /** Paragraphes séparés par `\n\n`. */
  description: string;
}

export const COUNTRIES: CountryInfo[] = [
  {
    id: 'loen',
    name: 'Loen Kingdom',
    aliases: ['Loen'],
    capital: 'Backlund',
    wiki: 'Loen Kingdom',
    description:
      'One of the great powers of the Northern Continent, in its east. The kingdom was founded by the Augustus family in the Fourth Epoch, after the fall of the Trunsoest Empire, and its industry and economy are among the strongest in the world.\n\nThe king reigns alongside a Prime Minister and a Parliament made of the House of Lords and the House of Commons. Every year, from June to the New Year, the nobility gathers in Backlund for the social season of banquets, balls and salons. The currency is the gold pound, worth 20 soli; one soli is worth 12 pence.\n\nThree churches share the faithful: the Church of the Evernight Goddess, the Church of the Lord of Storms and the Church of the God of Steam and Machinery. The kingdom is bordered by the Midseashire and the Feysac Empire to the north, beyond the Amantha Mountains; by the Sonia Sea to the east; by Desi Bay and the Berserk Sea to the south; by Lenburg to the south-west; and by the Intis Republic to the west, beyond the Hornacis Mountains. Its longest river, the Tussock, flows from the Mirminsk mountain past Tingen and Backlund to the sea near Pritz Harbor.',
  },
  {
    id: 'intis',
    name: 'Intis Republic',
    aliases: ['Intis'],
    capital: 'Trier',
    wiki: 'Intis Republic',
    description:
      'The great power of the west of the Northern Continent. Founded as the Intis Kingdom by the Sauron family in the Fourth Epoch, it was overthrown by Roselle Gustav and, after several changes of regime, became a parliamentary republic.\n\nThe National Convention, with more than 300 members, holds legislative power, votes the budget and appoints the president, the prime minister and the ministers. The Sauron family still leads the former nobles who sit in it. The currency is the verl d’or, worth 100 coppets.\n\nThe Church of the Eternal Blazing Sun and the Church of the God of Steam and Machinery are its two main religions. In Intis, cafés are where riots are born, conspiracies are hatched and novels are written; everyone, from members of parliament to professors, goes there to debate. The republic is bordered by the Fog Sea to the west, the Feysac Empire to the north, the Loen Kingdom to the east beyond the Hornacis Mountains, and Feynapotter, Lenburg and Masin to the south. Its first colony was the Fog Sea Archipelago.',
  },
  {
    id: 'feysac',
    name: 'Feysac Empire',
    aliases: ['Feysac'],
    capital: 'St. Millom',
    wiki: 'Feysac Empire',
    description:
      'A powerful empire in the north of the Northern Continent, founded as the Feysac Kingdom by the Einhorn family in the Fourth Epoch, after the fall of the Trunsoest Empire. Its people speak Feysac, worship the God of Combat, the only religion allowed to preach there, and like to claim that they descend from giants.\n\nThe climate is one of long autumns and winters. Skiing, sightseeing and seal hunting attract visitors, the hunt for polar bears and sea lions is a traditional festival, and the empire is famous for its coats and winter clothing. Loen nobles mockingly call Feysacians “northern barbarians”.\n\nThe Amantha Mountains separate the empire from the Loen Kingdom. It holds the Gargas Archipelago and Sonia Island in the Sonia Sea, and lands on the north-west shore of the Midseashire.',
  },
  {
    id: 'feynapotter',
    name: 'Feynapotter Kingdom',
    aliases: ['Feynapotter'],
    capital: 'Feynapotter City',
    wiki: 'Feynapotter Kingdom',
    description:
      'A kingdom in the south of the Northern Continent, founded by the Castiya family after the fall of the Trunsoest Empire. The Church of the Earth Mother is its only main religion.\n\nFeynapotterians are known for a romantic culture centred on love, which holds women in high regard. They also value family and children, and lean towards settled family life.\n\nThe kingdom is bordered by the Intis Republic to the north, beyond the Pyraez Mountains, by Segar to the north-east and Lenburg to the north-west, by Masin and the Fog Sea to the west, and by Desi Bay to the south-east, two-thirds of which belong to Loen. Lenburg, Masin and Segar were once part of the kingdom.',
  },
  {
    id: 'lenburg',
    name: 'Lenburg',
    capital: 'Azshara',
    wiki: 'Lenburg',
    description:
      'A small country in the south of the Northern Continent, between the Central Highlands and the Loen Kingdom, once part of the Feynapotter Kingdom. Lenburg has no royal family: the Church of the God of Knowledge and Wisdom is its only religion and holds firm control over the country.\n\nKnowledge is the most precious thing in Lenburg, and citizens go through exams and evaluations their whole lives. Lenburgers favour light-coloured clothes and brass accessories, speak a language close to the Highlander tongue of Feynapotter, and learn ancient Feysac at school.',
  },
  {
    id: 'masin',
    name: 'Masin',
    wiki: 'Masin',
    description:
      'A small country in the south of the Northern Continent, south of the Intis Republic, once part of the Feynapotter Kingdom like Lenburg and Segar. Its people believe in the God of Knowledge and Wisdom.',
  },
  {
    id: 'segar',
    name: 'Segar',
    wiki: 'Segar',
    description:
      'A small country in the south of the Northern Continent, on the Fog Sea coast, once part of the Feynapotter Kingdom like Lenburg and Masin. Its people believe in the God of Knowledge and Wisdom.',
  },

  // Continents entiers. La Terre abandonnée des dieux n'est cliquable qu'une fois le brouillard
  // levé (voir src/lib/fog.ts). Le continent Sud n'a pas de frontière intérieure : West Balam
  // et East Balam ne sont décrits que dans sa fiche.
  {
    id: 'south-continent',
    kind: 'continent',
    name: 'Southern Continent',
    aliases: ['Balam', 'West Balam', 'East Balam', 'Balam Empire'],
    wiki: 'Southern Continent',
    description:
      'The continent south of the Berserk Sea, once ruled as a whole by the Balam Empire. When the empire fell in the Fourth Epoch, it split into West Balam and East Balam, and the powers of the Northern Continent have been colonising it ever since.\n\nEast Balam is a colony of the Loen Kingdom, which has long fought the Feysac Empire over it; many Loen soldiers have served there. West Balam is a patchwork in constant civil war: cities run by Loen, valleys owned by the Intis Republic, native generals backed by Loen and tribes that follow Intis, and independent states that survive by keeping the two powers balanced. Behind the scenes, the Feysac Empire also holds many generals and tribal chiefs.\n\nThe colonists brought the Orthodox Churches, which now dominate, and their languages, Loenese and Intisian, alongside the native Dutanese. Yet the old Balam customs live on: the Balam once worshipped Death, coffins are a common means of transport, and adults prepare their own coffin in advance. After a burial, some families keep a bone of the deceased at home, the skull above all, as a sign that the dead stay with the living. In East Balam, people of standing wear white feathers, the mark of the feathered serpent of Death.',
  },
  {
    id: 'forsaken-land',
    kind: 'continent',
    name: 'Forsaken Land of the Gods',
    aliases: ['Eastern Continent', 'Forsaken Land'],
    wiki: 'Forsaken Land of the Gods',
    description:
      'A continent at the far east of the world, also called the Eastern Continent. The Sea of Ruins cuts it off from the rest of the world, and the only known way in passes through the shadow of the Giant King’s Court, in the dream world of that sea.\n\nLightning clouds fill its dark sky: the only way to tell day from night is how often the lightning strikes. Darkness itself is the greatest danger there. People vanish in it and living beings degenerate into monsters, so light must be kept at all times. The land is rich in Beyonder materials that are rare elsewhere, and in lost history.\n\nFewer than ten human settlements remain; the best known are the City of Silver and Moon City. At its eastern end, a gray fog covering sky and earth forms a barrier that no living creature can cross.',
  },
];

export const countryById = new Map(COUNTRIES.map((c) => [c.id, c]));

/** « Country » ou « Continent », pour les fiches, les infobulles et la recherche. */
export const countryKindLabel = (c: CountryInfo) => (c.kind === 'continent' ? 'Continent' : 'Country');

/**
 * Un pays partage l'espace des clés avec les lieux (sélection, événements, images) sous la
 * forme `country:<id>`.
 */
const COUNTRY_PREFIX = 'country:';
export const countryKey = (id: string) => COUNTRY_PREFIX + id;
/** Pays désigné par une clé, ou undefined si la clé désigne un lieu. */
export const countryFromKey = (key: string | null) =>
  key?.startsWith(COUNTRY_PREFIX) ? countryById.get(key.slice(COUNTRY_PREFIX.length)) : undefined;

/** Contour cliquable d'un pays ou d'un continent : anneaux de points [x, y] en pixels de la carte du monde. */
export interface CountryShape {
  id: string;
  rings: [number, number][][];
}

export const COUNTRY_SHAPES = shapes as CountryShape[];
