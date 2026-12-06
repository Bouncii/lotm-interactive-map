/**
 * Reliefs de la carte du monde : chaînes de montagnes gravées, collines et forêts, d'après les
 * tracés de scripts/data/world-geometry.json (`relief`).
 */
import { along, lerp } from '../lib/geometry.mjs';
import { fmt, rng } from '../lib/procgen.mjs';

const P = (x, y) => `${fmt(x)},${fmt(y)}`;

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
    // Normale au tracé, pour placer les contreforts de part et d'autre.
    const [xa, ya] = spine[Math.max(i - 1, 0)];
    const [xb, yb] = spine[Math.min(i + 1, spine.length - 1)];
    const len = Math.hypot(xb - xa, yb - ya) || 1;
    const [nx, ny] = [-(yb - ya) / len, (xb - xa) / len];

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

/** Collines semées au hasard dans un disque de rayon `m.r`. */
function hills(m, rand, s) {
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

/** Double rangée d'arbres le long du tracé. */
const forest = (m, s) =>
  along(m.pts, s * 0.9)
    .flatMap(([x, y]) => [tree(x - s * 0.6, y, s * 0.55), tree(x + s * 0.6, y + s * 0.3, s * 0.5)])
    .join('');

/**
 * Dessin d'un relief. `index` fixe la graine du hasard (rendu identique d'une génération à
 * l'autre) ; `scale` est l'échelle de la carte par rapport à la carte 1 d'origine.
 */
export function relief(m, index, scale) {
  const rand = rng(900 + index);
  const s = 2.2 * scale;
  if (m.kind === 'range') return range(m, rand, s * 1.6 * (m.size ?? 1));
  if (m.kind === 'hills') return hills(m, rand, s);
  if (m.kind === 'forest') return forest(m, s);
  return '';
}
