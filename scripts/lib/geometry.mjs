/** Outils géométriques des scripts de cartes. Points en [x, y]. */

/** Interpolation linéaire entre deux points. */
export const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

/** Rééchantillonne une polyligne : un point environ tous les `step` pixels. */
export function along(pts, step) {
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

/** Centre de la boîte englobante d'un contour. */
export function bboxCenter(ring) {
  const xs = ring.map((p) => p[0]);
  const ys = ring.map((p) => p[1]);
  return { cx: (Math.min(...xs) + Math.max(...xs)) / 2, cy: (Math.min(...ys) + Math.max(...ys)) / 2 };
}

/** Allège un contour (au plus ~`maxPoints` points) et arrondit ses coordonnées au pixel. */
export function lighten(ring, maxPoints) {
  const step = Math.max(1, Math.floor(ring.length / maxPoints));
  return ring.filter((_, i) => i % step === 0).map(([x, y]) => [Math.round(x), Math.round(y)]);
}

/** Distance d'un point au segment [a, b]. */
export function segmentDistance(px, py, [ax, ay], [bx, by]) {
  const dx = bx - ax;
  const dy = by - ay;
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(px - ax - t * dx, py - ay - t * dy);
}

/**
 * Fonction de distance au plus proche segment des contours donnés. Les segments sont rangés
 * dans une grille (cases de `cell` px) ; seuls ceux à moins de `reach` px d'une case y sont
 * indexés, donc les distances au-delà de `reach` valent Infinity.
 */
export function distanceTo(rings, reach, cell = 40) {
  const grid = new Map();
  for (const ring of rings) {
    ring.forEach((a, i) => {
      const b = ring[(i + 1) % ring.length];
      const gx0 = Math.floor((Math.min(a[0], b[0]) - reach) / cell);
      const gx1 = Math.floor((Math.max(a[0], b[0]) + reach) / cell);
      const gy0 = Math.floor((Math.min(a[1], b[1]) - reach) / cell);
      const gy1 = Math.floor((Math.max(a[1], b[1]) + reach) / cell);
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
      best = Math.min(best, segmentDistance(x, y, a, b));
    }
    return best;
  };
}
