/**
 * Frontières communes entre pays, tracées une seule fois. Si chaque pays traçait son propre
 * contour, une frontière partagée serait dessinée deux fois. On garde ici les tronçons du
 * contour d'un pays qui longent le contour d'un pays suivant (à `TOLERANCE` px près) ; les
 * côtes ne sont donc pas tracées.
 */
import { distanceTo } from '../lib/geometry.mjs';
import { openPath } from '../lib/procgen.mjs';

const TOLERANCE = 6;

/** Tronçons partagés d'un contour : suites d'au moins deux points proches d'un autre pays. */
function sharedRuns(ring, isNear) {
  const near = ring.map(([x, y]) => isNear(x, y));
  const start = near.indexOf(false);
  if (start === -1) return [[...ring, ring[0]]]; // contour entièrement partagé (enclave)

  // On part d'un point « loin » pour ne pas couper un tronçon en deux au bouclage.
  const runs = [];
  let run = [];
  for (let k = 1; k <= ring.length; k++) {
    const idx = (start + k) % ring.length;
    if (near[idx]) run.push(ring[idx]);
    else {
      if (run.length >= 2) runs.push(run);
      run = [];
    }
  }
  if (run.length >= 2) runs.push(run);
  return runs;
}

/** Tracé SVG (attribut `d`) des frontières entre les pays donnés ({ rings }). */
export function sharedBorders(countries) {
  const lines = countries.flatMap((c, i) => {
    const others = countries.slice(i + 1).flatMap((o) => o.rings);
    if (!others.length) return [];
    const dist = distanceTo(others, TOLERANCE);
    return c.rings.flatMap((ring) => sharedRuns(ring, (x, y) => dist(x, y) <= TOLERANCE));
  });
  return lines.map(openPath).join('');
}
