/** Numéro de volume du roman (1 = Clown … 8 = Fool). */
export type VolumeId = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

export type LocationCategory = 'city' | 'landmark' | 'occult' | 'sea' | 'organization' | 'event';

/**
 * Coordonnées en pixels sur l'image de la carte : [y, x], origine en HAUT à gauche.
 * Ce sont exactement les valeurs qu'affiche un éditeur d'image (GIMP, Photoshop…)
 * quand on survole un point. La conversion vers Leaflet est faite dans src/lib/coords.ts.
 */
export type MapPoint = [y: number, x: number];

/** Une information révélée à partir d'un volume donné. */
export interface Revealed {
  /** Volume à partir duquel l'information peut être affichée sans spoiler. */
  volume: VolumeId;
}

export interface LoreEvent extends Revealed {
  title: string;
  description: string;
}

export interface LinkedCharacter extends Revealed {
  name: string;
  /** Rôle ou identité, ex. « Justice », « Capitaine des Nighthawks ». */
  role?: string;
}

export interface LotmLocation extends Revealed {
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
  /** Factions, États, Églises liés au lieu. */
  affiliations: string[];
  description: string;
  characters?: LinkedCharacter[];
  events?: LoreEvent[];
}

/** Étiquette de région (pays, mer, continent) affichée directement sur la carte. */
export interface RegionLabel extends Revealed {
  id: string;
  name: string;
  coords: MapPoint;
  kind: 'continent' | 'country' | 'sea' | 'district' | 'mountain';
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

/** Étape du parcours de Klein. */
export interface JourneyStop extends Revealed {
  locationId: string;
  /** Identité utilisée par Klein à cette étape. */
  identity: string;
}
