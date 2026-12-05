import type { RegionLabel } from './types';

/** Étiquettes de régions affichées sur la carte. Mêmes conventions que lotmLocations.ts. */
export const REGION_LABELS: RegionLabel[] = [
  { id: 'north-continent', name: 'Continent Nord', kind: 'continent', volume: 1, coords: [52, 700] },
  { id: 'loen', name: 'Royaume de Loen', kind: 'country', volume: 1, coords: [300, 330] },
  { id: 'small-states', name: 'Lenburg · Masin · Segar', kind: 'country', volume: 1, coords: [440, 640] },
  { id: 'feysac', name: 'Empire de Feysac', kind: 'country', volume: 1, coords: [330, 960] },
  { id: 'intis', name: "République d'Intis", kind: 'country', volume: 1, coords: [590, 960] },
  { id: 'south-continent', name: 'Continent Sud — Balam', kind: 'continent', volume: 1, coords: [1150, 760] },
  { id: 'forsaken-land', name: 'Terres Abandonnées des Dieux', kind: 'continent', volume: 1, coords: [250, 1690] },
  // Volume d'apparition à ajuster selon votre lecture.
  { id: 'west-continent', name: 'Continent Ouest', kind: 'continent', volume: 6, coords: [560, 70] },
];
