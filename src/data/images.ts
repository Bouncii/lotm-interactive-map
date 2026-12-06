/**
 * Illustrations des lieux et des pays, affichées dans la fiche entre la description et la
 * chronique. Les fichiers sont stockés en local dans public/images/places/.
 *
 * Chaque image doit citer son créateur (ou, à défaut, l'origine : art officiel, édition,
 * animation…) et pointer vers sa source.
 */
export interface LoreImage {
  /** Chemin servi par Vite, ex. « /images/places/backlund.jpg ». */
  src: string;
  /** Description de l'image pour les lecteurs d'écran. */
  alt: string;
  /** Créateur ou origine de l'image, ex. « Official Lord of the Mysteries artwork ». */
  credit: string;
  /** Lien vers la source (page du fichier sur le wiki, publication de l'artiste…). */
  sourceUrl: string;
}

/** Clé : `id` du lieu (lotmLocations.ts) ou `country:<id>` (countries.ts). */
export const PLACE_IMAGES: Record<string, LoreImage> = {};
