import type { MapPoint, VolumeId } from './types';

/**
 * Trajet de Klein sur la carte du monde, étape par étape. Sources, recoupées : les chronologies
 * des pages de volumes du wiki (« Timeline of Major Events »), la page Klein Moretti/History et
 * les pages des lieux et des personnages (Senor, Connors Viktor, Tracy…).
 *
 * Ne sont pas tracés : les déplacements à l'intérieur d'une ville, les voyages de ses
 * marionnettes, projections historiques ou messagers, et les lieux hors de la carte
 * (Morse Town au vol. 1, Calderón City dans le monde souterrain aux vol. 4 et 8, le royaume
 * divin d'Adam au vol. 7).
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
   * Voyage surnaturel (rêve, téléportation, résurrection, Sealed Artifact) ou dont le chemin
   * n'est pas décrit : tracé en pointillés.
   */
  beyonder?: boolean;
}

/** Baie de Desi, où Klein débarque en rentrant du Continent Sud (port non nommé). */
const DESI_BAY: MapPoint = [975, 2560];
/** Île non nommée de la mer Berserk où Klein boit la potion de Scholar of Yore. */
const BERSERK_ISLAND: MapPoint = [1190, 2610];
/** Route sûre de la mer des Ruines : on y entre par le nord-est de l'archipel de Gargas. */
const GARGAS_NORTH_EAST: MapPoint = [770, 3390];

export const KLEIN_ROUTE: RouteLeg[] = [
  // Vol. 1 — Clown : Tingen, et Lamud Town (ch. 132-141 avec Dunn et Frye, ch. 148-152 avec Azik)
  { volume: 1, chapters: '132-152', from: 'tingen', to: 'lamud-town' },
  { volume: 1, chapters: '132-152', from: 'lamud-town', to: 'tingen' },

  // Vol. 2 — Faceless : Tingen → Backlund, puis Pritz Harbor sous le nom de Gehrman Sparrow
  { volume: 2, chapters: '213-214', from: 'tingen', to: 'backlund', via: [[758, 2634]] },
  { volume: 2, chapters: '482', from: 'backlund', to: 'pritz-harbor' },

  // Vol. 3 — Traveler : le White Agate (Pritz → Damir → Bansy → Bayam), puis la mer de Sonia
  { volume: 3, chapters: '491-498', from: 'pritz-harbor', to: 'damir-harbor' },
  { volume: 3, chapters: '502', from: 'damir-harbor', to: 'bansy-harbor' },
  { volume: 3, chapters: '512-517', from: 'bansy-harbor', to: 'bayam' },
  { volume: 3, chapters: '525-533', from: 'bayam', to: 'symeem-harbor' },
  { volume: 3, chapters: '525-533', from: 'symeem-harbor', to: 'bayam' },
  { volume: 3, chapters: '604-612', from: 'bayam', to: 'oravi-port' },
  { volume: 3, chapters: '633-634', from: 'oravi-port', to: 'nas' },
  { volume: 3, chapters: '639-645', from: 'nas', to: 'sea-of-ruins', via: [GARGAS_NORTH_EAST] },
  { volume: 3, chapters: '645-673', from: 'sea-of-ruins', to: 'toscarter-harbor' },
  { volume: 3, chapters: '676-711', from: 'toscarter-harbor', to: 'bayam' },
  // Connors Viktor et le Single-eyed Skull, caché derrière l'île de Symeem
  { volume: 3, chapters: '711-725', from: 'bayam', to: 'symeem-harbor' },
  { volume: 3, chapters: '711-725', from: 'symeem-harbor', to: 'bayam' },
  // Retour à Backlund en Dwayne Dantès : le chemin n'est pas décrit
  { volume: 3, chapters: '731-732', from: 'bayam', to: 'backlund', beyonder: true },

  // Vol. 4 — Undying : l'île primitive avec Alger, Brume (Sealed Artifact 0-17), puis le Continent Sud
  { volume: 4, chapters: '805-819', from: 'backlund', to: 'primitive-island-sonia', beyonder: true },
  { volume: 4, chapters: '830-848', from: 'backlund', to: 'nation-of-the-evernight', beyonder: true },
  { volume: 4, chapters: '889-905', from: 'backlund', to: 'waypoint-harbor' },
  { volume: 4, chapters: '905-911', from: 'waypoint-harbor', to: 'kolain-city' },
  // À bord du Black Tulip avec Azik, puis retour à Kolain
  { volume: 4, chapters: '912-924', from: 'kolain-city', to: 'inverted-mausoleum' },
  { volume: 4, chapters: '912-924', from: 'inverted-mausoleum', to: 'kolain-city' },
  { volume: 4, chapters: '938-946', from: 'kolain-city', to: 'behrens-harbor' },

  // Vol. 5 — Red Priest : train puis paquebot jusqu'à la baie de Desi, Backlund, et l'île de la mer Berserk
  { volume: 5, chapters: '966-973', from: 'behrens-harbor', to: DESI_BAY },
  { volume: 5, chapters: '975', from: DESI_BAY, to: 'backlund' },
  { volume: 5, chapters: '1135-1140', from: 'backlund', to: BERSERK_ISLAND, beyonder: true },
  { volume: 5, chapters: '1140-1142', from: BERSERK_ISLAND, to: 'backlund', beyonder: true },

  // Vol. 6 — Lightseeker : avec Amon par la mer des Ruines, puis la Terre abandonnée des dieux
  { volume: 6, chapters: '1151-1162', from: 'backlund', to: 'sea-of-ruins', beyonder: true },
  { volume: 6, chapters: '1151-1163', from: 'sea-of-ruins', to: 'chernobyl', beyonder: true },
  // Il se suicide pour échapper à Amon et ressuscite à la Cité d'Argent
  { volume: 6, chapters: '1163-1180', from: 'chernobyl', to: 'city-of-silver', beyonder: true },
  { volume: 6, chapters: '1181', from: 'city-of-silver', to: 'nois-city' },
  { volume: 6, chapters: '1210', from: 'nois-city', to: 'moon-city' },
  // La chasse à Kotar (Nois City), puis la Giant King's Court avec l'expédition de la Cité d'Argent
  { volume: 6, chapters: '1242', from: 'moon-city', to: 'nois-city' },
  { volume: 6, chapters: '1249', from: 'nois-city', to: 'giant-kings-court' },

  // Vol. 7 — The Hanged Man : la porte de la Cour, Belltaine, le sommet des Hornacis, Constant,
  // le mausolée de Roselle, Limon, Utopia
  { volume: 7, chapters: '1267', from: 'giant-kings-court', to: 'sea-of-ruins' },
  { volume: 7, chapters: '1267-1280', from: 'sea-of-ruins', to: 'belltaine-city', beyonder: true },
  { volume: 7, chapters: '1289', from: 'belltaine-city', to: 'nation-of-the-evernight', beyonder: true },
  { volume: 7, chapters: '1289-1293', from: 'nation-of-the-evernight', to: 'constant-city', beyonder: true },
  { volume: 7, chapters: '1298-1302', from: 'constant-city', to: 'primitive-island', beyonder: true },
  { volume: 7, chapters: '1302-1312', from: 'primitive-island', to: 'limon-city', beyonder: true },
  { volume: 7, chapters: '1327-1328', from: 'limon-city', to: 'utopia', beyonder: true },

  // Vol. 8 — Fool : Backlund (Will Auceptin, Audrey), puis le sommet des Hornacis pour l'apothéose
  { volume: 8, chapters: '1354-1363', from: 'utopia', to: 'backlund', beyonder: true },
  { volume: 8, chapters: '1372', from: 'backlund', to: 'nation-of-the-evernight', beyonder: true },
];
