/**
 * Génère la carte du monde : public/maps/lotm-world.svg
 *
 *   npm run generate:map
 *
 * La géométrie (côtes, pays, rivières, banquise, reliefs) vient de
 * scripts/data/world-geometry.json, extrait des cartes de référence par
 * scripts/trace-reference.py. Ce script ne fait que la mise en forme.
 * Coordonnées en [x, y], origine en haut à gauche.
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { fmt, rng } from './lib/procgen.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(here, '../public/maps/lotm-world.svg');
const geo = JSON.parse(readFileSync(resolve(here, 'data/world-geometry.json'), 'utf8'));
const W = geo.width;
const H = geo.height;
const S = W / 1000; // échelle par rapport à la carte 1 d'origine

const ringPath = (ring) => `M${ring.map(([x, y]) => `${fmt(x)},${fmt(y)}`).join('L')}Z`;
const ringsPath = (rings) => rings.map(ringPath).join('');

// Teintes des pays : sourdes, accordées au thème (parchemin sur fond nuit).
const COUNTRY_FILL = {
  feysac: '#3d4a42',
  intis: '#4a4530',
  segar: '#3f4630',
  masin: '#4a3a46',
  feynapotter: '#54402c',
  lenburg: '#4a3f2a',
  loen: '#463b2c',
};
const LAND_FILL = {
  north: '#3b3427',
  south: '#3a3a28',
  forsaken: '#2a2733',
  west: '#1a1a14',
  island: '#3e3628',
};

// Parallèles de la carte 1 (y en pixels de la carte 1).
const PARALLELS = [
  { y: 76.7, name: 'Cercle Arctique' },
  { y: 194, name: 'Tropique du Cancer' },
  { y: 257, name: 'Équateur', equator: true },
  { y: 319.6, name: 'Tropique du Capricorne' },
  { y: 438, name: 'Cercle Antarctique' },
];

// --- Reliefs -----------------------------------------------------------------
function along(pts, step) {
  const out = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const [x1, y1] = pts[i];
    const [x2, y2] = pts[i + 1];
    const len = Math.hypot(x2 - x1, y2 - y1);
    const n = Math.max(1, Math.round(len / step));
    for (let k = 0; k < n; k++) out.push([x1 + ((x2 - x1) * k) / n, y1 + ((y2 - y1) * k) / n]);
  }
  out.push(pts[pts.length - 1]);
  return out;
}

const peak = (x, y, s) =>
  `<path class="peak" d="M${fmt(x - s)},${fmt(y + s * 0.6)} L${fmt(x)},${fmt(y - s)} L${fmt(x + s)},${fmt(y + s * 0.6)}" />` +
  `<path class="peak-shade" d="M${fmt(x)},${fmt(y - s)} L${fmt(x + s)},${fmt(y + s * 0.6)} L${fmt(x + s * 0.15)},${fmt(y + s * 0.6)} Z" />` +
  `<path class="peak-snow" d="M${fmt(x - s * 0.28)},${fmt(y - s * 0.45)} L${fmt(x)},${fmt(y - s)} L${fmt(x + s * 0.28)},${fmt(y - s * 0.45)}" />`;
const hill = (x, y, s) => `<path class="hill" d="M${fmt(x - s)},${fmt(y)} Q${fmt(x)},${fmt(y - s * 1.1)} ${fmt(x + s)},${fmt(y)}" />`;
const tree = (x, y, s) =>
  `<path class="tree" d="M${fmt(x)},${fmt(y - s)} L${fmt(x - s * 0.6)},${fmt(y + s * 0.4)} L${fmt(x + s * 0.6)},${fmt(y + s * 0.4)} Z" />`;

function relief(m, i) {
  const rand = rng(900 + i);
  const s = 2.2 * S;
  if (m.kind === 'range') {
    return along(m.pts, s * 1.5)
      .map(([x, y]) => {
        const j = (rand() - 0.5) * s;
        return peak(x + j, y + (rand() - 0.5) * s * 0.8, s * (0.85 + rand() * 0.4)) +
          (rand() < 0.6 ? peak(x + j + s * 0.9, y + s * 0.7, s * 0.6) : '');
      })
      .join('');
  }
  if (m.kind === 'hills') {
    const [cx, cy] = m.pts[0];
    const out = [];
    const n = Math.round((m.r * m.r) / (s * s * 1.2));
    for (let k = 0; k < n; k++) {
      const a = rand() * Math.PI * 2;
      const r = Math.sqrt(rand()) * m.r;
      out.push(hill(cx + Math.cos(a) * r, cy + Math.sin(a) * r, s * (0.5 + rand() * 0.4)));
    }
    return out.join('');
  }
  if (m.kind === 'forest') {
    return along(m.pts, s * 0.9)
      .flatMap(([x, y]) => [tree(x - s * 0.6, y, s * 0.55), tree(x + s * 0.6, y + s * 0.3, s * 0.5)])
      .join('');
  }
  return '';
}

function compass(cx, cy, r) {
  const pts = [];
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2 - Math.PI / 2;
    const long = i % 4 === 0 ? r : i % 2 === 0 ? r * 0.62 : r * 0.4;
    const a1 = a - Math.PI / 16;
    const a2 = a + Math.PI / 16;
    const w = r * 0.12;
    pts.push(
      `<path d="M${cx},${cy} L${fmt(cx + Math.cos(a1) * w)},${fmt(cy + Math.sin(a1) * w)} L${fmt(cx + Math.cos(a) * long)},${fmt(cy + Math.sin(a) * long)} Z" fill="${i % 2 ? '#8a6d35' : '#c5a059'}" />`,
      `<path d="M${cx},${cy} L${fmt(cx + Math.cos(a2) * w)},${fmt(cy + Math.sin(a2) * w)} L${fmt(cx + Math.cos(a) * long)},${fmt(cy + Math.sin(a) * long)} Z" fill="${i % 2 ? '#5a4520' : '#7d6232'}" />`,
    );
  }
  return `
  <g opacity="0.85">
    <circle cx="${cx}" cy="${cy}" r="${r * 1.12}" fill="none" stroke="#c5a059" stroke-width="3" />
    <circle cx="${cx}" cy="${cy}" r="${r * 1.2}" fill="none" stroke="#c5a059" stroke-width="1.2" stroke-dasharray="4 7" />
    ${pts.join('')}
    <circle cx="${cx}" cy="${cy}" r="${r * 0.1}" fill="#8a1c1c" stroke="#c5a059" />
    <text x="${cx}" y="${cy - r * 1.3}" text-anchor="middle" class="compass-n">N</text>
  </g>`;
}

// --- Assemblage ---------------------------------------------------------------
const lands = geo.land.map((l) => ({ ...l, d: ringsPath(l.rings) }));
const land = (kind) => lands.filter((l) => l.kind === kind);
const allLand = lands.map((l) => l.d).join('');
const countries = geo.countries.map((c) => ({ ...c, d: ringsPath(c.rings) }));
const rivers = ringsPath(geo.rivers);
const ice = ringsPath(geo.ice);
const highlands = (geo.terrain ?? []).map((t) => ringsPath(t.rings)).join('');

const SPIRIT = { cx: 4350, cy: 2040, r: 210 };
const CARTOUCHE = { x: 120, y: 1980, w: 1150, h: 300 };

const svg = `<?xml version="1.0" encoding="UTF-8"?>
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
    <radialGradient id="spirit" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#2a2340" />
      <stop offset="70%" stop-color="#16122a" />
      <stop offset="100%" stop-color="#0b0e14" />
    </radialGradient>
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
    <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="10" result="b" />
      <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
    </filter>
    <filter id="mist" x="-10%" y="-10%" width="120%" height="120%">
      <feTurbulence type="fractalNoise" baseFrequency="0.006" numOctaves="3" seed="7" />
      <feColorMatrix values="0 0 0 0 0.55  0 0 0 0 0.55  0 0 0 0 0.6  0 0 0 0.6 -0.15" />
      <feComposite in2="SourceGraphic" operator="in" />
    </filter>
    <clipPath id="landClip"><path d="${allLand}" /></clipPath>
    <clipPath id="spiritClip"><circle cx="${SPIRIT.cx}" cy="${SPIRIT.cy}" r="${SPIRIT.r}" /></clipPath>
  </defs>

  <style>
    .graticule line { stroke: #c5a059; stroke-opacity: 0.05; stroke-width: 1.5; }
    .parallel { stroke: #e2d5b5; stroke-opacity: 0.18; stroke-width: 2; stroke-dasharray: 18 14; }
    .parallel.equator { stroke: #c5a059; stroke-opacity: 0.35; stroke-dasharray: none; }
    .parallel-label { font: italic 22px 'IM Fell English', serif; fill: #e2d5b5; fill-opacity: 0.35; }
    .shelf { fill: none; stroke: #c5a059; stroke-linejoin: round; }
    .coast { fill: none; stroke: #c5a059; stroke-width: 2.4; stroke-linejoin: round; }
    .border { fill: none; stroke: #8a1c1c; stroke-width: 2.2; stroke-dasharray: 9 6; stroke-opacity: 0.85; stroke-linejoin: round; }
    .river { fill: #4f6f8f; fill-opacity: 0.9; }
    .peak { fill: #5a4d38; stroke: #e2d5b5; stroke-opacity: 0.55; stroke-width: 1.3; stroke-linejoin: round; }
    .peak-shade { fill: #1b1812; fill-opacity: 0.45; }
    .peak-snow { fill: none; stroke: #f0e8d8; stroke-opacity: 0.6; stroke-width: 1.4; }
    .hill { fill: none; stroke: #e2d5b5; stroke-opacity: 0.4; stroke-width: 1.4; }
    .tree { fill: #2a3a26; stroke: #e2d5b5; stroke-opacity: 0.25; stroke-width: 0.8; }
    .compass-n { font: 700 40px serif; fill: #c5a059; }
    .cartouche-title { font: 700 54px 'Cinzel', serif; fill: #e2d5b5; letter-spacing: 5px; }
    .cartouche-sub { font: italic 28px 'IM Fell English', serif; fill: #c5a059; }
    .cartouche-credit { font: italic 21px 'IM Fell English', serif; fill: #b8ab8c; }
    .spirit-title { font: italic 26px 'IM Fell English', serif; fill: #b9a7e6; }
  </style>

  <!-- Océan -->
  <rect width="${W}" height="${H}" fill="url(#ocean)" />
  <rect width="${W}" height="${H}" fill="url(#waves)" />
  <g class="graticule">${Array.from({ length: Math.floor(W / 125) }, (_, i) => `<line x1="${(i + 1) * 125}" y1="0" x2="${(i + 1) * 125}" y2="${H}" />`).join('')}${Array.from({ length: Math.floor(H / 125) }, (_, i) => `<line x1="0" y1="${(i + 1) * 125}" x2="${W}" y2="${(i + 1) * 125}" />`).join('')}</g>
  ${PARALLELS.map((p) => `<line class="parallel${p.equator ? ' equator' : ''}" x1="0" y1="${fmt(p.y * S)}" x2="${W}" y2="${fmt(p.y * S)}" /><text class="parallel-label" x="${fmt(60 * S)}" y="${fmt(p.y * S - 10)}">${p.name}</text>`).join('\n  ')}

  <!-- Hauts-fonds -->
  <path d="${allLand}" class="shelf" stroke-width="44" stroke-opacity="0.04" />
  <path d="${allLand}" class="shelf" stroke-width="18" stroke-opacity="0.08" />

  <!-- Terres -->
  ${lands.map((l) => `<path d="${l.d}" fill="${LAND_FILL[l.kind]}" />`).join('\n  ')}
  ${countries.map((c) => `<path id="country-${c.id}" d="${c.d}" fill="${COUNTRY_FILL[c.id] ?? '#3b3427'}" />`).join('\n  ')}
  <path d="${highlands}" fill="url(#stipple)" />
  <path d="${allLand}" fill="url(#hatch)" />

  <!-- Brume : Terres Abandonnées des Dieux et Continent Ouest -->
  ${land('forsaken').map((l) => `<path d="${l.d}" fill="#9aa0b4" filter="url(#mist)" opacity="0.45" />`).join('')}
  ${land('west').map((l) => `<path d="${l.d}" fill="#9aa0b4" filter="url(#mist)" opacity="0.75" />`).join('')}

  <!-- Rivières, frontières, côtes -->
  <path d="${rivers}" class="river" />
  ${countries.map((c) => `<path d="${c.d}" class="border" clip-path="url(#landClip)" />`).join('\n  ')}
  <path d="${allLand}" class="coast" />

  <!-- Reliefs -->
  <g>${geo.relief.map(relief).join('')}</g>

  <!-- Banquise -->
  <path d="${ice}" fill="url(#ice)" stroke="#e2d5b5" stroke-opacity="0.6" stroke-width="2" />
  <path d="${ice}" fill="url(#hatch)" />

  <!-- Médaillon : au-delà du réel (monde des esprits / brouillard gris) -->
  <g>
    <circle cx="${SPIRIT.cx}" cy="${SPIRIT.cy}" r="${SPIRIT.r + 22}" fill="none" stroke="#c5a059" stroke-width="1.5" stroke-dasharray="3 9" />
    <circle cx="${SPIRIT.cx}" cy="${SPIRIT.cy}" r="${SPIRIT.r}" fill="url(#spirit)" stroke="#c5a059" stroke-width="4" filter="url(#glow)" />
    <g clip-path="url(#spiritClip)">
      <rect x="${SPIRIT.cx - SPIRIT.r}" y="${SPIRIT.cy - SPIRIT.r}" width="${SPIRIT.r * 2}" height="${SPIRIT.r * 2}" fill="#8c8c9c" filter="url(#mist)" opacity="0.6" />
    </g>
    <text x="${SPIRIT.cx}" y="${SPIRIT.cy + SPIRIT.r + 60}" text-anchor="middle" class="spirit-title">Au-delà du réel</text>
  </g>

  ${compass(3500, 1830, 95)}

  <!-- Cartouche et crédits -->
  <g transform="translate(${CARTOUCHE.x} ${CARTOUCHE.y})">
    <rect width="${CARTOUCHE.w}" height="${CARTOUCHE.h}" fill="#0b0e14" fill-opacity="0.8" stroke="#c5a059" stroke-width="3" />
    <rect x="12" y="12" width="${CARTOUCHE.w - 24}" height="${CARTOUCHE.h - 24}" fill="none" stroke="#c5a059" stroke-opacity="0.45" />
    <text x="${CARTOUCHE.w / 2}" y="85" text-anchor="middle" class="cartouche-title">LORD OF THE MYSTERIES</text>
    <text x="${CARTOUCHE.w / 2}" y="130" text-anchor="middle" class="cartouche-sub">Carte du monde connu — Cinquième Époque</text>
    ${geo.credits.map((c, i) => `<text x="${CARTOUCHE.w / 2}" y="${190 + i * 34}" text-anchor="middle" class="cartouche-credit">D'après : ${c}</text>`).join('')}
  </g>

  <!-- Cadre -->
  <rect x="8" y="8" width="${W - 16}" height="${H - 16}" fill="none" stroke="#c5a059" stroke-width="5" />
  <rect x="24" y="24" width="${W - 48}" height="${H - 48}" fill="none" stroke="#c5a059" stroke-opacity="0.45" stroke-width="1.5" />
</svg>
`;

mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(OUT, svg);
console.log(`Carte écrite : ${OUT} (${(svg.length / 1024).toFixed(0)} Ko)`);
