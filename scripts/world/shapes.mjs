/**
 * Contours exportés pour l'application : le brouillard anti-spoil (src/lib/fog.ts) et les zones
 * cliquables, pays et continents (src/data/countries.ts).
 */
import { bboxCenter, lighten } from '../lib/geometry.mjs';
import { COMPASS } from './style.mjs';

/** Îles du large cachées avec les terres inconnues : hors de cette bande de x, sauf près de la boussole. */
const FOG_X = { left: 1330, right: 3410 };
const COMPASS_CLEAR = 220;

/**
 * Terres cachées par le brouillard : Continent Ouest, Terre abandonnée des dieux et îles
 * voisines. Contours grossiers, le brouillard les déborde largement.
 */
export function fogShape(geo) {
  const rings = [];
  for (const land of geo.land) {
    for (const ring of land.rings) {
      const { cx, cy } = bboxCenter(ring);
      const offshore = (cx < FOG_X.left || cx > FOG_X.right) && Math.hypot(cx - COMPASS.x, cy - COMPASS.y) > COMPASS_CLEAR;
      const hidden = land.kind === 'west' || land.kind === 'forsaken' || (land.kind === 'island' && offshore);
      if (!hidden) continue;
      const pts = lighten(ring, 200);
      if (pts.length >= 3) rings.push(pts);
    }
  }
  return { compass: { x: COMPASS.x, y: COMPASS.y }, rings };
}

/**
 * Zones cliquables : les pays du continent Nord, puis deux continents entiers, la Terre
 * abandonnée des dieux (cliquable une fois le brouillard levé, voir src/lib/fog.ts) et le
 * continent Sud, sans frontière intérieure.
 */
export function clickableShapes(geo) {
  const landRings = (kind) => geo.land.filter((l) => l.kind === kind).flatMap((l) => l.rings);
  return [
    ...geo.countries.map((c) => ({ id: c.id, rings: c.rings.map((r) => lighten(r, 300)) })),
    { id: 'forsaken-land', rings: landRings('forsaken').map((r) => lighten(r, 300)) },
    { id: 'south-continent', rings: landRings('south').map((r) => lighten(r, 300)) },
  ];
}
