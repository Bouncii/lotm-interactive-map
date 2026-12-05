import type { CityMap } from './types';

/**
 * Plans de ville. Une ville listée ici devient cliquable depuis la carte du monde
 * et ouvre son plan ; les lieux de lotmLocations.ts avec `cityId: '<id>'` y sont placés.
 *
 * Pour ajouter un plan : déposez l'image dans public/maps/cities/, ajoutez une entrée
 * ci-dessous avec ses dimensions en pixels, puis placez vos lieux avec `cityId`.
 * Les plans fournis sont schématiques : la disposition des quartiers suit ce que le
 * roman en dit quand c'est connu, et reste indicative sinon.
 */
export const CITY_MAPS: CityMap[] = [
  {
    cityId: 'tingen',
    imageUrl: '/maps/cities/tingen.svg',
    width: 1600,
    height: 1100,
    labels: [
      { id: 't-north', name: 'Quartier Nord', kind: 'district', volume: 1, coords: [150, 560] },
      { id: 't-west', name: 'Quartier Ouest', kind: 'district', volume: 1, coords: [480, 230] },
      { id: 't-golden', name: "Quartier de l'Indus Doré", kind: 'district', volume: 1, coords: [400, 560] },
      { id: 't-east', name: 'Quartier Est', kind: 'district', volume: 1, coords: [430, 1220] },
      { id: 't-dock', name: 'Quartier des Docks', kind: 'district', volume: 1, coords: [640, 1000] },
      { id: 't-south', name: 'Quartier Sud', kind: 'district', volume: 1, coords: [820, 760] },
      { id: 't-univ', name: 'Quartier Universitaire', kind: 'district', volume: 1, coords: [780, 330] },
      { id: 't-suburbs', name: 'Faubourgs', kind: 'district', volume: 1, coords: [1030, 1250] },
      { id: 't-river', name: 'La Tussock', kind: 'sea', volume: 1, coords: [300, 905] },
    ],
  },
  {
    cityId: 'backlund',
    imageUrl: '/maps/cities/backlund.svg',
    width: 1800,
    height: 1200,
    labels: [
      { id: 'b-empress', name: "Quartier de l'Impératrice", kind: 'district', volume: 1, coords: [230, 380] },
      { id: 'b-hillston', name: 'Hillston', kind: 'district', volume: 2, coords: [220, 860] },
      { id: 'b-cherwood', name: 'Cherwood', kind: 'district', volume: 2, coords: [240, 1300] },
      { id: 'b-stgeorge', name: 'Saint-Georges', kind: 'district', volume: 2, coords: [500, 230] },
      { id: 'b-north', name: 'Quartier Nord', kind: 'district', volume: 2, coords: [90, 1050] },
      { id: 'b-west', name: 'Quartier Ouest', kind: 'district', volume: 2, coords: [720, 160] },
      { id: 'b-east', name: 'East Borough', kind: 'district', volume: 2, coords: [520, 1560] },
      { id: 'b-south', name: 'Quartier Sud', kind: 'district', volume: 2, coords: [950, 900] },
      { id: 'b-river', name: 'La Tussock', kind: 'sea', volume: 1, coords: [690, 760] },
    ],
  },
];

export const cityMapById = new Map(CITY_MAPS.map((c) => [c.cityId, c]));
