import type { MapImage } from '../data/types';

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
  imageUrl: '/maps/lotm-world.svg',
  width: 5000,
  height: 2570,
};

/** Crédits des cartes de référence, affichés en bas de la carte du monde. */
export const WORLD_ATTRIBUTION =
  "Tracée d'après les cartes de 阿憾空城 (mise en page SooVouna) et de 阙憾空梦 (traduction aptop6)";

export const ZOOM = {
  min: -3,
  max: 3,
  /** Zoom utilisé lors d'un recentrage depuis la recherche. */
  focus: 0.5,
} as const;
