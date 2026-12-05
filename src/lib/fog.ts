import type { MapImage, MapPoint, VolumeId } from '../data/types';

/**
 * Brouillard anti-spoil sur la carte du monde : il cache le Continent Ouest (bord gauche,
 * et son extrémité qui revient par la droite) et les Terres Abandonnées des Dieux (bord droit)
 * jusqu'au tome indiqué. Les bandes couvrent toute la hauteur, pour que la forme des côtes
 * ne se devine pas.
 */
export const FOG = {
  /** Premier tome où le brouillard est levé (6 = Lightseeker). */
  revealVolume: 6 as VolumeId,
  /** Tout ce qui est à gauche de cette abscisse est dans le brouillard. */
  leftEdge: 1330,
  /** Tout ce qui est à droite de cette abscisse est dans le brouillard. */
  rightEdge: 3410,
  /** Largeur du fondu (px de carte), de part et d'autre du bord. */
  feather: 45,
};

export const isFogActive = (volume: VolumeId) => volume < FOG.revealVolume;

/** Un point de la carte du monde est-il caché par le brouillard ? */
export const isUnderFog = ([, x]: MapPoint) => x < FOG.leftEdge || x > FOG.rightEdge;

/** Bruit de valeur lissé, en octaves : donne au brouillard un aspect nuageux. */
function makeNoise(w: number, h: number, seed = 7) {
  let s = seed;
  const rand = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
  const out = new Float32Array(w * h);
  let total = 0;
  for (let cell = 64, amp = 1; cell >= 4; cell /= 2, amp *= 0.55) {
    const gw = Math.ceil(w / cell) + 2;
    const gh = Math.ceil(h / cell) + 2;
    const grid = Array.from({ length: gw * gh }, rand);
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
        const a = grid[y0 * gw + x0] + (grid[y0 * gw + x0 + 1] - grid[y0 * gw + x0]) * sx;
        const b = grid[(y0 + 1) * gw + x0] + (grid[(y0 + 1) * gw + x0 + 1] - grid[(y0 + 1) * gw + x0]) * sx;
        out[y * w + x] += (a + (b - a) * sy) * amp;
      }
    }
    total += amp;
  }
  for (let i = 0; i < out.length; i++) out[i] /= total;
  return out;
}

let cache: HTMLCanvasElement | null = null;

/**
 * Texture du brouillard, à la taille de la carte divisée par 5 : elle est agrandie au dessin,
 * ce qui la rend douce. Calculée une seule fois.
 */
export function fogCanvas(image: MapImage): HTMLCanvasElement {
  if (cache) return cache;
  const k = 5;
  const w = Math.ceil(image.width / k);
  const h = Math.ceil(image.height / k);
  const noise = makeNoise(w, h);
  const edge = makeNoise(1, h, 31); // ondulation du bord, le long de la hauteur
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(w, h);
  const f = FOG.feather;
  for (let y = 0; y < h; y++) {
    const wobble = (edge[y] - 0.5) * 2 * f; // le bord ondule sans dépasser le fondu
    for (let x = 0; x < w; x++) {
      const X = x * k;
      // Distance à l'intérieur du brouillard (positive dedans).
      const inside = Math.max(FOG.leftEdge - X, X - FOG.rightEdge) + wobble * 0.5;
      const t = Math.min(1, Math.max(0, (inside + f) / (2 * f)));
      const alpha = t * t * (3 - 2 * t);
      const n = noise[y * w + x];
      const i = (y * w + x) * 4;
      img.data[i] = 38 + n * 70;
      img.data[i + 1] = 42 + n * 72;
      img.data[i + 2] = 54 + n * 78;
      img.data[i + 3] = alpha * 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  cache = canvas;
  return canvas;
}
