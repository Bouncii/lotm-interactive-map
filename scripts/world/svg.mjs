/**
 * Assemblage du SVG de la carte du monde, par couches : océan et quadrillage, terres et pays,
 * brume, fleuves, frontières et côtes, reliefs, banquise, boussole, cadre.
 */
import { closedPath, fmt, openPath } from '../lib/procgen.mjs';
import { sharedBorders } from './borders.mjs';
import { compass, mistBanks } from './decor.mjs';
import { relief } from './relief.mjs';
import { COMPASS, COUNTRY_FILL, DEFAULT_COUNTRY_FILL, GRID_STEP, LAND_FILL, PARALLELS } from './style.mjs';

const ringsPath = (rings) => rings.map(closedPath).join('');
const linesPath = (lines) => lines.map(openPath).join('');

export function worldSvg(geo) {
  const W = geo.width;
  const H = geo.height;
  const S = W / 1000; // échelle par rapport à la carte 1 d'origine

  const lands = geo.land.map((l) => ({ ...l, d: ringsPath(l.rings) }));
  const landRings = (kind) => lands.filter((l) => l.kind === kind).flatMap((l) => l.rings);
  const allLand = lands.map((l) => l.d).join('');
  const countries = geo.countries.map((c) => ({ ...c, d: ringsPath(c.rings) }));
  const borders = sharedBorders(countries);
  // Fleuves : lignes centrales des cours d'eau de la carte détaillée ; ruisseaux tracés à la main, plus fins.
  const rivers = linesPath(geo.rivers);
  const streams = linesPath(geo.streams ?? []);
  const ice = ringsPath(geo.ice);
  const highlands = (geo.terrain ?? []).map((t) => ringsPath(t.rings)).join('');

  const gridX = Array.from({ length: Math.floor(W / GRID_STEP) }, (_, i) => (i + 1) * GRID_STEP);
  const gridY = Array.from({ length: Math.floor(H / GRID_STEP) }, (_, i) => (i + 1) * GRID_STEP);
  const graticule =
    gridX.map((x) => `<line x1="${x}" y1="0" x2="${x}" y2="${H}" />`).join('') +
    gridY.map((y) => `<line x1="0" y1="${y}" x2="${W}" y2="${y}" />`).join('');

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
  <defs>
    <radialGradient id="ocean" cx="50%" cy="45%" r="70%">
      <stop offset="0%" stop-color="#16202e" />
      <stop offset="65%" stop-color="#0f1620" />
      <stop offset="100%" stop-color="#080a0f" />
    </radialGradient>
    <linearGradient id="ice" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#c9d2dc" />
      <stop offset="100%" stop-color="#8e9bab" />
    </linearGradient>
    <pattern id="hatch" width="18" height="18" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
      <line x1="0" y1="0" x2="0" y2="18" stroke="#e2d5b5" stroke-opacity="0.05" stroke-width="3" />
    </pattern>
    <pattern id="waves" width="90" height="34" patternUnits="userSpaceOnUse">
      <path d="M0,17 q22,-11 45,0 t45,0" fill="none" stroke="#c5a059" stroke-opacity="0.06" stroke-width="1.5" />
    </pattern>
    <pattern id="stipple" width="14" height="14" patternUnits="userSpaceOnUse">
      <circle cx="3" cy="3" r="1.4" fill="#e2d5b5" fill-opacity="0.16" />
      <circle cx="10" cy="10" r="1.4" fill="#e2d5b5" fill-opacity="0.16" />
    </pattern>
    <!-- Brume : texture précalculée (un filtre feTurbulence ferait ramer le zoom). -->
    <radialGradient id="mistBank">
      <stop offset="0%" stop-color="#a7acc0" stop-opacity="0.55" />
      <stop offset="60%" stop-color="#9aa0b4" stop-opacity="0.25" />
      <stop offset="100%" stop-color="#9aa0b4" stop-opacity="0" />
    </radialGradient>
    <clipPath id="landClip"><path d="${allLand}" /></clipPath>
  </defs>

  <style>
    .graticule line { stroke: #c5a059; stroke-opacity: 0.05; stroke-width: 1.5; }
    .parallel { stroke: #e2d5b5; stroke-opacity: 0.18; stroke-width: 2; stroke-dasharray: 18 14; }
    .parallel.equator { stroke: #c5a059; stroke-opacity: 0.35; stroke-dasharray: none; }
    .shelf { fill: none; stroke: #c5a059; stroke-linejoin: round; }
    .coast { fill: none; stroke: #c5a059; stroke-width: 2.4; stroke-linejoin: round; }
    .border { fill: none; stroke: #8a1c1c; stroke-width: 2.2; stroke-opacity: 0.85; stroke-linejoin: round; stroke-linecap: round; }
    .river { fill: none; stroke: #5b84ad; stroke-width: 3.2; stroke-linecap: round; stroke-linejoin: round; }
    .river-bank { fill: none; stroke: #1b2a3a; stroke-opacity: 0.5; stroke-width: 6; stroke-linecap: round; stroke-linejoin: round; }
    .river.stream { stroke-width: 2; }
    .river-bank.stream { stroke-width: 4; }
    .mist-forsaken { opacity: 0.7; }
    .mist-west { opacity: 1; }
    .mtn { fill: #5e503a; }
    .mtn-shade { fill: #17140f; fill-opacity: 0.55; }
    .mtn-hatch { fill: none; stroke: #0e0c09; stroke-opacity: 0.6; stroke-width: 1.1; stroke-linecap: round; }
    .mtn-snow { fill: #ece3cf; fill-opacity: 0.85; }
    .mtn-ridge { fill: none; stroke: #e2d5b5; stroke-opacity: 0.75; stroke-width: 1.6; stroke-linejoin: round; stroke-linecap: round; }
    .hill { fill: none; stroke: #e2d5b5; stroke-opacity: 0.4; stroke-width: 1.4; }
    .tree { fill: #2a3a26; stroke: #e2d5b5; stroke-opacity: 0.25; stroke-width: 0.8; }
  </style>

  <!-- Océan -->
  <rect width="${W}" height="${H}" fill="url(#ocean)" />
  <rect width="${W}" height="${H}" fill="url(#waves)" />
  <g class="graticule">${graticule}</g>
  ${PARALLELS.map((p) => `<line class="parallel${p.equator ? ' equator' : ''}" x1="0" y1="${fmt(p.y * S)}" x2="${W}" y2="${fmt(p.y * S)}" />`).join('\n  ')}

  <!-- Hauts-fonds -->
  <path d="${allLand}" class="shelf" stroke-width="44" stroke-opacity="0.04" />
  <path d="${allLand}" class="shelf" stroke-width="18" stroke-opacity="0.08" />

  <!-- Terres -->
  ${lands.map((l) => `<path d="${l.d}" fill="${LAND_FILL[l.kind]}" />`).join('\n  ')}
  ${countries.map((c) => `<path id="country-${c.id}" d="${c.d}" fill="${COUNTRY_FILL[c.id] ?? DEFAULT_COUNTRY_FILL}" />`).join('\n  ')}
  <path d="${highlands}" fill="url(#stipple)" />
  <path d="${allLand}" fill="url(#hatch)" />

  <!-- Brume : Terres Abandonnées des Dieux et Continent Ouest -->
  ${mistBanks('forsaken', landRings('forsaken'), 71)}
  ${mistBanks('west', landRings('west'), 72)}

  <!-- Rivières, frontières, côtes -->
  <g clip-path="url(#landClip)"><path d="${rivers}" class="river-bank" /><path d="${streams}" class="river-bank stream" /><path d="${rivers}" class="river" /><path d="${streams}" class="river stream" /></g>
  <path d="${borders}" class="border" clip-path="url(#landClip)" />
  <path d="${allLand}" class="coast" />

  <!-- Reliefs -->
  <g>${geo.relief.map((m, i) => relief(m, i, S)).join('')}</g>

  <!-- Banquise -->
  <path d="${ice}" fill="url(#ice)" stroke="#e2d5b5" stroke-opacity="0.6" stroke-width="2" />
  <path d="${ice}" fill="url(#hatch)" />

  ${compass(COMPASS.x, COMPASS.y, COMPASS.r)}

  <!-- Cadre -->
  <rect x="8" y="8" width="${W - 16}" height="${H - 16}" fill="none" stroke="#c5a059" stroke-width="5" />
  <rect x="24" y="24" width="${W - 48}" height="${H - 48}" fill="none" stroke="#c5a059" stroke-opacity="0.45" stroke-width="1.5" />
</svg>
`;
}
