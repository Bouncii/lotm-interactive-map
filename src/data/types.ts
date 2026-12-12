/** Numéro de volume du roman (1 = Clown … 8 = Fool). */
export type VolumeId = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

export type LocationCategory = 'capital' | 'city' | 'port' | 'church' | 'poi';

/**
 * Coordonnées en pixels sur l'image de la carte : [y, x], origine en HAUT à gauche.
 * Ce sont les valeurs qu'affiche un éditeur d'image quand on survole un point.
 * La conversion vers Leaflet est faite dans src/lib/coords.ts.
 */
export type MapPoint = [y: number, x: number];

export interface LotmLocation {
  /** Identifiant unique, en kebab-case. */
  id: string;
  name: string;
  /** Autres noms (VO, anciens noms…), utilisés par la recherche. */
  aliases?: string[];
  category: LocationCategory;
  /**
   * Carte sur laquelle le lieu est placé : absent = carte du monde,
   * sinon l'`id` d'une ville possédant un plan (voir cityMaps.ts).
   */
  cityId?: string;
  /** Coordonnées sur la carte indiquée par `cityId` (ou sur la carte du monde). */
  coords: MapPoint;
  /** Région ou pays, ex. « Royaume de Loen — comté d'Awwa ». */
  region: string;
  /** Titre de la page du wiki LotM (lordofmysteries.wiki.gg) liée au lieu. */
  wiki?: string;
  /**
   * Volume à partir duquel le lieu apparaît, pour les lieux dont l'existence même est un
   * spoiler (première citation dans le roman). Absent = visible dès le volume 1.
   */
  revealVolume?: VolumeId;
  /** Paragraphes séparés par `\n\n`. */
  description: string;
}

/** Étiquette (pays, mer, relief, quartier…) affichée directement sur la carte. */
export interface RegionLabel {
  id: string;
  name: string;
  coords: MapPoint;
  kind: 'continent' | 'country' | 'county' | 'sea' | 'district' | 'mountain' | 'river' | 'parallel';
  /** Inclinaison du texte en degrés, dans le sens horaire (noms de fleuves). */
  angle?: number;
  /** Espacement des lettres en em, pour étirer un nom le long d'une mer allongée. */
  spacing?: number;
}

/** Image de fond d'une carte (monde ou plan de ville). Dimensions en pixels. */
export interface MapImage {
  imageUrl: string;
  width: number;
  height: number;
}

/** Plan d'une ville, accessible en cliquant sur la ville depuis la carte du monde. */
export interface CityMap extends MapImage {
  /** `id` du lieu-ville correspondant dans lotmLocations.ts. */
  cityId: string;
  /** Quartiers, rues, rivières… affichés comme étiquettes sur le plan. */
  labels: RegionLabel[];
}
