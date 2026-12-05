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
 *      category: 'city',                    // city | sea
 *      // cityId: 'tingen',                // optionnel : place le lieu sur le plan de cette ville
 *      coords: [724, 2624],                 // [y, x] en pixels sur l'image, origine en haut à gauche
 *      region: 'Royaume de Loen',
 *      description: '…',
 *    },
 *
 *  Coordonnées : la carte du monde fait 5000 × 2570 px (voir src/config/map.ts).
 *  Astuce : en mode développement, Alt+clic sur la carte copie les coordonnées [y, x]
 *  du point cliqué dans le presse-papiers.
 * ============================================================================
 */
import type { LotmLocation } from './types';

export const LOTM_LOCATIONS: LotmLocation[] = [
  // ───────────────────────── Royaume de Loen ─────────────────────────
  {
    id: 'tingen',
    name: 'Tingen',
    aliases: ['Tingen City', 'Ville de Tingen'],
    category: 'city',
    coords: [724, 2624],
    region: "Royaume de Loen — comté d'Awwa",
    description:
      "Ville du nord du Royaume de Loen, au climat frais, dans le comté d'Awwa. Traversée par la Tussock, qui descend jusqu'à Backlund, c'est la deuxième ville universitaire du royaume après la capitale.",
  },
  {
    id: 'backlund',
    name: 'Backlund',
    aliases: ['Capitale de Loen'],
    category: 'city',
    coords: [785, 2645],
    region: 'Royaume de Loen — capitale',
    description:
      'Capitale du Royaume de Loen, sur la Tussock, en aval de Tingen, non loin de la côte est. Métropole industrielle noyée de fumée, divisée en nombreux quartiers.',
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
      'Grand port de Loen, au sud-est de la capitale, ouvert sur la Mer de Sonia. Au large se trouve l’île du Chêne (Oak Island).',
  },

  // ───────────────────────── Le reste du Continent Nord ─────────────────────────
  {
    id: 'trier',
    name: 'Trier',
    aliases: ['Capitale d’Intis'],
    category: 'city',
    coords: [734, 2276],
    region: "République d'Intis — capitale",
    description:
      "Capitale de la République d'Intis, dans l'ouest du Continent Nord, entre les monts Herancis au nord-est et les côtes de la Mer des Brumes à l'ouest.",
  },
  {
    id: 'st-millom',
    name: 'Saint-Millom',
    aliases: ['St. Millom', 'Empire de Feysac', 'Feysac'],
    category: 'city',
    coords: [434, 2399],
    region: 'Empire de Feysac — capitale',
    description:
      "Capitale de l'Empire de Feysac, au nord du Continent Nord. L'empire, au climat rude, s'étend des monts Antal à l'ouest jusqu'aux Plaines de la Nuit Éternelle au nord, et borde le golfe de Midseashire au sud.",
  },
  {
    id: 'feynapotter-city',
    name: 'Feynapotter',
    aliases: ['Feynapotter City', 'Royaume de Feynapotter'],
    category: 'city',
    coords: [908, 2407],
    region: 'Royaume de Feynapotter — capitale',
    description:
      'Capitale du Royaume de Feynapotter, au sud du Continent Nord. Au nord du royaume s’élèvent les Hauts Plateaux Centraux ; à l’est s’ouvre la Baie de Desi.',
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
    id: 'bansy-harbor',
    name: 'Port de Bansy',
    aliases: ['Bansy Harbor', 'Île de Bansy'],
    category: 'city',
    coords: [910, 2748],
    region: 'Mer de Sonia',
    description:
      'Petite ville portuaire sur une île de la Mer de Sonia, au sud-est de Backlund, voisine de l’île de Damir.',
  },
  {
    id: 'rorsted-archipelago',
    name: 'Archipel de Rorsted',
    aliases: ['Rorsted Archipelago', 'Archipel des Épices', 'Île de la Montagne Bleue', 'Blue Mountain Island'],
    category: 'sea',
    coords: [950, 2985],
    region: 'Mer de Sonia',
    description:
      'Archipel de la Mer de Sonia, aussi appelé archipel des Épices. Son île principale, l’île de la Montagne Bleue, abrite Bayam ; on y trouve aussi Galagos et Symeem.',
  },
  {
    id: 'bayam',
    name: 'Bayam',
    category: 'city',
    coords: [1005, 2944],
    region: 'Mer de Sonia — île de la Montagne Bleue',
    description: "Ville principale de l'île de la Montagne Bleue, dans l'archipel de Rorsted.",
  },
  {
    id: 'oravi-island',
    name: "Île d'Oravi",
    aliases: ['Oravi Island', 'Oravi Port'],
    category: 'sea',
    coords: [945, 3100],
    region: 'Mer de Sonia',
    description: "Île de la Mer de Sonia, à l'est de l'archipel de Rorsted, avec le port d'Oravi.",
  },
  {
    id: 'berserk-sea',
    name: 'Mer de Berserk',
    aliases: ['Berserk Sea'],
    category: 'sea',
    coords: [1237, 2572],
    region: 'Entre le Continent Nord et le Continent Sud',
    description:
      'Mer qui sépare le Continent Nord du Continent Sud, réputée pour ses tempêtes soudaines. Quelques îles la jalonnent, comme Waypoint et Theros.',
  },
];
