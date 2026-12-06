import { publicUrl } from '../config/paths';
import type { CityMap } from './types';

/**
 * Plans de ville. Une ville listée ici devient cliquable depuis la carte du monde
 * et ouvre son plan ; les lieux de lotmLocations.ts avec `cityId: '<id>'` y sont placés.
 *
 * Les plans sont générés par `npm run generate:cities` (un module par ville dans
 * scripts/cities/). Pour en ajouter un : écrivez son module, ajoutez une entrée ci-dessous
 * avec ses dimensions en pixels, puis placez vos lieux avec `cityId`. Tingen suit la carte de
 * l'édition hongkongaise ; Backlund est une interprétation d'après le roman et des cartes de fans.
 */
export const CITY_MAPS: CityMap[] = [
  {
    cityId: 'tingen',
    imageUrl: publicUrl('maps/cities/tingen.svg'),
    // Plan dessiné d'après la carte de Tingen de l'édition hongkongaise (1349) : formes générales seulement.
    width: 1600,
    height: 1129,
    labels: [
      { id: 't-north', name: 'North District', kind: 'district', coords: [200, 800] },
      { id: 't-west', name: 'West District', kind: 'district', coords: [488, 608] },
      { id: 't-golden', name: 'Golden Indus District', kind: 'district', coords: [376, 960] },
      { id: 't-east', name: 'East District', kind: 'district', coords: [300, 1110] },
      { id: 't-south', name: 'South District', kind: 'district', coords: [592, 912] },
      { id: 't-dock', name: 'Docks District', kind: 'district', coords: [720, 896] },
      { id: 't-univ', name: 'University District', kind: 'district', coords: [420, 1170] },
      { id: 't-suburbs', name: 'Outskirts', kind: 'district', coords: [144, 1360] },
      { id: 't-river', name: 'Tussock River', kind: 'sea', coords: [700, 420] },
    ],
  },
  {
    cityId: 'backlund',
    imageUrl: publicUrl('maps/cities/backlund.svg'),
    // Interprétation d'après le roman et deux cartes de fans (voir generate-city-maps.mjs).
    width: 1800,
    height: 1720,
    labels: [
      { id: 'b-west', name: 'West Borough', kind: 'district', coords: [640, 380] },
      { id: 'b-empress', name: 'Empress Borough', kind: 'district', coords: [190, 560] },
      { id: 'b-north', name: 'North Borough', kind: 'district', coords: [330, 1080] },
      { id: 'b-hillston', name: 'Hillston Borough', kind: 'district', coords: [640, 950] },
      { id: 'b-cherwood', name: 'Cherwood Borough', kind: 'district', coords: [850, 780] },
      { id: 'b-east', name: 'East Borough', kind: 'district', coords: [880, 1400] },
      { id: 'b-bridge', name: 'Backlund Bridge', kind: 'district', coords: [1040, 1080] },
      { id: 'b-south', name: 'South Borough', kind: 'district', coords: [1290, 620] },
      { id: 'b-south-bridge', name: 'South of the Bridge', kind: 'district', coords: [1290, 1000] },
      { id: 'b-stgeorge', name: 'St. George Borough', kind: 'district', coords: [1480, 1300] },
      { id: 'b-river', name: 'Tussock River', kind: 'sea', coords: [1095, 690] },
    ],
  },
];

export const cityMapById = new Map(CITY_MAPS.map((c) => [c.cityId, c]));
