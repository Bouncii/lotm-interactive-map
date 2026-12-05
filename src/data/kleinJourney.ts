import type { JourneyStop } from './types';

/**
 * Parcours principal de Klein, dans l'ordre chronologique.
 * Chaque étape référence un `id` de lotmLocations.ts. Le segment qui mène à une
 * étape n'est tracé que lorsque le lecteur a atteint le `volume` de cette étape.
 */
export const KLEIN_JOURNEY: JourneyStop[] = [
  { locationId: 'tingen', volume: 1, identity: 'Klein Moretti' },
  { locationId: 'backlund', volume: 2, identity: 'Sherlock Moriarty' },
  { locationId: 'bansy-harbor', volume: 3, identity: 'Gehrman Sparrow' },
  { locationId: 'bayam', volume: 3, identity: 'Gehrman Sparrow' },
  { locationId: 'backlund', volume: 4, identity: 'Dwayne Dantès' },
  { locationId: 'trier', volume: 5, identity: 'Klein' },
  { locationId: 'silver-city', volume: 6, identity: 'Klein' },
];
