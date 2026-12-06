/**
 * Génère les plans de ville : public/maps/cities/<ville>.svg
 *
 *   npm run generate:cities
 *
 * Chaque plan est dessiné en SVG par son module de scripts/cities/ :
 *  - Tingen d'après la géométrie extraite de la carte du roman (scripts/data/tingen-geometry.json,
 *    écrite par scripts/trace-tingen.py) ;
 *  - Backlund de façon procédurale, à partir de quartiers, d'un fleuve, de routes et de parcs.
 * Les deux reçoivent le même cartouche et le même cadre (scripts/cities/frame.mjs).
 *
 * Coordonnées en pixels, origine en haut à gauche, en [x, y]. Attention : dans
 * src/data, les lieux et étiquettes sont en [y, x].
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { backlundSvg } from './cities/backlund.mjs';
import { tingenSvg } from './cities/tingen.mjs';

const OUT_DIR = resolve(dirname(fileURLToPath(import.meta.url)), '../public/maps/cities');
const CITIES = { tingen: tingenSvg, backlund: backlundSvg };

mkdirSync(OUT_DIR, { recursive: true });
for (const [id, draw] of Object.entries(CITIES)) {
  const svg = draw();
  const out = resolve(OUT_DIR, `${id}.svg`);
  writeFileSync(out, svg);
  console.log(`Plan écrit : ${out} (${(svg.length / 1024).toFixed(0)} Ko)`);
}
