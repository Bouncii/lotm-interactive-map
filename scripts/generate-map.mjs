/**
 * Génère la carte du monde et les contours dont l'application a besoin :
 *   - public/maps/lotm-world.svg : la carte ;
 *   - src/data/fog-shape.json : les terres cachées par le brouillard anti-spoil ;
 *   - src/data/country-shapes.json : les pays et continents cliquables.
 *
 *   npm run generate:map
 *
 * La géométrie (côtes, pays, rivières, banquise, reliefs) vient de
 * scripts/data/world-geometry.json, extrait des cartes de référence par
 * scripts/trace-reference.py. Ce script ne fait que la mise en forme (voir scripts/world/).
 * Coordonnées en [x, y], origine en haut à gauche.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { extraIslets, shrinkArctic } from './world/decor.mjs';
import { clickableShapes, fogShape } from './world/shapes.mjs';
import { worldSvg } from './world/svg.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const OUT = {
  svg: resolve(here, '../public/maps/lotm-world.svg'),
  fog: resolve(here, '../src/data/fog-shape.json'),
  shapes: resolve(here, '../src/data/country-shapes.json'),
};

const geo = JSON.parse(readFileSync(resolve(here, 'data/world-geometry.json'), 'utf8'));
geo.land.push({ kind: 'island', rings: extraIslets() });
geo.ice = shrinkArctic(geo.ice, geo.height);

const svg = worldSvg(geo);
mkdirSync(dirname(OUT.svg), { recursive: true });
writeFileSync(OUT.svg, svg);
console.log(`Carte écrite : ${OUT.svg} (${(svg.length / 1024).toFixed(0)} Ko)`);

const fog = fogShape(geo);
writeFileSync(OUT.fog, JSON.stringify(fog));
console.log(`Brouillard écrit : ${OUT.fog} (${fog.rings.length} contours)`);

const shapes = clickableShapes(geo);
writeFileSync(OUT.shapes, JSON.stringify(shapes));
console.log(`Zones cliquables écrites : ${OUT.shapes} (${shapes.length} zones)`);
