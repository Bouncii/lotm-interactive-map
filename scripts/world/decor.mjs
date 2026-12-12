/** Décors de la carte du monde : îlots ajoutés, brume des terres inconnues, boussole. */
import { closedPath, fmt, rng, roughen } from '../lib/procgen.mjs';

/**
 * Îlots cités par le roman mais absents des cartes de référence ([x, y], rayon) : sans eux, les
 * lieux qui s'y trouvent (src/data/lotmLocations.ts) seraient posés en pleine mer.
 */
const EXTRA_ISLETS = [
  { name: 'Utopia', at: [2668, 1212], r: 7 },
  { name: 'Inverted Mausoleum', at: [2470, 1180], r: 6 },
  { name: 'Primitive Island (Sonia Sea)', at: [3060, 1080], r: 10 },
];

/** Contours irréguliers des îlots ajoutés, à verser dans les terres (kind « island »). */
export function extraIslets() {
  return EXTRA_ISLETS.map(({ at: [cx, cy], r }, i) => {
    const base = Array.from({ length: 7 }, (_, k) => {
      const a = (k / 7) * Math.PI * 2;
      const rr = r * (k % 2 ? 0.8 : 1.1);
      return [cx + Math.cos(a) * rr * 1.25, cy + Math.sin(a) * rr];
    });
    return roughen(base, 700 + i, 3, 0.35).map(([x, y]) => [+x.toFixed(1), +y.toFixed(1)]);
  });
}

/**
 * Brume : nappes d'ellipses en dégradé radial, découpées à la forme des terres `rings`.
 * Pas de filtre ni de motif : à fort zoom, un motif (pattern) doit être matérialisé
 * à la résolution de l'écran, ce qui bloquait le rendu des tuiles plusieurs centaines de ms.
 */
export function mistBanks(kind, rings, seed) {
  if (!rings.length) return '';
  const xs = rings.flat().map((p) => p[0]);
  const ys = rings.flat().map((p) => p[1]);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const rand = rng(seed);
  const n = Math.round(((x1 - x0) * (y1 - y0)) / (260 * 260));
  const banks = Array.from({ length: n }, () => {
    const rx = 160 + rand() * 280;
    const ry = rx * (0.35 + rand() * 0.3);
    const cx = x0 + rand() * (x1 - x0);
    const cy = y0 + rand() * (y1 - y0);
    return `<ellipse cx="${fmt(cx)}" cy="${fmt(cy)}" rx="${fmt(rx)}" ry="${fmt(ry)}" transform="rotate(${fmt((rand() - 0.5) * 30)} ${fmt(cx)} ${fmt(cy)})" fill="url(#mistBank)" opacity="${(0.5 + rand() * 0.5).toFixed(2)}" />`;
  });
  return `<clipPath id="mistClip-${kind}"><path d="${rings.map(closedPath).join('')}" /></clipPath>
  <g clip-path="url(#mistClip-${kind})" class="mist-${kind}">${banks.join('')}</g>`;
}

/** Lettre « N » dessinée en tracé : aucun texte dans le SVG (le texte est coûteux à rastériser en tuiles). */
const northGlyph = (cx, cy, h) =>
  `M${fmt(cx - h * 0.35)},${fmt(cy + h / 2)} L${fmt(cx - h * 0.35)},${fmt(cy - h / 2)} L${fmt(cx + h * 0.35)},${fmt(cy + h / 2)} L${fmt(cx + h * 0.35)},${fmt(cy - h / 2)}`;

/** Rose des vents à 16 branches, centrée en (cx, cy), de rayon r. */
export function compass(cx, cy, r) {
  const pts = [];
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2 - Math.PI / 2;
    const long = i % 4 === 0 ? r : i % 2 === 0 ? r * 0.62 : r * 0.4;
    const a1 = a - Math.PI / 16;
    const a2 = a + Math.PI / 16;
    const w = r * 0.12;
    pts.push(
      `<path d="M${cx},${cy} L${fmt(cx + Math.cos(a1) * w)},${fmt(cy + Math.sin(a1) * w)} L${fmt(cx + Math.cos(a) * long)},${fmt(cy + Math.sin(a) * long)} Z" fill="${i % 2 ? '#8a6d35' : '#c5a059'}" />`,
      `<path d="M${cx},${cy} L${fmt(cx + Math.cos(a2) * w)},${fmt(cy + Math.sin(a2) * w)} L${fmt(cx + Math.cos(a) * long)},${fmt(cy + Math.sin(a) * long)} Z" fill="${i % 2 ? '#5a4520' : '#7d6232'}" />`,
    );
  }
  return `
  <g opacity="0.85">
    <circle cx="${cx}" cy="${cy}" r="${r * 1.12}" fill="none" stroke="#c5a059" stroke-width="3" />
    <circle cx="${cx}" cy="${cy}" r="${r * 1.2}" fill="none" stroke="#c5a059" stroke-width="1.2" stroke-dasharray="4 7" />
    ${pts.join('')}
    <circle cx="${cx}" cy="${cy}" r="${r * 0.1}" fill="#8a1c1c" stroke="#c5a059" />
    <path d="${northGlyph(cx, cy - r * 1.42, r * 0.32)}" fill="none" stroke="#c5a059" stroke-width="${fmt(r * 0.06)}" stroke-linejoin="miter" />
  </g>`;
}

/** Part de sa hauteur que garde la banquise arctique, tassée vers le haut de la carte. */
const ARCTIC_SCALE = 0.55;

/**
 * Banquise arctique réduite : ses glaçons, collés à la côte nord du Feysac, sont retirés, et la
 * calotte est tassée vers le haut. Elle s'arrête ainsi bien avant le Feysac, et le brouillard
 * anti-spoil (src/lib/fog.ts) la couvre sans toucher la côte. La banquise antarctique est gardée.
 */
export function shrinkArctic(ice, height) {
  const top = ice.filter((ring) => ring.every(([, y]) => y < height / 2));
  const cap = top.reduce((a, b) => (b.length > a.length ? b : a));
  const y0 = Math.min(...cap.map(([, y]) => y));
  const shrunk = cap.map(([x, y]) => [x, +(y0 + (y - y0) * ARCTIC_SCALE).toFixed(1)]);
  return [shrunk, ...ice.filter((ring) => !top.includes(ring))];
}
