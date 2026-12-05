/**
 * Génère la carte SVG de remplacement : public/maps/lotm-world.svg
 *
 *   npm run generate:map
 *
 * Toutes les coordonnées sont en pixels, avec l'origine en haut à gauche, dans
 * un canevas de 2000 × 1400 (voir src/config/map.ts). Les côtes sont obtenues
 * par déplacement aléatoire du point milieu à partir de points de contrôle
 * grossiers. Le générateur pseudo-aléatoire a une graine fixe, donc chaque
 * exécution produit exactement la même carte.
 */
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const W = 2000;
const H = 1400;
const OUT = resolve(dirname(fileURLToPath(import.meta.url)), '../public/maps/lotm-world.svg');

// --- Générateur pseudo-aléatoire à graine fixe (mulberry32) -----------------
function rng(seed) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Déplacement du point milieu sur un contour fermé. */
function roughen(points, seed, depth = 5, rough = 0.32) {
  const rand = rng(seed);
  let pts = points.map(([x, y]) => [x, y]);
  for (let d = 0; d < depth; d++) {
    const next = [];
    for (let i = 0; i < pts.length; i++) {
      const [x1, y1] = pts[i];
      const [x2, y2] = pts[(i + 1) % pts.length];
      const len = Math.hypot(x2 - x1, y2 - y1);
      const nx = -(y2 - y1) / (len || 1);
      const ny = (x2 - x1) / (len || 1);
      const off = (rand() - 0.5) * len * rough;
      next.push([x1, y1], [(x1 + x2) / 2 + nx * off, (y1 + y2) / 2 + ny * off]);
    }
    pts = next;
  }
  return pts;
}

/** Même principe, pour une ligne ouverte (rivières, frontières). */
function roughenLine(points, seed, depth = 4, rough = 0.25) {
  const rand = rng(seed);
  let pts = points.map(([x, y]) => [x, y]);
  for (let d = 0; d < depth; d++) {
    const next = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const [x1, y1] = pts[i];
      const [x2, y2] = pts[i + 1];
      const len = Math.hypot(x2 - x1, y2 - y1);
      const nx = -(y2 - y1) / (len || 1);
      const ny = (x2 - x1) / (len || 1);
      const off = (rand() - 0.5) * len * rough;
      next.push([x1, y1], [(x1 + x2) / 2 + nx * off, (y1 + y2) / 2 + ny * off]);
    }
    next.push(pts[pts.length - 1]);
    pts = next;
  }
  return pts;
}

const fmt = (n) => n.toFixed(1);
const closedPath = (pts) => `M${pts.map(([x, y]) => `${fmt(x)},${fmt(y)}`).join('L')}Z`;
const openPath = (pts) => `M${pts.map(([x, y]) => `${fmt(x)},${fmt(y)}`).join('L')}`;

function ellipse(cx, cy, rx, ry, n = 9) {
  return Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
  });
}

// --- Géographie (points de contrôle grossiers) -------------------------------
const lands = [
  {
    id: 'north',
    fill: 'url(#land)',
    seed: 11,
    pts: [
      [140, 260], [230, 170], [380, 140], [520, 90], [700, 110], [860, 70], [1050, 90],
      [1220, 150], [1300, 260], [1260, 380], [1180, 450], [1120, 560], [1010, 620],
      [900, 640], [800, 600], [720, 650], [640, 630], [560, 680], [470, 665], [400, 610],
      [300, 625], [230, 560], [260, 480], [180, 430], [120, 350],
    ],
  },
  {
    id: 'south',
    fill: 'url(#land)',
    seed: 23,
    pts: [
      [250, 1080], [400, 1010], [560, 1040], [720, 990], [900, 1010], [1080, 980],
      [1250, 1040], [1320, 1150], [1280, 1290], [1100, 1360], [800, 1385], [500, 1370],
      [300, 1320], [200, 1200],
    ],
  },
  {
    id: 'forsaken',
    fill: 'url(#forsaken)',
    seed: 37,
    pts: [
      [1480, 180], [1640, 120], [1820, 170], [1920, 300], [1900, 520], [1940, 700],
      [1880, 900], [1760, 1020], [1600, 1000], [1500, 880], [1460, 700], [1430, 500],
      [1450, 330],
    ],
  },
  {
    id: 'west',
    fill: 'url(#land)',
    seed: 41,
    pts: [[-40, 380], [60, 400], [110, 480], [95, 600], [45, 700], [-40, 730]],
  },
];

const islands = [
  // Archipel de Rorsted (île de la Montagne Bleue + îlots)
  { c: [505, 850], r: [55, 38], seed: 101 },
  { c: [430, 805], r: [18, 12], seed: 102 },
  { c: [580, 905], r: [22, 14], seed: 103 },
  { c: [455, 900], r: [14, 10], seed: 104 },
  // Île de Bansy
  { c: [725, 800], r: [32, 22], seed: 105 },
  // Îles de la Mer de Berserk
  { c: [1110, 760], r: [26, 18], seed: 106 },
  { c: [1210, 860], r: [20, 14], seed: 107 },
  { c: [1300, 720], r: [16, 12], seed: 108 },
  { c: [1040, 900], r: [14, 10], seed: 109 },
  // Sonia, au large
  { c: [300, 760], r: [16, 11], seed: 110 },
  { c: [880, 760], r: [18, 12], seed: 111 },
];

const borders = [
  { pts: [[575, 105], [600, 300], [570, 500], [562, 675]], seed: 201 }, // Loen | Petits États
  { pts: [[700, 110], [720, 330], [705, 645]], seed: 202 }, // Petits États | Intis / Feysac
  { pts: [[720, 380], [1000, 400], [1255, 330]], seed: 203 }, // Feysac | Intis
  { pts: [[700, 1000], [760, 1180], [800, 1380]], seed: 204 }, // Balam Est | Ouest
];

const rivers = [
  { pts: [[470, 240], [400, 330], [360, 400], [330, 500], [305, 618]], seed: 301 }, // Tussock
  { pts: [[560, 380], [510, 470], [480, 520], [470, 655]], seed: 302 },
  { pts: [[1000, 250], [930, 420], [900, 520], [880, 630]], seed: 303 },
  { pts: [[900, 1080], [860, 1200], [900, 1370]], seed: 304 },
  { pts: [[1700, 260], [1680, 450], [1680, 560]], seed: 305 },
];

const mountains = [
  // Chaîne de Hornacis (frontière Loen / Feysac au nord)
  ...[[600, 170], [640, 200], [680, 165], [720, 210], [760, 180], [800, 215], [840, 190]],
  // Feysac
  ...[[1050, 180], [1100, 220], [1150, 200], [980, 230]],
  // Continent Sud
  ...[[450, 1180], [490, 1210], [530, 1170], [1050, 1150], [1100, 1190], [1140, 1150]],
  // Terres Abandonnées
  ...[[1580, 300], [1630, 330], [1780, 380], [1820, 420], [1560, 800], [1600, 840], [1800, 780]],
];

const forests = [
  [260, 380], [290, 420], [240, 440], [520, 560], [550, 590], [500, 600],
  [820, 470], [860, 500], [790, 520], [380, 1100], [420, 1130], [960, 1260], [1000, 1290],
];

// --- Construction du SVG -----------------------------------------------------
const landPaths = lands.map((l) => ({ ...l, d: closedPath(roughen(l.pts, l.seed)) }));
const islandPaths = islands.map((i) => closedPath(roughen(ellipse(i.c[0], i.c[1], i.r[0], i.r[1]), i.seed, 4, 0.4)));
const borderPaths = borders.map((b) => openPath(roughenLine(b.pts, b.seed)));
const riverPaths = rivers.map((r) => openPath(roughenLine(r.pts, r.seed, 4, 0.35)));

const mountain = ([x, y]) =>
  `<path d="M${x - 16},${y + 10} L${x},${y - 14} L${x + 16},${y + 10}" />` +
  `<path d="M${x},${y - 14} L${x - 4},${y + 10}" class="shade" />`;
const tree = ([x, y]) => `<circle cx="${x}" cy="${y}" r="6" /><line x1="${x}" y1="${y + 6}" x2="${x}" y2="${y + 11}" />`;

function graticule() {
  const lines = [];
  for (let x = 100; x < W; x += 100) lines.push(`<line x1="${x}" y1="0" x2="${x}" y2="${H}" />`);
  for (let y = 100; y < H; y += 100) lines.push(`<line x1="0" y1="${y}" x2="${W}" y2="${y}" />`);
  return lines.join('');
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
  <g class="compass" opacity="0.85">
    <circle cx="${cx}" cy="${cy}" r="${r * 1.12}" fill="none" stroke="#c5a059" stroke-width="2" />
    <circle cx="${cx}" cy="${cy}" r="${r * 1.2}" fill="none" stroke="#c5a059" stroke-width="0.8" stroke-dasharray="3 5" />
    ${pts.join('')}
    <circle cx="${cx}" cy="${cy}" r="${r * 0.1}" fill="#8a1c1c" stroke="#c5a059" />
    <text x="${cx}" y="${cy - r * 1.3}" text-anchor="middle" class="compass-n">N</text>
  </g>`;
}

const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
  <defs>
    <radialGradient id="ocean" cx="45%" cy="45%" r="75%">
      <stop offset="0%" stop-color="#16202e" />
      <stop offset="60%" stop-color="#0f1620" />
      <stop offset="100%" stop-color="#080a0f" />
    </radialGradient>
    <linearGradient id="land" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#3b3427" />
      <stop offset="100%" stop-color="#2b261d" />
    </linearGradient>
    <radialGradient id="forsaken" cx="50%" cy="50%" r="60%">
      <stop offset="0%" stop-color="#262230" />
      <stop offset="100%" stop-color="#15131c" />
    </radialGradient>
    <radialGradient id="spirit" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#2a2340" />
      <stop offset="70%" stop-color="#16122a" />
      <stop offset="100%" stop-color="#0b0e14" />
    </radialGradient>
    <pattern id="hatch" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
      <line x1="0" y1="0" x2="0" y2="14" stroke="#e2d5b5" stroke-opacity="0.05" stroke-width="2" />
    </pattern>
    <pattern id="waves" width="60" height="24" patternUnits="userSpaceOnUse">
      <path d="M0,12 q15,-8 30,0 t30,0" fill="none" stroke="#c5a059" stroke-opacity="0.06" stroke-width="1.2" />
    </pattern>
    <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="6" result="b" />
      <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
    </filter>
    <filter id="mist" x="-30%" y="-30%" width="160%" height="160%">
      <feTurbulence type="fractalNoise" baseFrequency="0.012" numOctaves="3" seed="7" />
      <feColorMatrix values="0 0 0 0 0.55  0 0 0 0 0.55  0 0 0 0 0.6  0 0 0 0.55 -0.15" />
      <feComposite in2="SourceGraphic" operator="in" />
    </filter>
    <clipPath id="spiritClip"><circle cx="1720" cy="1230" r="135" /></clipPath>
  </defs>

  <style>
    .graticule line { stroke: #c5a059; stroke-opacity: 0.06; stroke-width: 1; }
    .coast-glow { fill: none; stroke: #c5a059; stroke-opacity: 0.08; stroke-width: 18; stroke-linejoin: round; }
    .coast-glow2 { fill: none; stroke: #c5a059; stroke-opacity: 0.05; stroke-width: 40; stroke-linejoin: round; }
    .coast { stroke: #c5a059; stroke-width: 2.2; stroke-linejoin: round; }
    .island { fill: #3b3427; stroke: #c5a059; stroke-width: 1.6; }
    .border { fill: none; stroke: #8a1c1c; stroke-width: 2; stroke-dasharray: 8 6; stroke-opacity: 0.75; }
    .river { fill: none; stroke: #4f6f8f; stroke-width: 2.2; stroke-opacity: 0.8; stroke-linecap: round; }
    .mountains path { fill: none; stroke: #e2d5b5; stroke-opacity: 0.45; stroke-width: 2; stroke-linejoin: round; }
    .mountains path.shade { stroke-opacity: 0.2; }
    .forests circle { fill: #2f3b2a; stroke: #e2d5b5; stroke-opacity: 0.3; }
    .forests line { stroke: #e2d5b5; stroke-opacity: 0.3; }
    .compass-n { font: 700 28px serif; fill: #c5a059; }
    .cartouche-title { font: 700 34px 'Cinzel', serif; fill: #e2d5b5; letter-spacing: 4px; }
    .cartouche-sub { font: italic 18px 'IM Fell English', serif; fill: #c5a059; }
    .spirit-title { font: italic 16px 'IM Fell English', serif; fill: #b9a7e6; }
  </style>

  <!-- Océan -->
  <rect width="${W}" height="${H}" fill="url(#ocean)" />
  <rect width="${W}" height="${H}" fill="url(#waves)" />
  <g class="graticule">${graticule()}</g>

  <!-- Halo des hauts-fonds -->
  ${landPaths.map((l) => `<path d="${l.d}" class="coast-glow2" />`).join('\n  ')}
  ${landPaths.map((l) => `<path d="${l.d}" class="coast-glow" />`).join('\n  ')}

  <!-- Terres -->
  ${landPaths.map((l) => `<path id="land-${l.id}" d="${l.d}" fill="${l.fill}" class="coast" />`).join('\n  ')}
  ${landPaths.map((l) => `<path d="${l.d}" fill="url(#hatch)" />`).join('\n  ')}
  ${islandPaths.map((d) => `<path d="${d}" class="island" />`).join('\n  ')}

  <!-- Brume sur les Terres Abandonnées des Dieux et le Continent Ouest -->
  <path d="${landPaths[2].d}" fill="#9aa0b4" filter="url(#mist)" opacity="0.55" />
  <path d="${landPaths[3].d}" fill="#9aa0b4" filter="url(#mist)" opacity="0.8" />

  <!-- Rivières, frontières, reliefs -->
  ${riverPaths.map((d) => `<path d="${d}" class="river" />`).join('\n  ')}
  ${borderPaths.map((d) => `<path d="${d}" class="border" />`).join('\n  ')}
  <g class="mountains">${mountains.map(mountain).join('')}</g>
  <g class="forests">${forests.map(tree).join('')}</g>

  <!-- Médaillon : au-delà du réel (monde des esprits / brouillard gris) -->
  <g>
    <circle cx="1720" cy="1230" r="150" fill="none" stroke="#c5a059" stroke-width="1" stroke-dasharray="2 6" />
    <circle cx="1720" cy="1230" r="135" fill="url(#spirit)" stroke="#c5a059" stroke-width="2.5" filter="url(#glow)" />
    <g clip-path="url(#spiritClip)">
      <rect x="1580" y="1090" width="280" height="280" fill="#8c8c9c" filter="url(#mist)" opacity="0.6" />
      <path d="M1665,1215 v-30 h10 v-12 h8 v12 h14 v-20 h10 v20 h14 v-12 h8 v12 h10 v30 Z" fill="#c5a059" fill-opacity="0.35" stroke="#c5a059" stroke-width="1.5" />
      <path d="M1745,1290 m-28,0 a28,14 0 1,0 56,0 a28,14 0 1,0 -56,0 M1745,1290 m-18,0 a18,9 0 1,0 36,0 a18,9 0 1,0 -36,0 M1745,1290 m-8,0 a8,4 0 1,0 16,0 a8,4 0 1,0 -16,0" fill="none" stroke="#b9a7e6" stroke-opacity="0.6" />
    </g>
    <text x="1720" y="1385" text-anchor="middle" class="spirit-title">Au-delà du réel</text>
  </g>

  <!-- Rose des vents -->
  ${compass(1380, 1180, 70)}

  <!-- Cartouche -->
  <g transform="translate(60 1230)">
    <rect x="0" y="0" width="470" height="120" fill="#0b0e14" fill-opacity="0.75" stroke="#c5a059" stroke-width="2" />
    <rect x="8" y="8" width="454" height="104" fill="none" stroke="#c5a059" stroke-opacity="0.5" />
    <text x="235" y="55" text-anchor="middle" class="cartouche-title">LORD OF THE MYSTERIES</text>
    <text x="235" y="88" text-anchor="middle" class="cartouche-sub">Carte du monde connu — Cinquième Époque</text>
  </g>

  <!-- Cadre -->
  <rect x="6" y="6" width="${W - 12}" height="${H - 12}" fill="none" stroke="#c5a059" stroke-width="3" />
  <rect x="16" y="16" width="${W - 32}" height="${H - 32}" fill="none" stroke="#c5a059" stroke-opacity="0.45" stroke-width="1" />
</svg>
`;

mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(OUT, svg);
console.log(`Carte écrite : ${OUT} (${(svg.length / 1024).toFixed(0)} Ko)`);
