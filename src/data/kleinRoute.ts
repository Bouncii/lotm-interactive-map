import type { MapPoint, VolumeId } from './types';

/**
 * Trajet de Klein sur la carte du monde, étape par étape, d'après les chronologies des volumes
 * du wiki. Les déplacements à l'intérieur d'une ville et les voyages de ses marionnettes ou
 * de ses messagers ne sont pas tracés.
 */
export interface RouteLeg {
  volume: VolumeId;
  chapters: string;
  /** Id d'un lieu (lotmLocations) ou point de la carte du monde [y, x]. */
  from: string | MapPoint;
  to: string | MapPoint;
  /** Points de passage [y, x], pour que les trajets en mer contournent les côtes. */
  via?: MapPoint[];
  /**
   * Voyage surnaturel (rêve, téléportation, Sealed Artifact) ou dont le chemin n'est pas
   * décrit : tracé en pointillés.
   */
  beyonder?: boolean;
}

/** Baie de Desi, où Klein débarque en rentrant du Continent Sud (pas de port nommé sur la carte). */
const DESI_BAY: MapPoint = [975, 2560];

export const KLEIN_ROUTE: RouteLeg[] = [
  // Vol. 1 — Clown : Tingen, et l'aller-retour à Lamud Town pour le Chevalier noir
  { volume: 1, chapters: '132-152', from: 'tingen', to: 'lamud-town' },
  { volume: 1, chapters: '132-152', from: 'lamud-town', to: 'tingen' },

  // Vol. 2 — Faceless : Tingen → Backlund, puis le départ pour Pritz Harbor
  { volume: 2, chapters: '213-214', from: 'tingen', to: 'backlund', via: [[758, 2634]] },
  { volume: 2, chapters: '482', from: 'backlund', to: 'pritz-harbor' },

  // Vol. 3 — Traveler : la mer de Sonia
  { volume: 3, chapters: '491-512', from: 'pritz-harbor', to: 'bansy-harbor' },
  { volume: 3, chapters: '512-517', from: 'bansy-harbor', to: 'bayam' },
  { volume: 3, chapters: '525-533', from: 'bayam', to: 'symeem-harbor' },
  { volume: 3, chapters: '525-533', from: 'symeem-harbor', to: 'bayam' },
  { volume: 3, chapters: '596-612', from: 'bayam', to: 'oravi-port' },
  { volume: 3, chapters: '633-634', from: 'oravi-port', to: 'nas' },
  { volume: 3, chapters: '634-647', from: 'nas', to: 'sea-of-ruins' },
  { volume: 3, chapters: '647-673', from: 'sea-of-ruins', to: 'toscarter-harbor' },
  { volume: 3, chapters: '673-711', from: 'toscarter-harbor', to: 'bayam' },
  { volume: 3, chapters: '731-732', from: 'bayam', to: 'pritz-harbor', via: [[910, 2748]] },
  { volume: 3, chapters: '732', from: 'pritz-harbor', to: 'backlund' },

  // Vol. 4 — Undying : Brume (par l'Artefact scellé 0-17), l'île primitive, puis le Continent Sud
  { volume: 4, chapters: '805-819', from: 'backlund', to: 'primitive-island-sonia', beyonder: true },
  { volume: 4, chapters: '830-848', from: 'backlund', to: 'nation-of-the-evernight', beyonder: true },
  { volume: 4, chapters: '889-905', from: 'backlund', to: 'pritz-harbor' },
  { volume: 4, chapters: '889-911', from: 'pritz-harbor', to: 'waypoint-harbor' },
  { volume: 4, chapters: '905-911', from: 'waypoint-harbor', to: 'kolain-city' },
  { volume: 4, chapters: '912-917', from: 'kolain-city', to: 'inverted-mausoleum' },
  { volume: 4, chapters: '917-924', from: 'inverted-mausoleum', to: 'kolain-city' },
  { volume: 4, chapters: '938-945', from: 'kolain-city', to: 'behrens-harbor' },

  // Vol. 5 — Red Priest : retour au Continent Nord par la baie de Desi
  { volume: 5, chapters: '966-973', from: 'behrens-harbor', to: DESI_BAY },
  { volume: 5, chapters: '975', from: DESI_BAY, to: 'backlund' },

  // Vol. 6 — Lightseeker : avec Amon, par le rêve de la mer des Ruines, puis la Terre abandonnée des dieux
  { volume: 6, chapters: '1151-1162', from: 'backlund', to: 'sea-of-ruins', beyonder: true },
  { volume: 6, chapters: '1151-1163', from: 'sea-of-ruins', to: 'chernobyl', beyonder: true },
  { volume: 6, chapters: '1181', from: 'chernobyl', to: 'nois-city' },
  { volume: 6, chapters: '1210', from: 'nois-city', to: 'moon-city' },
  { volume: 6, chapters: '1221', from: 'moon-city', to: 'chernobyl' },
  { volume: 6, chapters: '1242', from: 'chernobyl', to: 'nois-city' },
  { volume: 6, chapters: '1249', from: 'nois-city', to: 'giant-kings-court' },

  // Vol. 7 — The Hanged Man : la porte de la Cour, Belltaine, le sommet des Hornacis, Constant et Limon
  { volume: 7, chapters: '1267', from: 'giant-kings-court', to: 'sea-of-ruins' },
  { volume: 7, chapters: '1267-1280', from: 'sea-of-ruins', to: 'belltaine-city', beyonder: true },
  { volume: 7, chapters: '1289', from: 'belltaine-city', to: 'nation-of-the-evernight', beyonder: true },
  { volume: 7, chapters: '1289-1293', from: 'nation-of-the-evernight', to: 'constant-city', beyonder: true },
  { volume: 7, chapters: '1293-1312', from: 'constant-city', to: 'limon-city' },

  // Vol. 8 — Fool : Backlund, puis le sommet des Hornacis pour l'apothéose
  { volume: 8, chapters: '1363-1372', from: 'backlund', to: 'nation-of-the-evernight', beyonder: true },
];
