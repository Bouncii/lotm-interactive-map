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
import { fmt, rng, roughen } from './lib/procgen.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(here, '../public/maps/lotm-world.svg');
const geo = JSON.parse(readFileSync(resolve(here, 'data/world-geometry.json'), 'utf8'));

// Îlots cités par le roman mais absents des cartes de référence ([x, y], rayon) : sans eux, les
// lieux qui s'y trouvent (src/data/lotmLocations.ts) seraient posés en pleine mer.
const EXTRA_ISLETS = [
  { name: 'Utopia', at: [2668, 1212], r: 7 },
  { name: 'Inverted Mausoleum', at: [2470, 1180], r: 6 },
  { name: 'Primitive Island (Sonia Sea)', at: [3060, 1080], r: 10 },
];
geo.land.push({
  kind: 'island',
  rings: EXTRA_ISLETS.map(({ at: [cx, cy], r }, i) => {
    const base = Array.from({ length: 7 }, (_, k) => {
      const a = (k / 7) * Math.PI * 2;
      const rr = r * (k % 2 ? 0.8 : 1.1);
      return [cx + Math.cos(a) * rr * 1.25, cy + Math.sin(a) * rr];
    });
    return roughen(base, 700 + i, 3, 0.35).map(([x, y]) => [+x.toFixed(1), +y.toFixed(1)]);
  }),
});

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

// Parallèles de la carte 1 (y en pixels de la carte 1). Leurs noms sont des étiquettes de src/data/regions.ts :
// le SVG ne contient aucun texte, coûteux à rastériser en tuiles.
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

const P = (x, y) => `${fmt(x)},${fmt(y)}`;
const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

/**
 * Montagne gravée, posée sur sa base (x, y), de hauteur h : versant éclairé à gauche, versant
 * ombré et hachuré à droite, crête soulignée à l'encre, neige au sommet des plus hautes.
 */
function mountain(x, y, h, rand, snowAbove) {
  const w = h * (0.75 + rand() * 0.15);
  const apex = [x + (rand() - 0.5) * h * 0.25, y - h];
  const ls = [x - w * (0.45 + rand() * 0.1), y - h * (0.4 + rand() * 0.12)];
  const rs = [x + w * (0.5 + rand() * 0.1), y - h * (0.32 + rand() * 0.12)];
  const L = [x - w, y];
  const R = [x + w, y];
  const foot = [apex[0] + w * 0.12, y];
  const out = [
    `<path class="mtn" d="M${P(...L)} L${P(...ls)} L${P(...apex)} L${P(...rs)} L${P(...R)} Z" />`,
    `<path class="mtn-shade" d="M${P(...apex)} L${P(...rs)} L${P(...R)} L${P(...foot)} Z" />`,
  ];
  // Hachures du versant ombré, parallèles à la pente.
  const hatch = [];
  for (let k = 1; k <= 3; k++) {
    const top = k < 2 ? lerp(apex, rs, k / 2) : lerp(rs, R, (k - 1.5) / 2);
    const bottom = lerp(foot, R, k / 4);
    hatch.push(`M${P(...lerp(top, bottom, 0.15))} L${P(...lerp(top, bottom, 0.8))}`);
  }
  out.push(`<path class="mtn-hatch" d="${hatch.join('')}" />`);
  if (h > snowAbove) {
    const a = lerp(apex, ls, 0.34);
    const b = lerp(apex, rs, 0.38);
    const m1 = lerp(a, b, 0.33);
    const m2 = lerp(a, b, 0.66);
    out.push(
      `<path class="mtn-snow" d="M${P(...apex)} L${P(...a)} L${P(m1[0], m1[1] - h * 0.06)} L${P(m2[0], m2[1] + h * 0.04)} L${P(...b)} Z" />`,
    );
  }
  out.push(`<path class="mtn-ridge" d="M${P(...L)} L${P(...ls)} L${P(...apex)} L${P(...rs)} L${P(...R)}" />`);
  return out.join('');
}

const hill = (x, y, s) => `<path class="hill" d="M${fmt(x - s)},${fmt(y)} Q${fmt(x)},${fmt(y - s * 1.1)} ${fmt(x + s)},${fmt(y)}" />`;
const tree = (x, y, s) =>
  `<path class="tree" d="M${fmt(x)},${fmt(y - s)} L${fmt(x - s * 0.6)},${fmt(y + s * 0.4)} L${fmt(x + s * 0.6)},${fmt(y + s * 0.4)} Z" />`;

/**
 * Chaîne de montagnes : une rangée de crête le long du tracé, plus haute au milieu et autour du
 * sommet principal (`main`), et deux rangées de contreforts plus bas de part et d'autre. Les
 * montagnes sont dessinées de l'arrière vers l'avant (par y croissant) pour se recouvrir.
 */
function range(m, rand, s) {
  // Sur une chaîne orientée nord-sud, les montagnes se recouvrent davantage : on les espace plus.
  const [x0, y0] = m.pts[0];
  const [x1, y1] = m.pts[m.pts.length - 1];
  const vertical = Math.abs(y1 - y0) / (Math.hypot(x1 - x0, y1 - y0) || 1);
  const spine = along(m.pts, s * (0.95 + 0.9 * vertical));
  const main = m.main !== undefined ? m.pts[m.main] : null;
  const peaks = [];
  spine.forEach(([x, y], i) => {
    const t = spine.length > 1 ? i / (spine.length - 1) : 0.5;
    const [nx, ny] = (() => {
      const [x2, y2] = spine[Math.min(i + 1, spine.length - 1)];
      const [x1, y1] = spine[Math.max(i - 1, 0)];
      const len = Math.hypot(x2 - x1, y2 - y1) || 1;
      return [-(y2 - y1) / len, (x2 - x1) / len];
    })();
    let h = s * (0.85 + 0.45 * Math.sin(Math.PI * t)) * (0.85 + rand() * 0.3);
    if (main) h *= 1 + 0.55 * Math.exp(-((Math.hypot(x - main[0], y - main[1]) / (s * 2.2)) ** 2));
    peaks.push([x + (rand() - 0.5) * s * 0.4, y + (rand() - 0.5) * s * 0.3, h]);
    for (const side of [-1, 1]) {
      if (rand() < 0.75) {
        const d = s * (0.6 + rand() * 0.3);
        peaks.push([x + nx * d * side + (rand() - 0.5) * s * 0.5, y + ny * d * side + s * 0.25, h * (0.5 + rand() * 0.15)]);
      }
    }
  });
  return peaks
    .sort((a, b) => a[1] - b[1])
    .map(([x, y, h]) => mountain(x, y, h, rand, s * 1.15))
    .join('');
}

function relief(m, i) {
  const rand = rng(900 + i);
  const s = 2.2 * S;
  if (m.kind === 'range') return range(m, rand, s * 1.6 * (m.size ?? 1));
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

/** Lettre « N » dessinée en tracé : aucun texte dans le SVG (le texte est coûteux à rastériser en tuiles). */
const northGlyph = (cx, cy, h) =>
  `M${fmt(cx - h * 0.35)},${fmt(cy + h / 2)} L${fmt(cx - h * 0.35)},${fmt(cy - h / 2)} L${fmt(cx + h * 0.35)},${fmt(cy + h / 2)} L${fmt(cx + h * 0.35)},${fmt(cy - h / 2)}`;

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
    <path d="${northGlyph(cx, cy - r * 1.42, r * 0.32)}" fill="none" stroke="#c5a059" stroke-width="${fmt(r * 0.06)}" stroke-linejoin="miter" />
  </g>`;
}

// --- Assemblage ---------------------------------------------------------------
const lands = geo.land.map((l) => ({ ...l, d: ringsPath(l.rings) }));
const land = (kind) => lands.filter((l) => l.kind === kind);
const allLand = lands.map((l) => l.d).join('');
const countries = geo.countries.map((c) => ({ ...c, d: ringsPath(c.rings) }));

/**
 * Frontières communes, tracées une seule fois (trait rouge continu). Avant, chaque pays traçait son contour en
 * pointillés : une frontière partagée était dessinée deux fois, avec des tirets décalés qui
 * formaient une ligne pleine. On garde ici les tronçons du contour d'un pays qui longent le
 * contour d'un pays suivant (tolérance BORDER_TOL) ; les côtes ne sont pas tracées.
 */
const BORDER_TOL = 6;
function segDist(px, py, [ax, ay], [bx, by]) {
  const dx = bx - ax;
  const dy = by - ay;
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(px - ax - t * dx, py - ay - t * dy);
}
/** Distance d'un point au plus proche segment des contours donnés (index par grille). */
function distanceTo(rings, cell = 40) {
  const grid = new Map();
  for (const ring of rings) {
    ring.forEach((a, i) => {
      const b = ring[(i + 1) % ring.length];
      const gx0 = Math.floor((Math.min(a[0], b[0]) - BORDER_TOL) / cell);
      const gx1 = Math.floor((Math.max(a[0], b[0]) + BORDER_TOL) / cell);
      const gy0 = Math.floor((Math.min(a[1], b[1]) - BORDER_TOL) / cell);
      const gy1 = Math.floor((Math.max(a[1], b[1]) + BORDER_TOL) / cell);
      for (let gx = gx0; gx <= gx1; gx++)
        for (let gy = gy0; gy <= gy1; gy++) {
          const k = `${gx},${gy}`;
          if (!grid.has(k)) grid.set(k, []);
          grid.get(k).push([a, b]);
        }
    });
  }
  return (x, y) => {
    let best = Infinity;
    for (const [a, b] of grid.get(`${Math.floor(x / cell)},${Math.floor(y / cell)}`) ?? []) {
      best = Math.min(best, segDist(x, y, a, b));
    }
    return best;
  };
}
function sharedBorders() {
  const lines = [];
  countries.forEach((c, i) => {
    const others = countries.slice(i + 1).flatMap((o) => o.rings);
    if (!others.length) return;
    const dist = distanceTo(others);
    for (const ring of c.rings) {
      const near = ring.map(([x, y]) => dist(x, y) <= BORDER_TOL);
      const n = ring.length;
      const start = near.indexOf(false);
      if (start === -1) {
        lines.push([...ring, ring[0]]); // contour entièrement partagé (enclave)
        continue;
      }
      // On part d'un point « loin » pour ne pas couper un tronçon en deux au bouclage.
      let run = [];
      for (let k = 1; k <= n; k++) {
        const idx = (start + k) % n;
        if (near[idx]) run.push(ring[idx]);
        else {
          if (run.length >= 2) lines.push(run);
          run = [];
        }
      }
      if (run.length >= 2) lines.push(run);
    }
  });
  return lines.map((l) => `M${l.map(([x, y]) => `${fmt(x)},${fmt(y)}`).join('L')}`).join('');
}
const borders = sharedBorders();
// Fleuves : polylignes (ligne centrale des cours d'eau de la carte détaillée).
const rivers = geo.rivers.map((line) => `M${line.map(([x, y]) => `${fmt(x)},${fmt(y)}`).join('L')}`).join('');
// Ruisseaux dessinés à la main (sources de la Tussock), plus fins que les fleuves.
const streams = (geo.streams ?? []).map((line) => `M${line.map(([x, y]) => `${fmt(x)},${fmt(y)}`).join('L')}`).join('');
const ice = ringsPath(geo.ice);
const highlands = (geo.terrain ?? []).map((t) => ringsPath(t.rings)).join('');

/**
 * Brume : nappes d'ellipses en dégradé radial, découpées à la forme des terres.
 * Pas de filtre ni de motif : à fort zoom, un motif (pattern) doit être matérialisé
 * à la résolution de l'écran, ce qui bloquait le rendu des tuiles plusieurs centaines de ms.
 */
function mistBanks(kind, seed) {
  const rings = land(kind).flatMap((l) => l.rings);
  if (!rings.length) return '';
  const xs = rings.flat().map((p) => p[0]);
  const ys = rings.flat().map((p) => p[1]);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const rand = rng(seed);
  const n = Math.round(((x1 - x0) * (y1 - y0)) / (260 * 260));
  const banks = Array.from({ length: n }, () => {
    const rx = 160 + rand() * 280;
    const ry = rx * (0.35 + rand() * 0.3);
    const cx = x0 + rand() * (x1 - x0);
    const cy = y0 + rand() * (y1 - y0);
    return `<ellipse cx="${fmt(cx)}" cy="${fmt(cy)}" rx="${fmt(rx)}" ry="${fmt(ry)}" transform="rotate(${fmt((rand() - 0.5) * 30)} ${fmt(cx)} ${fmt(cy)})" fill="url(#mistBank)" opacity="${(0.5 + rand() * 0.5).toFixed(2)}" />`;
  });
  return `<clipPath id="mistClip-${kind}"><path d="${rings.map(ringPath).join('')}" /></clipPath>
  <g clip-path="url(#mistClip-${kind})" class="mist-${kind}">${banks.join('')}</g>`;
}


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
  <g class="graticule">${Array.from({ length: Math.floor(W / 125) }, (_, i) => `<line x1="${(i + 1) * 125}" y1="0" x2="${(i + 1) * 125}" y2="${H}" />`).join('')}${Array.from({ length: Math.floor(H / 125) }, (_, i) => `<line x1="0" y1="${(i + 1) * 125}" x2="${W}" y2="${(i + 1) * 125}" />`).join('')}</g>
  ${PARALLELS.map((p) => `<line class="parallel${p.equator ? ' equator' : ''}" x1="0" y1="${fmt(p.y * S)}" x2="${W}" y2="${fmt(p.y * S)}" />`).join('\n  ')}

  <!-- Hauts-fonds -->
  <path d="${allLand}" class="shelf" stroke-width="44" stroke-opacity="0.04" />
  <path d="${allLand}" class="shelf" stroke-width="18" stroke-opacity="0.08" />

  <!-- Terres -->
  ${lands.map((l) => `<path d="${l.d}" fill="${LAND_FILL[l.kind]}" />`).join('\n  ')}
  ${countries.map((c) => `<path id="country-${c.id}" d="${c.d}" fill="${COUNTRY_FILL[c.id] ?? '#3b3427'}" />`).join('\n  ')}
  <path d="${highlands}" fill="url(#stipple)" />
  <path d="${allLand}" fill="url(#hatch)" />

  <!-- Brume : Terres Abandonnées des Dieux et Continent Ouest -->
  ${mistBanks('forsaken', 71)}
  ${mistBanks('west', 72)}

  <!-- Rivières, frontières, côtes -->
  <g clip-path="url(#landClip)"><path d="${rivers}" class="river-bank" /><path d="${streams}" class="river-bank stream" /><path d="${rivers}" class="river" /><path d="${streams}" class="river stream" /></g>
  <path d="${borders}" class="border" clip-path="url(#landClip)" />
  <path d="${allLand}" class="coast" />

  <!-- Reliefs -->
  <g>${geo.relief.map(relief).join('')}</g>

  <!-- Banquise -->
  <path d="${ice}" fill="url(#ice)" stroke="#e2d5b5" stroke-opacity="0.6" stroke-width="2" />
  <path d="${ice}" fill="url(#hatch)" />

  ${compass(3500, 1830, 95)}

  <!-- Cadre -->
  <rect x="8" y="8" width="${W - 16}" height="${H - 16}" fill="none" stroke="#c5a059" stroke-width="5" />
  <rect x="24" y="24" width="${W - 48}" height="${H - 48}" fill="none" stroke="#c5a059" stroke-opacity="0.45" stroke-width="1.5" />
</svg>
`;

mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(OUT, svg);
console.log(`Carte écrite : ${OUT} (${(svg.length / 1024).toFixed(0)} Ko)`);

// --- Terres cachées par le brouillard anti-spoil (voir src/lib/fog.ts) ---
// Continent Ouest, Terres Abandonnées et îles voisines, contours grossiers (le brouillard
// les déborde largement). Les îles proches de la boussole restent visibles.
const COMPASS = { x: 3500, y: 1830, r: 220 };
const FOG_X = { left: 1330, right: 3410 };
const bbox = (ring) => {
  const xs = ring.map((p) => p[0]);
  const ys = ring.map((p) => p[1]);
  return { cx: (Math.min(...xs) + Math.max(...xs)) / 2, cy: (Math.min(...ys) + Math.max(...ys)) / 2 };
};
const fogRings = [];
for (const land of geo.land) {
  for (const ring of land.rings) {
    const { cx, cy } = bbox(ring);
    const hidden =
      land.kind === 'west' ||
      land.kind === 'forsaken' ||
      (land.kind === 'island' && (cx < FOG_X.left || cx > FOG_X.right) && Math.hypot(cx - COMPASS.x, cy - COMPASS.y) > COMPASS.r);
    if (!hidden) continue;
    const step = Math.max(1, Math.floor(ring.length / 200));
    const pts = ring.filter((_, i) => i % step === 0).map(([x, y]) => [Math.round(x), Math.round(y)]);
    if (pts.length >= 3) fogRings.push(pts);
  }
}
const FOG_OUT = resolve(here, '../src/data/fog-shape.json');
writeFileSync(FOG_OUT, JSON.stringify({ compass: { x: 3500, y: 1830 }, rings: fogRings }));
console.log(`Brouillard écrit : ${FOG_OUT} (${fogRings.length} contours)`);

// --- Contours des pays, pour les rendre cliquables (voir src/data/countries.ts) ---
const COUNTRY_OUT = resolve(here, '../src/data/country-shapes.json');
const countryShapes = geo.countries.map((c) => ({
  id: c.id,
  rings: c.rings.map((ring) => {
    const step = Math.max(1, Math.floor(ring.length / 300));
    return ring.filter((_, i) => i % step === 0).map(([x, y]) => [Math.round(x), Math.round(y)]);
  }),
}));
// Régions cliquables qui ne sont pas des pays du continent Nord : la Terre abandonnée des dieux
// (hors brouillard seulement, voir App.tsx) et le continent Sud, sans frontière intérieure.
const lite = (ring) => {
  const step = Math.max(1, Math.floor(ring.length / 300));
  return ring.filter((_, i) => i % step === 0).map(([x, y]) => [Math.round(x), Math.round(y)]);
};
countryShapes.push(
  { id: 'forsaken-land', rings: geo.land.filter((l) => l.kind === 'forsaken').flatMap((l) => l.rings).map(lite) },
  { id: 'south-continent', rings: geo.land.filter((l) => l.kind === 'south').flatMap((l) => l.rings).map(lite) },
);
writeFileSync(COUNTRY_OUT, JSON.stringify(countryShapes));
console.log(`Pays écrits : ${COUNTRY_OUT} (${countryShapes.length} pays)`);
