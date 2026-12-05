import type { RegionLabel } from './types';

/**
 * Étiquettes de la carte du monde. Positions relatives d'après les wikis :
 * Loen à l'est du Continent Nord, Intis à l'ouest, Feysac au nord, Feynapotter
 * au sud, une mer intérieure au centre ; Mer de Sonia à l'est, Mer des Brumes
 * à l'ouest, Mer du Nord au nord, Mer de Berserk entre les deux continents.
 */
export const REGION_LABELS: RegionLabel[] = [
  { id: 'north-continent', name: 'Continent Nord', kind: 'continent', volume: 1, coords: [55, 770] },
  { id: 'feysac', name: 'Empire de Feysac', kind: 'country', volume: 1, coords: [255, 620] },
  { id: 'intis', name: "République d'Intis", kind: 'country', volume: 1, coords: [335, 470] },
  { id: 'loen', name: 'Royaume de Loen', kind: 'country', volume: 1, coords: [445, 975] },
  { id: 'feynapotter', name: 'Royaume de Feynapotter', kind: 'country', volume: 1, coords: [655, 700] },
  { id: 'small-states', name: 'Lenburg · Masin · Segar', kind: 'country', volume: 1, coords: [575, 545] },
  { id: 'inland-sea', name: 'Mer Intérieure', kind: 'sea', volume: 1, coords: [395, 760] },
  { id: 'fog-sea', name: 'Mer des Brumes', kind: 'sea', volume: 1, coords: [640, 205] },
  { id: 'north-sea', name: 'Mer du Nord', kind: 'sea', volume: 1, coords: [45, 1300] },
  { id: 'gargas', name: 'Archipel de Gargas', kind: 'sea', volume: 3, coords: [300, 1590] },
  { id: 'ruins-sea', name: 'Mer des Ruines', kind: 'sea', volume: 3, coords: [880, 1660] },
  { id: 'south-continent', name: 'Continent Sud — Balam', kind: 'continent', volume: 1, coords: [1150, 760] },
  { id: 'forsaken-land', name: 'Terres Abandonnées des Dieux', kind: 'continent', volume: 1, coords: [170, 1850] },
  // Volume d'apparition à ajuster selon votre lecture.
  { id: 'west-continent', name: 'Continent Ouest', kind: 'continent', volume: 6, coords: [560, 55] },
];
