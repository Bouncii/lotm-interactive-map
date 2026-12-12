import fogShape from '../data/fog-shape.json';
import type { MapImage, MapPoint, VolumeId } from '../data/types';
import { boxBlur, smoothstep, valueNoise } from './raster';

/**
 * Brouillard anti-spoil sur la carte du monde : il cache le Continent Ouest, les Terres
 * Abandonnées des Dieux (avec leurs îles) et les banquises arctique et antarctique jusqu'au tome
 * indiqué.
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
  /** Parallèles cachés : les cercles polaires, dont les noms trahiraient l'Arctique et l'Antarctique. */
  hiddenLabels: ['arctic-circle', 'antarctic-circle'],
  /**
   * Pays et continents cachés : ni cliquables ni dans la recherche tant que le brouillard est là
   * (la surbrillance au survol trahirait leur forme).
   */
  hiddenCountries: ['forsaken-land'],
  /** Nappes ajoutées à la main : [x, y, rayon x, rayon y] en px de carte. */
  extra: [
    [560, 1820, 620, 330], // l'Ouest descend plus bas, vers le sud
    [1000, 1010, 330, 170], // encoche à l'est du Continent Ouest
    [120, 1430, 300, 260], // encoche sur le bord gauche de la carte
    [4980, 800, 160, 650], // bord droit de la carte, au nord
    [4900, 1800, 420, 560], // bord droit de la carte, au sud, jusqu'à la banquise
    [4600, 1290, 260, 200], // trouée entre les Terres Abandonnées et le bord sud-est
  ] as [number, number, number, number][],
  /**
   * Bandes polaires, sur toute la largeur : [y haut, y bas] en px de carte. Elles couvrent les
   * banquises sans déborder (l'Arctique s'arrête avant la côte nord du Feysac).
   */
  polar: [
    [0, 215], // Arctique
    [2180, 2570], // Antarctique
  ] as [number, number][],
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

/** Terres cachées, débordées de `margin` (trait épais autour du remplissage) : 1 dedans, 0 dehors. */
function hiddenLandMask(w: number, h: number): Float32Array {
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
  for (const [top, bottom] of FOG.polar) ctx.fillRect(0, top, w * K, bottom - top);
  const px = ctx.getImageData(0, 0, w, h).data;
  const mask = new Float32Array(w * h);
  for (let i = 0; i < mask.length; i++) mask[i] = px[i * 4] / 255;
  return mask;
}

let field: Field | null = null;

/** Opacité du brouillard en tout point, calculée une seule fois. */
function fogField(image: MapImage): Field {
  if (field) return field;
  const w = Math.ceil(image.width / K);
  const h = Math.ceil(image.height / K);
  const mask = hiddenLandMask(w, h);

  // Flou, puis seuil déformé par un bruit à grandes ondulations : bord en volutes.
  boxBlur(mask, w, h, Math.round(FOG.blur / K / 2));
  const warp = valueNoise(w, h, 48, 11);
  const { x: cx, y: cy } = fogShape.compass;
  const alpha = new Float32Array(w * h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      const v = mask[i] + (warp[i] - 0.5) * 0.9;
      const clear = smoothstep(FOG.compassClear, FOG.compassClear + 60, Math.hypot(x * K - cx, y * K - cy));
      alpha[i] = smoothstep(0.22, 0.62, v) * clear;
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
  const noise = valueNoise(w, h, 64, 7);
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
