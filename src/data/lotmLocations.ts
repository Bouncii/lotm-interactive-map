/**
 * ============================================================================
 *  LIEUX DE LA CARTE (géographie uniquement)
 * ============================================================================
 *
 *  Pour AJOUTER un lieu, copiez ce modèle à la fin du tableau LOTM_LOCATIONS :
 *
 *    {
 *      id: 'mon-lieu',                      // unique, en kebab-case
 *      name: 'Mon Lieu',
 *      category: 'city',                    // capital | city | sea
 *      // cityId: 'tingen',                // optionnel : place le lieu sur le plan de cette ville
 *      coords: [724, 2624],                 // [y, x] en pixels sur l'image, origine en haut à gauche
 *      region: 'Royaume de Loen',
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
    aliases: ['Capitale de Loen'],
    category: 'capital',
    coords: [785, 2645],
    region: 'Royaume de Loen — capitale',
    description:
      'Capitale du Royaume de Loen, sur la Tussock, en aval de Tingen, non loin de la côte est. Métropole industrielle noyée de fumée, divisée en nombreux quartiers.',
  },
  {
    id: 'trier',
    name: 'Trier',
    aliases: ['Capitale d’Intis'],
    category: 'capital',
    coords: [734, 2276],
    region: "République d'Intis — capitale",
    description:
      "Capitale de la République d'Intis, au confluent de la Srenzo, de la Ryan et d'un affluent descendu des monts Herancis.",
  },
  {
    id: 'st-millom',
    name: 'Saint-Millom',
    aliases: ['St. Millom', 'Empire de Feysac', 'Feysac'],
    category: 'capital',
    coords: [434, 2399],
    region: 'Empire de Feysac — capitale',
    description:
      "Capitale de l'Empire de Feysac, au nord du Continent Nord. L'empire, au climat rude, s'étend des monts Antal à l'ouest jusqu'aux Plaines de la Nuit Éternelle au nord, et borde le golfe de Midseashire au sud.",
  },
  {
    id: 'feynapotter-city',
    name: 'Feynapotter',
    aliases: ['Feynapotter City', 'Royaume de Feynapotter'],
    category: 'capital',
    coords: [908, 2407],
    region: 'Royaume de Feynapotter — capitale',
    description:
      'Capitale du Royaume de Feynapotter, au sud du Continent Nord. Au nord du royaume s’élèvent les Hauts Plateaux Centraux ; à l’est s’ouvre la Baie de Desi.',
  },
  {
    id: 'azshara',
    name: 'Azshara',
    category: 'capital',
    coords: [745, 2465],
    region: 'Lenburg — capitale',
    description:
      'Capitale de Lenburg, petit pays entre les Hauts Plateaux Centraux et le Royaume de Loen. Elle est marquée d’une étoile sur la carte détaillée.',
  },

  // ───────────────────────── Royaume de Loen ─────────────────────────
  {
    id: 'tingen',
    name: 'Tingen',
    aliases: ['Tingen City', 'Ville de Tingen'],
    category: 'city',
    coords: [724, 2624],
    region: "Royaume de Loen — comté d'Awwa",
    description:
      "Ville du nord du Royaume de Loen, au climat frais, dans le comté d'Awwa. Elle est bâtie au confluent de la Khoy et de la Tussock, qui descend jusqu'à Backlund. C'est la deuxième ville universitaire du royaume après la capitale.",
  },
  {
    id: 'constant-city',
    name: 'Constant',
    aliases: ['Constant City'],
    category: 'city',
    coords: [685, 2503],
    region: 'Royaume de Loen — comté de Midseashire',
    description: 'Ville du comté de Midseashire, à l’ouest de Tingen, à laquelle une route la relie.',
  },
  {
    id: 'stoen-city',
    name: 'Stoen',
    aliases: ['Stoen City'],
    category: 'city',
    coords: [700, 2668],
    region: "Royaume de Loen — comté d'East Chester",
    description: "Ville du comté d'East Chester, au nord-est de Tingen, sur la route d'Enmat.",
  },
  {
    id: 'enmat-harbor',
    name: "Port d'Enmat",
    aliases: ['Enmat Harbor'],
    category: 'city',
    coords: [724, 2699],
    region: "Royaume de Loen — côte est, à l'est de Tingen",
    description:
      "Port marchand situé à l'est de Tingen. Une route maritime le relie à Pritz, d'où l'on gagne Backlund.",
  },
  {
    id: 'pritz-harbor',
    name: 'Port de Pritz',
    aliases: ['Pritz Harbor', 'Île du Chêne', 'Oak Island'],
    category: 'city',
    coords: [814, 2670],
    region: 'Royaume de Loen — côte est',
    description:
      'Grand port de Loen, au sud-est de la capitale, près de l’embouchure de la Tussock, ouvert sur la Mer de Sonia. Au large se trouve l’île du Chêne (Oak Island).',
  },
  {
    id: 'rolls-harbor',
    name: 'Port de Rolls',
    aliases: ['Rolls Harbor'],
    category: 'city',
    coords: [557, 2703],
    region: 'Royaume de Loen — côte nord-est',
    description: 'Port de la côte nord-est, au-delà de la chaîne d’Amantha, face à l’île de Sonia.',
  },
  {
    id: 'belden',
    name: 'Belden',
    category: 'city',
    coords: [737, 2538],
    region: 'Royaume de Loen — comté de Sivellaus',
    description: 'Ville de l’ouest du royaume, entre Constant et la frontière de Lenburg (carte détaillée).',
  },
  {
    id: 'conant-city',
    name: 'Conant',
    aliases: ['Conant City'],
    category: 'city',
    coords: [901, 2587],
    region: 'Royaume de Loen — comté de Desi',
    description: 'Ville du comté de Desi, au fond de la Baie de Desi, dans le sud du royaume.',
  },
  {
    id: 'damir-harbor',
    name: 'Port de Damir',
    aliases: ['Damir Harbor', 'Île de Damir', 'Damir Island'],
    category: 'city',
    coords: [891, 2707],
    region: 'Mer de Sonia — île de Damir',
    description: 'Port de l’île de Damir, au sud-est de Backlund, voisine de l’île de Bansy.',
  },
  {
    id: 'bansy-harbor',
    name: 'Port de Bansy',
    aliases: ['Bansy Harbor', 'Île de Bansy'],
    category: 'city',
    coords: [910, 2748],
    region: 'Mer de Sonia — île de Bansy',
    description:
      'Petite ville portuaire sur une île de la Mer de Sonia, au sud-est de Backlund, voisine de l’île de Damir. On y trouve le Musée météorologique.',
  },
  {
    id: 'tiana-port',
    name: 'Port de Tiana',
    aliases: ['Tiana Port', 'Île de Tiana', 'Tiana Island'],
    category: 'city',
    coords: [981, 2800],
    region: 'Mer de Sonia — île de Tiana',
    description: 'Port de l’île de Tiana, à l’ouest de l’archipel de Rorsted.',
  },
  {
    id: 'eskelson-harbor',
    name: "Port d'Eskelson",
    aliases: ['Eskelson Harbor', "Île d'Eskelson", 'Eskelson Island'],
    category: 'city',
    coords: [1008, 2532],
    region: 'Baie de Desi — île d’Eskelson',
    description: 'Port d’une île à l’entrée de la Baie de Desi, au sud de Conant.',
  },
  {
    id: 'halman-harbor',
    name: 'Port de Halman',
    aliases: ['Halman Harbor', 'Île de Halman', 'Halman Island'],
    category: 'city',
    coords: [1132, 2516],
    region: 'Mer de Berserk — île de Halman',
    description: 'Port d’une petite île de la Mer de Berserk, au sud de la Baie de Desi.',
  },

  // ───────────────────────── Le reste du Continent Nord ─────────────────────────
  {
    id: 'indaw-harbor',
    name: "Port d'Indaw",
    aliases: ['Indaw Harbor'],
    category: 'city',
    coords: [507, 2472],
    region: 'Empire de Feysac — golfe de Midseashire',
    description: 'Port du Feysac au fond du golfe de Midseashire, au sud-est de Saint-Millom.',
  },
  {
    id: 'bayman',
    name: 'Bayman',
    category: 'city',
    coords: [662, 2249],
    region: "République d'Intis",
    description: 'Ville du nord de l’Intis, près des sources de la Srenzo, au nord-ouest de Trier.',
  },
  {
    id: 'tilisi',
    name: 'Tilisi',
    category: 'city',
    coords: [640, 2372],
    region: "République d'Intis — golfe de Midseashire",
    description: 'Ville au bord sud du golfe de Midseashire, au pied des monts Herancis (carte détaillée).',
  },
  {
    id: 'seville-city',
    name: 'Séville',
    aliases: ['Seville City'],
    category: 'city',
    coords: [966, 2493],
    region: 'Royaume de Feynapotter — Baie de Desi',
    description: 'Ville de la côte est du Feynapotter, sur la Baie de Desi.',
  },
  {
    id: 'poto-harbor',
    name: 'Port de Poto',
    aliases: ['Poto Harbor'],
    category: 'city',
    coords: [1119, 2420],
    region: 'Mer de Berserk',
    description: 'Port d’une petite île de la Mer de Berserk, au sud du Feynapotter.',
  },

  // ───────────────────────── Mer de Sonia ─────────────────────────
  {
    id: 'galagos',
    name: 'Galagos',
    category: 'city',
    coords: [1003, 2909],
    region: 'Archipel de Rorsted',
    description: 'Ville de l’archipel de Rorsted, à l’ouest de Bayam.',
  },
  {
    id: 'symeem-harbor',
    name: 'Port de Symeem',
    aliases: ['Symeem Harbor', 'Île de Symeem', 'Symeem Island'],
    category: 'city',
    coords: [986, 3004],
    region: 'Archipel de Rorsted — île de Symeem',
    description: 'Port de l’île de Symeem, à l’est de Bayam.',
  },
  {
    id: 'dilynius-harbor',
    name: 'Port de Dilynius',
    aliases: ['Dilynius Harbor', 'Île de Dilynius', 'Dilynius Island'],
    category: 'city',
    coords: [1068, 2888],
    region: 'Archipel de Rorsted — île de Dilynius',
    description: 'Port de l’île de Dilynius, au sud de l’archipel de Rorsted.',
  },
  {
    id: 'oravi-port',
    name: "Port d'Oravi",
    aliases: ['Oravi Port', "Île d'Oravi", 'Oravi Island'],
    category: 'city',
    coords: [945, 3100],
    region: 'Mer de Sonia — île d’Oravi',
    description: "Port de l'île d'Oravi, à l'est de l'archipel de Rorsted.",
  },
  {
    id: 'toscarter-harbor',
    name: 'Port de Toscarter',
    aliases: ['Toscarter Harbor', 'Île de Toscarter', 'Toscarter Island'],
    category: 'city',
    coords: [940, 3269],
    region: 'Mer de Sonia — île de Toscarter',
    description: 'Port de l’île de Toscarter, à l’est de la Mer de Sonia, au bord de la Mer des Ruines.',
  },
  {
    id: 'waypoint-harbor',
    name: 'Port de Waypoint',
    aliases: ['Waypoint Island', 'Île de Waypoint'],
    category: 'city',
    coords: [1152, 2718],
    region: 'Mer de Berserk — île de Waypoint',
    description: 'Port de l’île de Waypoint, étape au milieu de la Mer de Berserk, sur la route du Continent Sud.',
  },

  // ───────────────────────── Continent Sud ─────────────────────────
  {
    id: 'behrens-harbor',
    name: 'Port de Behrens',
    aliases: ['Behrens Harbor'],
    category: 'city',
    coords: [1315, 2698],
    region: 'Balam occidental — État du Nord',
    description: 'Port de la côte nord du Continent Sud, à l’ouest de la baie de Caesar.',
  },
  {
    id: 'cookawa-city',
    name: 'Cookawa',
    aliases: ['Cookawa City'],
    category: 'city',
    coords: [1383, 2652],
    region: 'Balam occidental — État du Nord',
    description: 'Ville de l’État du Nord, au sud de Behrens, au nord des Hautes Terres de l’Étoile.',
  },
  {
    id: 'caesar-harbor',
    name: 'Port de Caesar',
    aliases: ['Caesar Harbor'],
    category: 'city',
    coords: [1389, 2741],
    region: 'Balam — baie de Caesar',
    description: 'Port au fond de la baie de Caesar, où débouche le fleuve de la Vallée de Paz.',
  },
  {
    id: 'kolain-city',
    name: 'Kolain',
    aliases: ['Kolain City'],
    category: 'city',
    coords: [1315, 2876],
    region: 'Balam oriental',
    description: 'Ville de la pointe nord du Balam oriental, à l’est de la baie de Caesar.',
  },
  {
    id: 'ttniks-city',
    name: 'Ttniks',
    aliases: ['Ttniks City'],
    category: 'city',
    coords: [1357, 2854],
    region: 'Balam oriental',
    description: 'Ville du Balam oriental, au sud de Kolain.',
  },
  {
    id: 'konotop',
    name: 'Konotop',
    category: 'city',
    coords: [1360, 3042],
    region: 'Balam oriental — côte nord-est',
    description: 'Ville de la côte nord-est du Continent Sud.',
  },
  {
    id: 'alethe',
    name: 'Alethe',
    category: 'city',
    coords: [1421, 3048],
    region: 'Balam oriental — côte est',
    description: 'Ville de la côte est du Balam oriental, au sud de Konotop.',
  },
  {
    id: 'faoltec-city',
    name: 'Faoltec',
    aliases: ['Faoltec City'],
    category: 'city',
    coords: [1556, 2966],
    region: 'Balam oriental — comté de North Olite',
    description: 'Ville du Balam oriental, au sud des Forêts Primitives (carte détaillée).',
  },

  // ─────────────── Cités des îles et des Terres Abandonnées des Dieux ───────────────
  {
    id: 'bayam',
    name: 'Bayam',
    aliases: ['Cité de la Générosité', 'City of Generosity', 'Île de la Montagne Bleue', 'Blue Mountain Island'],
    category: 'city',
    coords: [1006, 2944],
    region: 'Archipel de Rorsted — île de la Montagne Bleue',
    description:
      "Ville principale de l'archipel de Rorsted, surnommée la Cité de la Générosité, sur l'île de la Montagne Bleue.",
  },
  {
    id: 'nas',
    name: 'Nas',
    aliases: ['Cité Blanche', 'City of White'],
    category: 'city',
    coords: [819, 3306],
    region: 'Archipel de Gargas',
    description: "Ville principale de l'archipel de Gargas, à l'est de la Mer de Sonia, surnommée la Cité Blanche.",
  },
  {
    id: 'nois-city',
    name: 'Nois',
    aliases: ['Nois City'],
    category: 'city',
    coords: [561, 3844],
    region: "Terres Abandonnées des Dieux — Nation de l'Or",
    description: "Cité de la Nation de l'Or, dans l'ouest des Terres Abandonnées des Dieux.",
  },
  {
    id: 'city-of-silver',
    name: "Cité d'Argent",
    aliases: ['City of Silver', 'Silver City'],
    category: 'city',
    coords: [740, 3915],
    region: "Terres Abandonnées des Dieux — Royaume d'Argent",
    description: "Cité du Royaume d'Argent, dans l'ouest des Terres Abandonnées des Dieux, au sud-est de Nois.",
  },
  {
    id: 'moon-city',
    name: 'Cité de la Lune',
    aliases: ['Moon City'],
    category: 'city',
    coords: [679, 4812],
    region: 'Terres Abandonnées des Dieux — confins orientaux',
    description: 'Cité à l’extrémité est des Terres Abandonnées des Dieux, au bord des terres inexplorées.',
  },

  // ───────────────────────── Mers & îles ─────────────────────────
  {
    id: 'sonia-sea',
    name: 'Mer de Sonia',
    aliases: ['Sonia Sea'],
    category: 'sea',
    coords: [640, 3150],
    region: 'À l’est du Continent Nord',
    description:
      'Mer qui s’étend à l’est du Continent Nord, au large de Loen. Elle compte l’île de Sonia, Pasu, Bansy, l’archipel de Rorsted, Oravi et l’archipel de Gargas. Plus à l’est s’ouvre la Mer des Ruines.',
  },
  {
    id: 'sonia-island',
    name: 'Île de Sonia',
    aliases: ['Sonia Island'],
    category: 'sea',
    coords: [499, 2869],
    region: 'Mer de Sonia',
    description: 'Grande île montagneuse au nord-est du Royaume de Loen, qui a donné son nom à la Mer de Sonia.',
  },
  {
    id: 'pasu-island',
    name: 'Île de Pasu',
    aliases: ['Pasu Island'],
    category: 'sea',
    coords: [786, 2852],
    region: 'Mer de Sonia, au large de Backlund',
    description: 'Île de la Mer de Sonia, à l’est de Backlund.',
  },
  {
    id: 'dinos-island',
    name: 'Île de Dinos',
    aliases: ['Dinos Island'],
    category: 'sea',
    coords: [848, 3089],
    region: 'Mer de Sonia',
    description: 'Île de la Mer de Sonia, entre Pasu et l’archipel de Gargas.',
  },
  {
    id: 'rorsted-archipelago',
    name: 'Archipel de Rorsted',
    aliases: ['Rorsted Archipelago', 'Archipel des Épices', 'Spice Archipelago'],
    category: 'sea',
    coords: [950, 2985],
    region: 'Mer de Sonia',
    description:
      'Archipel de la Mer de Sonia, aussi appelé archipel des Épices. Son île principale, l’île de la Montagne Bleue, abrite Bayam ; on y trouve aussi Galagos, Symeem, Dilynius et l’île Longtail.',
  },
  {
    id: 'longtail-island',
    name: 'Île Longtail',
    aliases: ['Longtail Island'],
    category: 'sea',
    coords: [1033, 2904],
    region: 'Archipel de Rorsted',
    description: 'Petite île de l’archipel de Rorsted, au sud-ouest de l’île de la Montagne Bleue.',
  },
  {
    id: 'berserk-sea',
    name: 'Mer de Berserk',
    aliases: ['Berserk Sea'],
    category: 'sea',
    coords: [1237, 2572],
    region: 'Entre le Continent Nord et le Continent Sud',
    description:
      'Mer qui sépare le Continent Nord du Continent Sud, réputée pour ses tempêtes soudaines. Quelques îles la jalonnent, comme Waypoint, Halman, Poto et Theros.',
  },
  {
    id: 'theros-island',
    name: 'Île de Theros',
    aliases: ['Theros Island'],
    category: 'sea',
    coords: [1087, 2262],
    region: 'Mer de Berserk, au sud-ouest du Feynapotter',
    description: 'Île isolée à l’ouest de la Mer de Berserk, au sud de la côte du Feynapotter.',
  },
  {
    id: 'primitive-island',
    name: 'Île Primitive',
    aliases: ['Primitive Island'],
    category: 'sea',
    coords: [869, 1394],
    region: 'Mer des Brumes',
    description: 'Île isolée au milieu de la Mer des Brumes, à l’ouest du Continent Nord, entourée de deux îlots.',
  },
  {
    id: 'la-cha-island',
    name: 'Île de La Cha',
    aliases: ['La Cha Island', 'Emerald Island', "Île d'Émeraude"],
    category: 'sea',
    coords: [1301, 1870],
    region: 'Mer des Brumes, au sud de l’archipel d’Aurak',
    description:
      'Petite île au sud de la Mer des Brumes, à l’ouest de la Mer de Berserk. La carte détaillée y inscrit aussi le nom d’Emerald Island.',
  },
];
