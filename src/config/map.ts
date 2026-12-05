/**
 * Image de fond de la carte.
 *
 * Pour utiliser votre propre carte haute résolution :
 *   1. Déposez-la dans public/maps/ (ex. public/maps/ma-carte.webp)
 *   2. Changez `imageUrl` ci-dessous et indiquez ses dimensions réelles en pixels.
 *   3. Si les dimensions changent, repositionnez les `coords` des lieux
 *      (Alt+clic sur la carte en mode dev copie les coordonnées [y, x]).
 */
export const MAP_CONFIG = {
  imageUrl: '/maps/lotm-world.svg',
  width: 2000,
  height: 1400,
  minZoom: -2,
  maxZoom: 2,
  /** Zoom utilisé lors d'un recentrage depuis la recherche. */
  focusZoom: 1,
} as const;
