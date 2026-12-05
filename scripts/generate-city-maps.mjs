/**
 * Génère les plans de ville schématiques : public/maps/cities/<ville>.svg
 *
 *   npm run generate:cities
 *
 * Coordonnées en pixels, origine en haut à gauche, en [x, y]. Attention : dans
 * src/data, les lieux et étiquettes sont en [y, x].
 * Les quartiers suivent ce que dit le roman quand c'est connu (Tussock, docks,
 * quartier universitaire…). Leur disposition exacte reste indicative.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { closedPath, fmt, openPath, rng, roughen, roughenLine } from './lib/procgen.mjs';

const OUT_DIR = resolve(dirname(fileURLToPath(import.meta.url)), '../public/maps/cities');

const CITIES = {
  tingen: {
    title: 'TINGEN',
    subtitle: "Comté d'Awwa — Royaume de Loen",
    width: 1600,
    height: 1100,
    seed: 1000,
    river: { pts: [[900, -20], [880, 250], [950, 450], [905, 650], [985, 850], [950, 1120]], width: 70 },
    bridges: [[[820, 180], [960, 200]], [[860, 520], [1010, 510]], [[880, 760], [1050, 780]]],
    roads: [
      [[60, 420], [600, 440], [1500, 400]],
      [[600, 40], [620, 600], [560, 1080]],
      [[200, 980], [700, 760], [1200, 700], [1580, 900]],
      [[1100, 60], [1200, 560]],
    ],
    districts: [
      { pts: [[300, 40], [860, 40], [870, 260], [700, 280], [420, 280], [300, 200]], tint: '#2e2a22', angle: 0.05 },
      { pts: [[60, 200], [300, 200], [420, 280], [400, 620], [250, 650], [60, 600]], tint: '#2b2820', angle: -0.08 },
      { pts: [[420, 280], [700, 280], [870, 260], [880, 450], [860, 560], [600, 600], [400, 620]], tint: '#3a3122', angle: 0.12 },
      { pts: [[60, 600], [250, 650], [400, 620], [450, 880], [250, 1000], [60, 950]], tint: '#2a2c28', angle: 0.2 },
      { pts: [[400, 620], [600, 600], [860, 560], [880, 650], [910, 900], [700, 1000], [450, 880]], tint: '#2c2820', angle: -0.15 },
      { pts: [[990, 60], [1450, 80], [1500, 500], [1100, 560], [990, 430], [970, 250]], tint: '#2b2820', angle: 0.1 },
      { pts: [[990, 470], [1100, 580], [1220, 700], [1030, 880], [1000, 700]], tint: '#262a2e', angle: 0.35 },
    ],
    parks: [[[300, 860], 50], [[700, 420], 40], [[1250, 300], 45]],
    countryside: true,
  },
  backlund: {
    title: 'BACKLUND',
    subtitle: 'Capitale du Royaume de Loen',
    width: 1800,
    height: 1200,
    seed: 2000,
    river: { pts: [[-20, 560], [400, 620], [800, 720], [1200, 700], [1500, 780], [1820, 760]], width: 90 },
    bridges: [
      [[300, 530], [320, 690]],
      [[640, 620], [650, 800]],
      [[1000, 620], [990, 800]],
      [[1350, 650], [1370, 830]],
    ],
    roads: [
      [[20, 330], [900, 360], [1780, 300]],
      [[650, 20], [640, 620]],
      [[1100, 20], [1100, 700]],
      [[200, 1180], [650, 800], [1000, 800], [1700, 1150]],
      [[40, 960], [1780, 980]],
    ],
    districts: [
      { pts: [[650, 20], [1500, 20], [1450, 140], [700, 140]], tint: '#2b2820', angle: 0 },
      { pts: [[200, 120], [650, 20], [700, 140], [640, 330], [260, 330]], tint: '#3d3324', angle: 0.08 },
      { pts: [[700, 140], [1050, 140], [1100, 380], [640, 330]], tint: '#373024', angle: -0.05 },
      { pts: [[1050, 140], [1450, 140], [1500, 380], [1100, 380]], tint: '#302b22', angle: 0.1 },
      { pts: [[60, 350], [260, 330], [640, 330], [620, 560], [300, 560], [60, 520]], tint: '#332d22', angle: -0.1 },
      { pts: [[640, 330], [1100, 380], [1500, 380], [1500, 660], [1100, 640], [800, 650], [640, 560]], tint: '#2f2a21', angle: 0.03 },
      { pts: [[20, 660], [380, 700], [420, 1000], [40, 1100]], tint: '#2a2720', angle: 0.18 },
      { pts: [[1450, 140], [1780, 160], [1780, 700], [1520, 720], [1500, 380]], tint: '#24272b', angle: 0.25 },
      { pts: [[420, 820], [1700, 850], [1700, 1180], [420, 1180]], tint: '#272622', angle: -0.12 },
    ],
    parks: [[[480, 220], 60], [[880, 250], 45], [[1150, 1020], 55]],
    countryside: false,
  },
};

// ---------------------------------------------------------------------------
function pointInPolygon([x, y], pts) {
  let inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i];
    const [xj, yj] = pts[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

function distToPolyline([x, y], pts) {
  let best = Infinity;
  for (let i = 0; i < pts.length - 1; i++) {
    const [x1, y1] = pts[i];
    const [x2, y2] = pts[i + 1];
    const dx = x2 - x1;
    const dy = y2 - y1;
    const t = Math.max(0, Math.min(1, ((x - x1) * dx + (y - y1) * dy) / (dx * dx + dy * dy)));
    best = Math.min(best, Math.hypot(x - (x1 + t * dx), y - (y1 + t * dy)));
  }
  return best;
}

/** Pâtés de maisons : grille légèrement tournée et bruitée, découpée par le quartier. */
function blocks(district, riverPts, riverWidth, roads, rand) {
  const out = [];
  const xs = district.pts.map((p) => p[0]);
  const ys = district.pts.map((p) => p[1]);
  const [minX, maxX, minY, maxY] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const cx = (minX + maxX) / 2;
  const cy = (minY + maxY) / 2;
  const cos = Math.cos(district.angle);
  const sin = Math.sin(district.angle);
  const step = 34;
  const span = Math.max(maxX - minX, maxY - minY);
  for (let gx = -span; gx < span; gx += step) {
    for (let gy = -span; gy < span; gy += step * 0.8) {
      const x = cx + gx * cos - gy * sin;
      const y = cy + gx * sin + gy * cos;
      if (!pointInPolygon([x, y], district.pts)) continue;
      if (distToPolyline([x, y], riverPts) < riverWidth / 2 + 18) continue;
      if (roads.some((r) => distToPolyline([x, y], r) < 14)) continue;
      if (rand() < 0.12) continue;
      const w = step * (0.55 + rand() * 0.25);
      const h = step * 0.8 * (0.5 + rand() * 0.25);
      out.push(
        `<rect x="${fmt(x - w / 2)}" y="${fmt(y - h / 2)}" width="${fmt(w)}" height="${fmt(h)}" transform="rotate(${fmt(
          (district.angle * 180) / Math.PI,
        )} ${fmt(x)} ${fmt(y)})" />`,
      );
    }
  }
  return out.join('');
}

function countryside(c, rand) {
  const out = [];
  // Champs et maisons éparses autour de la ville
  for (let i = 0; i < 140; i++) {
    const x = rand() * c.width;
    const y = rand() * c.height;
    if (c.districts.some((d) => pointInPolygon([x, y], d.pts))) continue;
    if (distToPolyline([x, y], c.river.pts) < c.river.width) continue;
    if (rand() < 0.5) {
      out.push(`<rect class="field" x="${fmt(x)}" y="${fmt(y)}" width="${fmt(40 + rand() * 50)}" height="${fmt(25 + rand() * 30)}" transform="rotate(${fmt(rand() * 40 - 20)} ${fmt(x)} ${fmt(y)})" />`);
    } else {
      out.push(`<circle class="tree" cx="${fmt(x)}" cy="${fmt(y)}" r="${fmt(5 + rand() * 6)}" />`);
    }
  }
  return out.join('');
}

function citySvg(id, c) {
  const rand = rng(c.seed);
  const riverPts = roughenLine(c.river.pts, c.seed + 1, 4, 0.18);
  const riverD = openPath(riverPts);
  const districtPaths = c.districts.map((d, i) => ({ ...d, d: closedPath(roughen(d.pts, c.seed + 10 + i, 3, 0.08)) }));
  const roadPaths = c.roads.map((r, i) => openPath(roughenLine(r, c.seed + 50 + i, 3, 0.1)));

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${c.width} ${c.height}" width="${c.width}" height="${c.height}">
  <defs>
    <radialGradient id="bg" cx="50%" cy="45%" r="75%">
      <stop offset="0%" stop-color="#1f1c17" />
      <stop offset="100%" stop-color="#0d0e12" />
    </radialGradient>
    <pattern id="grain" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(30)">
      <line x1="0" y1="0" x2="0" y2="10" stroke="#e2d5b5" stroke-opacity="0.035" stroke-width="2" />
    </pattern>
    <pattern id="water" width="40" height="16" patternUnits="userSpaceOnUse">
      <path d="M0,8 q10,-6 20,0 t20,0" fill="none" stroke="#c5a059" stroke-opacity="0.12" stroke-width="1" />
    </pattern>
  </defs>
  <style>
    .district { stroke: #c5a059; stroke-opacity: 0.45; stroke-width: 1.5; stroke-dasharray: 6 5; }
    .blocks rect { fill: #4a4030; stroke: #0b0e14; stroke-width: 1.5; }
    .road { fill: none; stroke: #6b5a3a; stroke-width: 9; stroke-linecap: round; stroke-linejoin: round; }
    .road-core { fill: none; stroke: #1a1712; stroke-width: 5; stroke-linecap: round; stroke-linejoin: round; }
    .bridge { stroke: #c5a059; stroke-width: 12; stroke-linecap: butt; }
    .bridge-core { stroke: #4a4030; stroke-width: 7; }
    .park { fill: #23301f; stroke: #c5a059; stroke-opacity: 0.3; }
    .field { fill: #2a2a1e; stroke: #4a4030; stroke-opacity: 0.6; }
    .tree { fill: #24311f; stroke: #e2d5b5; stroke-opacity: 0.15; }
    .title { font: 700 40px 'Cinzel', serif; fill: #e2d5b5; letter-spacing: 8px; }
    .subtitle { font: italic 18px 'IM Fell English', serif; fill: #c5a059; }
    .note { font: italic 13px 'IM Fell English', serif; fill: #b8ab8c; }
  </style>

  <rect width="${c.width}" height="${c.height}" fill="url(#bg)" />
  ${c.countryside ? `<g>${countryside(c, rand)}</g>` : ''}
  ${districtPaths.map((d) => `<path d="${d.d}" fill="${d.tint}" class="district" />`).join('\n  ')}
  <rect width="${c.width}" height="${c.height}" fill="url(#grain)" />
  ${c.parks.map(([[x, y], r]) => `<circle cx="${x}" cy="${y}" r="${r}" class="park" />`).join('')}
  <g class="blocks">${c.districts.map((d) => blocks(d, c.river.pts, c.river.width, c.roads, rand)).join('')}</g>
  ${roadPaths.map((d) => `<path d="${d}" class="road" /><path d="${d}" class="road-core" />`).join('')}

  <!-- Rivière -->
  <path d="${riverD}" fill="none" stroke="#c5a059" stroke-opacity="0.5" stroke-width="${c.river.width + 6}" stroke-linecap="round" />
  <path d="${riverD}" fill="none" stroke="#16202e" stroke-width="${c.river.width}" stroke-linecap="round" />
  <path d="${riverD}" fill="none" stroke="url(#water)" stroke-width="${c.river.width - 10}" stroke-linecap="round" />
  ${c.bridges
    .map(([[x1, y1], [x2, y2]]) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="bridge" /><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="bridge bridge-core" />`)
    .join('')}

  <!-- Cartouche -->
  <g transform="translate(${c.width - 430} ${c.height - 130})">
    <rect width="400" height="105" fill="#0b0e14" fill-opacity="0.85" stroke="#c5a059" stroke-width="2" />
    <rect x="7" y="7" width="386" height="91" fill="none" stroke="#c5a059" stroke-opacity="0.45" />
    <text x="200" y="48" text-anchor="middle" class="title">${c.title}</text>
    <text x="200" y="74" text-anchor="middle" class="subtitle">${c.subtitle}</text>
    <text x="200" y="92" text-anchor="middle" class="note">Plan schématique</text>
  </g>

  <rect x="5" y="5" width="${c.width - 10}" height="${c.height - 10}" fill="none" stroke="#c5a059" stroke-width="3" />
  <rect x="14" y="14" width="${c.width - 28}" height="${c.height - 28}" fill="none" stroke="#c5a059" stroke-opacity="0.4" />
</svg>
`;
}

mkdirSync(OUT_DIR, { recursive: true });
for (const [id, c] of Object.entries(CITIES)) {
  const svg = citySvg(id, c);
  const out = resolve(OUT_DIR, `${id}.svg`);
  writeFileSync(out, svg);
  console.log(`Plan écrit : ${out} (${(svg.length / 1024).toFixed(0)} Ko)`);
}
