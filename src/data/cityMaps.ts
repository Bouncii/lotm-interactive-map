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
    // Plan redessiné d'après la carte de Tingen de l'édition hongkongaise (1349).
    width: 1600,
    height: 1129,
    labels: [
      { id: 't-north', name: 'North District', kind: 'district', coords: [200, 800] },
      { id: 't-west', name: 'West District', kind: 'district', coords: [488, 608] },
      { id: 't-golden', name: 'Golden Indus District', kind: 'district', coords: [376, 960] },
      { id: 't-east', name: 'East District', kind: 'district', coords: [300, 1110] },
      { id: 't-south', name: 'South District', kind: 'district', coords: [592, 912] },
      { id: 't-dock', name: 'Docks District', kind: 'district', coords: [720, 896] },
      { id: 't-khoy', name: 'Khoy University', kind: 'district', coords: [536, 1181] },
      { id: 't-univ', name: 'Tingen University', kind: 'district', coords: [464, 1309] },
      { id: 't-suburbs', name: 'Outskirts', kind: 'district', coords: [144, 1360] },
      { id: 't-river', name: 'River Tussock', kind: 'sea', coords: [700, 420] },
    ],
  },
  {
    cityId: 'backlund',
    imageUrl: '/maps/cities/backlund.svg',
    width: 1800,
    height: 1200,
    labels: [
      { id: 'b-empress', name: 'Empress Borough', kind: 'district', coords: [230, 380] },
      { id: 'b-hillston', name: 'Hillston Borough', kind: 'district', coords: [220, 860] },
      { id: 'b-cherwood', name: 'Cherwood Borough', kind: 'district', coords: [240, 1300] },
      { id: 'b-stgeorge', name: 'St. George Borough', kind: 'district', coords: [500, 230] },
      { id: 'b-north', name: 'North Borough', kind: 'district', coords: [90, 1050] },
      { id: 'b-west', name: 'West Borough', kind: 'district', coords: [720, 160] },
      { id: 'b-east', name: 'East Borough', kind: 'district', coords: [520, 1560] },
      { id: 'b-south', name: 'South Borough', kind: 'district', coords: [950, 900] },
      { id: 'b-river', name: 'River Tussock', kind: 'sea', coords: [690, 760] },
    ],
  },
];

export const cityMapById = new Map(CITY_MAPS.map((c) => [c.cityId, c]));
