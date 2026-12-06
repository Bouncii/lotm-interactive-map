import { publicUrl } from '../config/paths';

/**
 * Illustrations des lieux et des pays, affichées dans la fiche entre la description et la
 * chronique. Les fichiers sont stockés en local dans public/images/places/.
 *
 * Chaque image doit citer son créateur (ou, à défaut, l'origine : art officiel, édition,
 * animation…) et pointer vers sa source.
 */
export interface LoreImage {
  /** URL de l'image, construite par `publicUrl`, ex. `publicUrl('images/places/backlund.png')`. */
  src: string;
  /** Description de l'image pour les lecteurs d'écran. */
  alt: string;
  /** Créateur ou origine de l'image, ex. « Official Lord of the Mysteries artwork ». */
  credit: string;
  /** Lien vers la source (page du fichier sur le wiki, publication de l'artiste…). */
  sourceUrl: string;
}

/** Clé : `id` du lieu (lotmLocations.ts) ou `country:<id>` (countries.ts). */
export const PLACE_IMAGES: Record<string, LoreImage> = {
  backlund: {
    src: publicUrl('images/places/backlund.png'),
    alt: 'Backlund at dusk: factory chimneys, rooftops, the Tussock river and airships in a smoky sky',
    credit: 'official Lord of the Mysteries artwork, © 2018 Shanghai Xuanting Entertainment / China Literature',
    sourceUrl: 'https://lordofthemysteries.fandom.com/wiki/File:Backlund_Official_-_Factories.jpg',
  },
  tingen: {
    src: publicUrl('images/places/tingen.png'),
    alt: 'The rooftops of Tingen at sunrise, dominated by the twin spires of a cathedral',
    credit: 'official Lord of the Mysteries artwork (reposted by the @诡秘之主吧 Baidu Tieba forum)',
    sourceUrl: 'https://lordofthemysteries.fandom.com/wiki/File:Tingen_City_Official_2.jpg',
  },
  'city-of-silver': {
    src: publicUrl('images/places/city-of-silver.png'),
    alt: 'A walled stone city on a dark shore, under a sky torn by lightning',
    credit: 'official Lord of the Mysteries artwork (Forsaken Land of the Gods)',
    sourceUrl: 'https://lordofthemysteries.fandom.com/wiki/File:Forsaken_Land_of_the_Gods_Official.png',
  },
  'giant-kings-court': {
    src: publicUrl('images/places/giant-kings-court.png'),
    alt: 'Towering gothic palaces rising from the mist under a dusk sky, seen through ruined arches',
    credit: 'official Lord of the Mysteries artwork',
    sourceUrl: 'https://lordofthemysteries.fandom.com/wiki/File:Giant_King%E2%80%99s_Court_Official.png',
  },
  'fools-cathedral': {
    src: publicUrl('images/places/fools-cathedral.png'),
    alt: 'A man in a dark coat facing the glowing stained-glass windows of a cathedral, while travellers walk past outside',
    credit: 'Krusier, illustration for the Chinese edition (Tianwen Kadokawa) of Circle of Inevitability, vol. 3',
    sourceUrl: 'http://xhslink.com/o/9N7ea9TB54R',
  },
};
