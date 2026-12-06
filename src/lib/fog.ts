import fogShape from '../data/fog-shape.json';
import type { MapImage, MapPoint, VolumeId } from '../data/types';

/**
 * Brouillard anti-spoil sur la carte du monde : il cache le Continent Ouest et les Terres
 * Abandonnées des Dieux (avec leurs îles) jusqu'au tome indiqué.
 *
 * Les terres à cacher (src/data/fog-shape.json, écrit par `npm run generate:map`) sont
 * largement débordées puis floutées, et le bord est déformé par du bruit : le brouillard
 * a une forme de nuage qui ne trahit pas les côtes. La boussole reste dégagée.
 */
export const FOG = {
  /** Premier tome où le brouillard est levé (6 = Lightseeker). */
  revealVolume: 6 as VolumeId,
  /** Débordement du brouillard autour des terres cachées (px de carte). */
  margin: 150,
  /** Flou du bord (px de carte). */
  blur: 110,
  /** Rayon dégagé autour de la boussole (px de carte). */
  compassClear: 150,
  /**
   * Lieux affichés par-dessus le brouillard, même avant le tome qui le lève : la Cité d'Argent et
   * les sites qu'elle explore, connus du lecteur dès les volumes 2 et 3 (chacun reste soumis à son
   * propre `revealVolume`).
   */
  visibleIds: ['city-of-silver', 'giant-kings-court', 'afternoon-town', 'true-creators-temple', 'sea-of-ruins'],
  /** Étiquettes affichées par-dessus le brouillard : la mer des Ruines, explorée dès le volume 3. */
  visibleLabels: ['ruins-sea'],
  /** Nappes ajoutées à la main : [x, y, rayon x, rayon y] en px de carte. */
  extra: [
    [560, 1820, 620, 330], // l'Ouest descend plus bas, vers le sud
  ] as [number, number, number, number][],
};

export const isFogActive = (volume: VolumeId) => volume < FOG.revealVolume;

/** Résolution du calcul : 1 px de champ = K px de carte. */
const K = 5;

interface Field {
  w: number;
  h: number;
  /** Opacité du brouillard, 0 à 1. */
  alpha: Float32Array;
}

/** Bruit de valeur lissé, en octaves (de `big` px à 4 px de champ). */
function makeNoise(w: number, h: number, big: number, seed: number) {
  let s = seed;
  const rand = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
  const out = new Float32Array(w * h);
  let total = 0;
  for (let cell = big, amp = 1; cell >= 4; cell /= 2, amp *= 0.55) {
    const gw = Math.ceil(w / cell) + 2;
    const grid = Array.from({ length: gw * (Math.ceil(h / cell) + 2) }, rand);
    for (let y = 0; y < h; y++) {
      const gy = y / cell;
      const y0 = Math.floor(gy);
      const ty = gy - y0;
      const sy = ty * ty * (3 - 2 * ty);
      for (let x = 0; x < w; x++) {
        const gx = x / cell;
        const x0 = Math.floor(gx);
        const tx = gx - x0;
        const sx = tx * tx * (3 - 2 * tx);
        const i = y0 * gw + x0;
        const a = grid[i] + (grid[i + 1] - grid[i]) * sx;
        const b = grid[i + gw] + (grid[i + gw + 1] - grid[i + gw]) * sx;
        out[y * w + x] += (a + (b - a) * sy) * amp;
      }
    }
    total += amp;
  }
  for (let i = 0; i < out.length; i++) out[i] /= total;
  return out;
}

/** Flou par boîtes successives (≈ gaussien), sur place. */
function blur(src: Float32Array, w: number, h: number, r: number) {
  const tmp = new Float32Array(src.length);
  for (let pass = 0; pass < 3; pass++) {
    for (let y = 0; y < h; y++) {
      let acc = 0;
      for (let x = -r; x <= r; x++) acc += src[y * w + Math.min(w - 1, Math.max(0, x))];
      for (let x = 0; x < w; x++) {
        tmp[y * w + x] = acc / (2 * r + 1);
        acc += src[y * w + Math.min(w - 1, x + r + 1)] - src[y * w + Math.max(0, x - r)];
      }
    }
    for (let x = 0; x < w; x++) {
      let acc = 0;
      for (let y = -r; y <= r; y++) acc += tmp[Math.min(h - 1, Math.max(0, y)) * w + x];
      for (let y = 0; y < h; y++) {
        src[y * w + x] = acc / (2 * r + 1);
        acc += tmp[Math.min(h - 1, y + r + 1) * w + x] - tmp[Math.max(0, y - r) * w + x];
      }
    }
  }
}

const smooth = (a: number, b: number, v: number) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

let field: Field | null = null;

function fogField(image: MapImage): Field {
  if (field) return field;
  const w = Math.ceil(image.width / K);
  const h = Math.ceil(image.height / K);

  // 1. Terres cachées, débordées de `margin` (trait épais autour du remplissage).
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  ctx.scale(1 / K, 1 / K);
  ctx.fillStyle = ctx.strokeStyle = '#fff';
  ctx.lineWidth = FOG.margin * 2;
  ctx.lineJoin = ctx.lineCap = 'round';
  for (const ring of fogShape.rings as number[][][]) {
    ctx.beginPath();
    ring.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  for (const [x, y, rx, ry] of FOG.extra) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  const px = ctx.getImageData(0, 0, w, h).data;
  const mask = new Float32Array(w * h);
  for (let i = 0; i < mask.length; i++) mask[i] = px[i * 4] / 255;

  // 2. Flou, puis seuil déformé par un bruit à grandes ondulations : bord en volutes.
  blur(mask, w, h, Math.round(FOG.blur / K / 2));
  const warp = makeNoise(w, h, 48, 11);
  const { x: cx, y: cy } = fogShape.compass;
  const alpha = new Float32Array(w * h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      const v = mask[i] + (warp[i] - 0.5) * 0.9;
      const clear = smooth(FOG.compassClear, FOG.compassClear + 60, Math.hypot(x * K - cx, y * K - cy));
      alpha[i] = smooth(0.22, 0.62, v) * clear;
    }
  }
  field = { w, h, alpha };
  return field;
}

/** Un point de la carte du monde est-il caché par le brouillard ? */
export function isUnderFog([y, x]: MapPoint, image: MapImage) {
  const f = fogField(image);
  const fx = Math.min(f.w - 1, Math.max(0, Math.round(x / K)));
  const fy = Math.min(f.h - 1, Math.max(0, Math.round(y / K)));
  return f.alpha[fy * f.w + fx] > 0.35;
}

let texture: HTMLCanvasElement | null = null;

/** Texture du brouillard, à 1/K de la carte : agrandie au dessin, elle reste douce. */
export function fogCanvas(image: MapImage): HTMLCanvasElement {
  if (texture) return texture;
  const { w, h, alpha } = fogField(image);
  const noise = makeNoise(w, h, 64, 7);
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(w, h);
  for (let i = 0; i < w * h; i++) {
    const n = noise[i];
    img.data[i * 4] = 38 + n * 70;
    img.data[i * 4 + 1] = 42 + n * 72;
    img.data[i * 4 + 2] = 54 + n * 78;
    img.data[i * 4 + 3] = alpha[i] * 255;
  }
  ctx.putImageData(img, 0, 0);
  texture = canvas;
  return canvas;
}
