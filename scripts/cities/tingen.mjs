/**
 * Tingen : plan dessiné à partir de scripts/data/tingen-geometry.json, extrait par
 * scripts/trace-tingen.py d'après la carte de l'édition hongkongaise (formes générales).
 * Coordonnées en pixels du plan, en [x, y].
 */
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { closedPath, fmt, openPath } from '../lib/procgen.mjs';
import { FRAME_STYLE, frame } from './frame.mjs';

const geo = JSON.parse(readFileSync(resolve(dirname(fileURLToPath(import.meta.url)), '../data/tingen-geometry.json'), 'utf8'));

export const TINGEN = {
  title: 'TINGEN',
  subtitle: 'Awwa County — Loen Kingdom',
  note: 'After the map of the Hong Kong edition',
  cartouche: 'left',
  width: geo.width,
  height: 1129, // hauteur du plan d'origine : les lieux de src/data y sont placés
};

const ringsPath = (rings) => rings.map(closedPath).join('');

/**
 * Contour d'un fleuve de largeur variable : la ligne centrale décalée de part et d'autre de
 * la demi-largeur, plus un disque à chaque extrémité. `extra` élargit le tout (berges).
 */
function riverShape({ line, widths }, extra = 0) {
  const half = (i) => (widths[i] + extra) / 2;
  const left = [];
  const right = [];
  line.forEach(([x, y], i) => {
    const [xa, ya] = line[Math.max(i - 1, 0)];
    const [xb, yb] = line[Math.min(i + 1, line.length - 1)];
    const len = Math.hypot(xb - xa, yb - ya) || 1;
    const [nx, ny] = [-(yb - ya) / len, (xb - xa) / len];
    left.push([x + nx * half(i), y + ny * half(i)]);
    right.push([x - nx * half(i), y - ny * half(i)]);
  });
  const last = line.length - 1;
  const cap = ([x, y], r) => `<circle cx="${fmt(x)}" cy="${fmt(y)}" r="${fmt(r)}" />`;
  return `<path d="${closedPath([...left, ...right.reverse()])}" />${cap(line[0], half(0))}${cap(line[last], half(last))}`;
}

export function tingenSvg(c = TINGEN) {
  const { lake, plaza } = geo;
  const ground = ringsPath(geo.ground);
  const ellipse = (r, grow) =>
    `<ellipse cx="${lake.at[0]}" cy="${lake.at[1]}" rx="${fmt(lake.r[0] + grow)}" ry="${fmt(lake.r[1] + grow)}" />`;
  const line = ([[x1, y1], [x2, y2]]) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" />`;

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${c.width} ${c.height}" width="${c.width}" height="${c.height}">
  <defs>
    <radialGradient id="bg" cx="55%" cy="45%" r="75%">
      <stop offset="0%" stop-color="#1f1c17" />
      <stop offset="100%" stop-color="#0d0e12" />
    </radialGradient>
    <clipPath id="ground"><path d="${ground}" clip-rule="evenodd" /></clipPath>
  </defs>
  <style>
    .edge { fill: none; stroke: #c5a059; stroke-opacity: 0.45; stroke-width: 5; stroke-linejoin: round; }
    .field { fill: #21211a; stroke: #342f25; stroke-width: 0.5; }
    .tree { fill: #1f2a1c; }
    .park { fill: #23301f; fill-rule: evenodd; stroke: #5a5434; stroke-width: 3; stroke-linejoin: round; paint-order: stroke; }
    .lake-bank { fill: #705c3a; }
    .water { fill: #16202e; }
    .blocks { fill: #4a4030; stroke: #0b0e14; stroke-width: 1.5; stroke-linejoin: round; }
    .suburbs { fill: #4a4030; fill-rule: evenodd; stroke: #0b0e14; stroke-width: 2; stroke-linejoin: round; paint-order: stroke; }
    .road { fill: none; stroke: #6b5a3a; stroke-width: 9; stroke-linecap: round; stroke-linejoin: round; }
    .road-core { fill: none; stroke: #1a1712; stroke-width: 5; stroke-linecap: round; stroke-linejoin: round; }
    .plaza { fill: #23301f; stroke: #5a5434; stroke-width: 2; }
    .bank { fill: #705c3a; }
    .bridge { stroke: #c5a059; stroke-width: 12; }
    .bridge-core { stroke: #4a4030; stroke-width: 7; }
    ${FRAME_STYLE}
  </style>

  <rect width="${c.width}" height="${c.height}" fill="url(#bg)" />

  <!-- Ville : liseré doré, puis sol teinté par quartier -->
  <path d="${ground}" class="edge" />
  <g clip-path="url(#ground)">${geo.districts.map((d) => `<path d="${closedPath(d.cell)}" fill="${d.tint}" />`).join('')}</g>

  <!-- Campagne -->
  <path d="${ringsPath(geo.fields)}" class="field" />
  <g class="tree">${geo.trees.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" />`).join('')}</g>

  <!-- Parcs et étang -->
  <path d="${ringsPath(geo.parks)}" class="park" />
  <g class="lake-bank">${ellipse(lake, 3)}</g>
  <g class="water">${ellipse(lake, 0)}</g>

  <!-- Îlots et faubourgs -->
  <path d="${ringsPath(geo.blocks)}" class="blocks" />
  <path d="${ringsPath(geo.suburbs)}" class="suburbs" />

  <!-- Avenues et place centrale -->
  ${geo.roads.map((r) => `<path d="${openPath(r)}" class="road" />`).join('')}
  ${geo.roads.map((r) => `<path d="${openPath(r)}" class="road-core" />`).join('')}
  <circle cx="${plaza.at[0]}" cy="${plaza.at[1]}" r="${fmt(plaza.r - 1)}" class="plaza" />

  <!-- Fleuves et ponts -->
  <g class="bank">${geo.rivers.map((r) => riverShape(r, 6)).join('')}</g>
  <g class="water">${geo.rivers.map((r) => riverShape(r)).join('')}</g>
  <g class="bridge">${geo.bridges.map(line).join('')}</g>
  <g class="bridge-core">${geo.bridges.map(line).join('')}</g>

${frame(c)}
</svg>
`;
}
