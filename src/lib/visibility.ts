import { WORLD_MAP } from '../config/map';
import { COUNTRIES, COUNTRY_SHAPES } from '../data/countries';
import { LOTM_LOCATIONS } from '../data/lotmLocations';
import { REGION_LABELS } from '../data/regions';
import type { VolumeId } from '../data/types';
import { FOG, isFogActive, isUnderFog } from './fog';

/**
 * Ce que le lecteur peut voir au volume choisi, selon les règles anti-spoil : un lieu n'apparaît
 * qu'à partir de son `revealVolume`, et rien de ce que cache le brouillard (voir fog.ts) n'est
 * affiché, cliquable ou trouvable, sauf les exceptions listées dans `FOG`.
 */

/** Lieux connus : révélés et hors du brouillard (les lieux des plans de ville n'y sont jamais). */
export function knownLocations(volume: VolumeId) {
  const fog = isFogActive(volume);
  return LOTM_LOCATIONS.filter(
    (l) =>
      (!l.revealVolume || volume >= l.revealVolume) &&
      (!fog || l.cityId || FOG.visibleIds.includes(l.id) || !isUnderFog(l.coords, WORLD_MAP)),
  );
}

/**
 * Étiquettes de la carte du monde : les parallèles traversent le brouillard (sauf les cercles
 * polaires), le reste s'y cache.
 */
export function worldLabels(volume: VolumeId) {
  if (!isFogActive(volume)) return REGION_LABELS;
  return REGION_LABELS.filter(
    (r) =>
      !FOG.hiddenLabels.includes(r.id) &&
      (r.kind === 'parallel' || FOG.visibleLabels.includes(r.id) || !isUnderFog(r.coords, WORLD_MAP)),
  );
}

const outOfFog = <T extends { id: string }>(items: T[], volume: VolumeId) =>
  isFogActive(volume) ? items.filter((c) => !FOG.hiddenCountries.includes(c.id)) : items;

/** Pays et continents que la recherche peut trouver. */
export const knownCountries = (volume: VolumeId) => outOfFog(COUNTRIES, volume);

/** Contours des pays et continents cliquables sur la carte du monde. */
export const clickableCountries = (volume: VolumeId) => outOfFog(COUNTRY_SHAPES, volume);
