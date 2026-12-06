/**
 * Backlund : plan procédural, dessiné à partir de quartiers, d'un fleuve, de routes et de parcs.
 *
 * Interprétation : topologie du roman et de la carte schématique (r/LordofTheMysteries) —
 * la Tussock coule vers le sud-est et coupe la ville en deux, un seul pont ; proportions et
 * repères (East immense, usines de St. George) repris de la carte du MMO.
 */
import { segmentDistance } from '../lib/geometry.mjs';
import { closedPath, fmt, openPath, rng, roughen, roughenLine } from '../lib/procgen.mjs';
import { FRAME_STYLE, frame } from './frame.mjs';

export const BACKLUND = {
  title: 'BACKLUND',
  subtitle: 'Capital of the Loen Kingdom',
  note: 'Interpretive map after the novel and fan maps',
  cartouche: 'left',
  width: 1800,
  height: 1720,
  seed: 2000,
  river: {
    pts: [[-60, 80], [33, 255], [170, 690], [352, 910], [595, 1055], [925, 1173], [1222, 1250], [1415, 1345], [1660, 1485], [1860, 1700]],
    width: 115,
  },
  bridges: [[[1028, 1110], [982, 1278]]],
  roads: [
    [[250, 560], [700, 600], [1100, 780], [1620, 700]],
    [[900, 90], [950, 500], [1028, 1110]],
    [[982, 1278], [900, 1450], [720, 1620]],
    [[982, 1278], [1300, 1500], [1560, 1650]],
    [[330, 330], [800, 250], [1260, 300]],
    [[1100, 757], [1400, 900], [1690, 1100]],
    [[250, 720], [500, 850], [760, 1010]],
    [[500, 1120], [800, 1300], [982, 1278]],
  ],
  districts: [
    // West Borough
    { pts: [[80, 225], [210, 210], [350, 427], [615, 550], [505, 958], [360, 840], [220, 675]], tint: '#3a3226', angle: 0.12 },
    // Empress Borough
    { pts: [[210, 210], [623, 115], [800, 400], [720, 590], [615, 550], [350, 427]], tint: '#40352a', angle: -0.1 },
    // North Borough
    { pts: [[623, 115], [1007, 83], [1280, 283], [1125, 403], [800, 400]], tint: '#2e2a22', angle: 0.05 },
    // Hillston Borough
    { pts: [[800, 400], [1125, 403], [1280, 283], [1380, 398], [1100, 757], [720, 590]], tint: '#373024', angle: -0.05 },
    // Cherwood Borough
    { pts: [[615, 550], [720, 590], [1100, 757], [961, 980], [885, 1103], [505, 958]], tint: '#332d22', angle: 0.35 },
    // East Borough
    { pts: [[1380, 398], [1635, 565], [1633, 960], [1715, 1145], [1620, 1400], [1265, 1205], [1150, 1050], [961, 980], [1100, 757]], tint: '#2a2720', angle: -0.2 },
    // Backlund Bridge
    { pts: [[885, 1103], [961, 980], [1150, 1050], [1265, 1205], [1045, 1155]], tint: '#262420', angle: 0.25 },
    // South Borough
    { pts: [[360, 985], [685, 1155], [850, 1200], [880, 1350], [1100, 1420], [1035, 1515], [800, 1475], [430, 1195]], tint: '#2c2820', angle: 0.4 },
    // South of the Bridge
    { pts: [[850, 1200], [965, 1240], [1180, 1295], [1100, 1420], [880, 1350]], tint: '#282520', angle: 0.25 },
    // St. George Borough : usines
    { pts: [[1180, 1295], [1415, 1405], [1625, 1525], [1545, 1640], [1290, 1620], [1035, 1515], [1100, 1420]], tint: '#24272b', angle: 0.45 },
  ],
  parks: [[[165, 330], 38], [[470, 300], 55], [[1200, 500], 35], [[560, 1400], 45], [[1480, 760], 30]],
  countryside: true,
};

/** Le point est-il dans le polygone (règle pair-impair) ? */
function pointInPolygon([x, y], pts) {
  let inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i];
    const [xj, yj] = pts[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

/** Distance d'un point à une polyligne. */
function distToPolyline([x, y], pts) {
  let best = Infinity;
  for (let i = 0; i < pts.length - 1; i++) best = Math.min(best, segmentDistance(x, y, pts[i], pts[i + 1]));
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

/** Plan procédural : quartiers, fleuve, routes, parcs et pâtés de maisons générés à partir de BACKLUND. */
export function backlundSvg(c = BACKLUND) {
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
    ${FRAME_STYLE}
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

${frame(c)}
</svg>
`;
}
