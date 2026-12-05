/** Outils de génération procédurale partagés par les scripts de cartes. */

// --- Générateur pseudo-aléatoire à graine fixe (mulberry32) -----------------
export function rng(seed) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Déplacement du point milieu sur un contour fermé. */
export function roughen(points, seed, depth = 5, rough = 0.32) {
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
export function roughenLine(points, seed, depth = 4, rough = 0.25) {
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

export const fmt = (n) => n.toFixed(1);
export const closedPath = (pts) => `M${pts.map(([x, y]) => `${fmt(x)},${fmt(y)}`).join('L')}Z`;
export const openPath = (pts) => `M${pts.map(([x, y]) => `${fmt(x)},${fmt(y)}`).join('L')}`;

export function ellipse(cx, cy, rx, ry, n = 9) {
  return Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
  });
}
