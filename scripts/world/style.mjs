/** Teintes et repères fixes de la carte du monde. */

// Teintes des pays : sourdes, accordées au thème (parchemin sur fond nuit).
export const COUNTRY_FILL = {
  feysac: '#3d4a42',
  intis: '#4a4530',
  segar: '#3f4630',
  masin: '#4a3a46',
  feynapotter: '#54402c',
  lenburg: '#4a3f2a',
  loen: '#463b2c',
};
export const DEFAULT_COUNTRY_FILL = '#3b3427';

export const LAND_FILL = {
  north: '#3b3427',
  south: '#3a3a28',
  forsaken: '#2a2733',
  west: '#1a1a14',
  island: '#3e3628',
};

/**
 * Parallèles (y en pixels de la carte 1, mise à l'échelle par le script). Leurs noms sont des
 * étiquettes de src/data/regions.ts : le SVG ne contient aucun texte, coûteux à rastériser en tuiles.
 * Les tropiques restent sans nom : le roman n'en nomme aucun.
 */
export const PARALLELS = [
  { y: 76.7, name: 'Cercle Arctique' },
  { y: 194 },
  { y: 257, name: 'Équateur', equator: true },
  { y: 319.6 },
  { y: 438, name: 'Cercle Antarctique' },
];

/** Boussole, dans l'océan au sud-est. Le brouillard anti-spoil la laisse dégagée. */
export const COMPASS = { x: 3500, y: 1830, r: 95 };

/** Pas du quadrillage, en pixels. */
export const GRID_STEP = 125;
