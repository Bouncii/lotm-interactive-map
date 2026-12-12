import type { MapImage } from '../data/types';
import { publicUrl } from './paths';

/**
 * Image de fond de la carte du monde.
 *
 * Pour utiliser votre propre carte haute résolution :
 *   1. Déposez-la dans public/maps/ (ex. public/maps/ma-carte.webp)
 *   2. Changez `imageUrl` ci-dessous et indiquez ses dimensions réelles en pixels.
 *   3. Si les dimensions changent, repositionnez les `coords` des lieux
 *      (Alt+clic sur la carte en mode dev copie les coordonnées [y, x]).
 * Les plans de ville se configurent dans src/data/cityMaps.ts.
 */
export const WORLD_MAP: MapImage = {
  imageUrl: publicUrl('maps/lotm-world.svg'),
  width: 5000,
  height: 2570,
};

/** Crédits des cartes de référence, affichés en bas de la carte du monde. */
export const WORLD_ATTRIBUTION =
  "Traced from the detailed map by 阿憾空城 and world map 2.1 by 阙憾空梦 (translated by aptop6)";

export const ZOOM = {
  min: -3,
  max: 3,
  /** Zoom utilisé lors d'un recentrage depuis la recherche. */
  focus: 0.5,
  /** Zoom utilisé pour recentrer sur un pays : plus large, pour le voir en entier. */
  country: -0.5,
  /** Zoom à partir duquel les comtés du Loen sont nommés : celui du recentrage sur un pays. */
  counties: -0.5,
} as const;
